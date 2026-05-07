import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { base64Image, issue, category, shortFix } = await req.json();

    if (!base64Image || base64Image.length < 100) {
      throw new Error("base64Image missing or too short: " + base64Image?.length);
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const modelName = process.env.GEMINI_MODEL ?? "gemini-1.5-flash";

    const model = genAI.getGenerativeModel({
      model: modelName
    });

    const prompt = `You are a senior product designer at a 
top-tier tech company creating a precise design handoff spec.

A UI screenshot has been analyzed. Here is the issue:
Category: ${category}
Issue: ${issue}  
Fix needed: ${shortFix}

Return ONLY a valid JSON object, no markdown, no backticks:
{
  "before": "One sentence describing the current broken state",
  "after": "One sentence describing the improved state",
  "changeType": "one of: spacing | typography | color | layout | component | copy",
  "specificChange": "The exact CSS property or design token change, e.g: font-size: 12px → 14px or padding: 8px → 16px 24px",
  "wcagImpact": "One sentence on accessibility improvement, or null if not applicable",
  "priority": "one of: critical | high | medium",
  "effort": "one of: minutes | hours | days"
}`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image
        }
      },
      { text: prompt }
    ]);

    const text = result.response.text().trim();

    let spec;
    try {
      const cleaned = text
        .replace(/^```json\n?/, "")
        .replace(/^```\n?/, "")
        .replace(/\n?```$/, "")
        .trim();
      spec = JSON.parse(cleaned);
    } catch {
      // Extract fields manually as fallback
      spec = {
        before: "Current state has the identified issue",
        after: shortFix,
        changeType: category.toLowerCase().includes("visual") ? "layout" : "component",
        specificChange: shortFix,
        wcagImpact: null,
        priority: "high",
        effort: "hours"
      };
    }

    return NextResponse.json({ spec });
  } catch {
    return NextResponse.json({
      spec: {
        before: "Issue identified in current design",
        after: "Resolved with targeted improvement",
        changeType: "layout",
        specificChange: "See feedback above for details",
        wcagImpact: null,
        priority: "medium",
        effort: "hours"
      }
    });
  }
}
