"use client";

export type RedesignSpecData = {
  before: string;
  after: string;
  changeType: "spacing" | "typography" | "color" | "layout" | "component" | "copy" | string;
  specificChange: string;
  wcagImpact: string | null;
  priority: "critical" | "high" | "medium" | string;
  effort: "minutes" | "hours" | "days" | string;
};

type RedesignSpecProps = {
  spec: RedesignSpecData;
};

function getPriorityColor(priority: string) {
  if (priority === "critical") {
    return "text-critical";
  }

  if (priority === "high") {
    return "text-accent";
  }

  return "text-muted";
}

export function RedesignSpec({ spec }: RedesignSpecProps) {
  return (
    <div className="mt-4 border border-border border-l-[3px] border-l-accent bg-light px-6 py-5">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
          Change Spec
        </p>
        <p className="bg-accent px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-white">
          {spec.changeType}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] gap-4">
        <div>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
            Before
          </p>
          <p className="mt-2 font-body text-[13px] leading-[1.5] text-ink">{spec.before}</p>
        </div>
        <div className="pt-7 font-mono text-[14px] text-muted">→</div>
        <div>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
            After
          </p>
          <p className="mt-2 font-body text-[13px] leading-[1.5] text-ink">{spec.after}</p>
        </div>
      </div>

      <div className="my-4 border-t border-border" />

      <div className="flex flex-wrap gap-6">
        <div>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
            Change
          </p>
          <p className="mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink">
            {spec.specificChange}
          </p>
        </div>
        <div>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
            Priority
          </p>
          <p
            className={`mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${getPriorityColor(
              spec.priority
            )}`}
          >
            {spec.priority}
          </p>
        </div>
        <div>
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
            Effort
          </p>
          <p className="mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink">
            {spec.effort}
          </p>
        </div>
      </div>

      {spec.wcagImpact ? (
        <div className="mt-4">
          <p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-accent">
            WCAG Impact
          </p>
          <p className="mt-1 font-body text-[13px] leading-[1.5] text-muted">{spec.wcagImpact}</p>
        </div>
      ) : null}
    </div>
  );
}
