import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

type ProductType = "mobile app" | "web app" | "landing page" | "dashboard";

type AnalyzeRequest = {
  imageBase64?: string;
  productType?: ProductType;
};

type GeminiError = Error & {
  status?: number;
  statusText?: string;
  errorDetails?: Array<{
    "@type"?: string;
    retryDelay?: string;
  }>;
};

const allowedProductTypes: ProductType[] = ["mobile app", "web app", "landing page", "dashboard"];

function parseImage(imageBase64: string) {
  const match = imageBase64.match(/^data:(image\/(?:png|jpe?g));base64,(.+)$/);

  if (!match) {
    return {
      mimeType: "image/png",
      data: imageBase64
    };
  }

  return {
    mimeType: match[1],
    data: match[2]
  };
}

function extractJson(text: string) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced?.[1] ?? text;
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("Model response did not include JSON.");
  }

  return JSON.parse(raw.slice(firstBrace, lastBrace + 1));
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY." }, { status: 500 });
    }

    const body = (await request.json()) as AnalyzeRequest;

    if (!body.imageBase64 || !body.productType) {
      return NextResponse.json({ error: "imageBase64 and productType are required." }, { status: 400 });
    }

    const base64SizeBytes = body.imageBase64.length * 0.75;
    if (base64SizeBytes > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Image too large. Max 10MB." }, { status: 400 });
    }

    if (!allowedProductTypes.includes(body.productType)) {
      return NextResponse.json({ error: "Unsupported productType." }, { status: 400 });
    }

    const { mimeType, data } = parseImage(body.imageBase64);
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.35
      }
    });

    const prompt = `You are a senior product design critic reviewing a ${body.productType} screenshot.

Return only valid JSON with this exact TypeScript-compatible shape:
{
  "visualHierarchy": { "score": number, "feedback": string },
  "interactionDesign": { "score": number, "feedback": string },
  "contentCopy": { "score": number, "feedback": string },
  "accessibility": { "score": number, "feedback": string },
  "overallRecommendation": string,
  "annotations": [
    {
      "id": number,
      "x": number,
      "y": number,
      "category": "Visual Hierarchy" | "Interaction Design" | "Content & Copy" | "Accessibility",
      "short": string,
      "severity": "high" | "low"
    }
  ]
}

For each issue you identify, also return the approximate location as a percentage-based coordinate (x: 0-100, y: 0-100) of where on the image the issue is located. Return 4-7 annotations total across all categories. Use concise annotation "short" labels, not full sentences.

Scores must be from 0 to 10, with one decimal place when useful. Feedback should be specific, commercially useful, and grounded in visible evidence from the screenshot. Avoid generic compliments.`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType,
          data
        }
      }
    ]);

    const text = result.response.text();
    const analysis = extractJson(text);

    return NextResponse.json({ analysis });
  } catch (error) {
    const geminiError = error as GeminiError;
    const message = error instanceof Error ? error.message : "";
    const isMissingModel = message.includes("is not found") || message.includes("not supported");
    const retryDelay = geminiError.errorDetails?.find((detail) =>
      detail["@type"]?.includes("RetryInfo")
    )?.retryDelay;
    const isQuotaError =
      geminiError.status === 429 || message.includes("quota") || message.includes("Too Many Requests");

    return NextResponse.json(
      {
        error: isMissingModel
          ? "The configured Gemini model is not available for this API key. Set GEMINI_MODEL to a supported vision model."
          : isQuotaError
            ? `Gemini quota is unavailable for this API key or project.${retryDelay ? ` Try again in ${retryDelay}.` : ""} Check billing and rate limits in Google AI Studio.`
            : "Unable to analyze this screenshot. Please try again."
      },
      { status: isQuotaError ? 429 : 500 }
    );
  }
}
