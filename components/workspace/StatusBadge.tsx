import { CheckCircle2 } from "lucide-react";
import { RETURN_STAGES } from "@/lib/platform-data";
import {
  DocumentStatus,
  ReturnStageNumber,
  ReturnStatus,
} from "@/lib/platform-types";

export function ReturnStatusBadge({ status }: { status: ReturnStatus }) {
  const styles: Record<ReturnStatus, string> = {
    "Not Started": "bg-slate-100 text-slate-700 border-slate-200",
    "In Progress": "bg-sky-50 text-sky-800 border-sky-200",
    "Waiting for Client": "bg-amber-50 text-amber-800 border-amber-200",
    "Under Review": "bg-indigo-50 text-indigo-800 border-indigo-200",
    Completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const styles: Record<DocumentStatus, string> = {
    Verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Received: "bg-sky-50 text-sky-800 border-sky-200",
    "Needs Attention": "bg-red-50 text-red-800 border-red-200",
    Requested: "bg-amber-50 text-amber-800 border-amber-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function FiveStepReturnTracker({
  currentStage,
  compact = false,
  onSelectStage,
}: {
  currentStage: ReturnStageNumber;
  compact?: boolean;
  onSelectStage?: (stage: ReturnStageNumber) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
      {RETURN_STAGES.map((stage) => {
        const isDone = stage.step < currentStage;
        const isCurrent = stage.step === currentStage;
        const InteractiveTag = onSelectStage ? "button" : "div";

        return (
          <InteractiveTag
            key={stage.step}
            {...(onSelectStage
              ? {
                  type: "button" as const,
                  onClick: () => onSelectStage(stage.step),
                }
              : {})}
            className={`rounded-xl border p-3 text-left transition-all ${
              isCurrent
                ? "bg-[#0F172A] border-[#0F172A] text-white shadow-sm"
                : isDone
                ? "bg-emerald-50/70 border-emerald-200 text-slate-900"
                : "bg-[#F8F7F4] border-slate-200 text-slate-500"
            } ${onSelectStage ? "hover:border-caramel cursor-pointer" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  isCurrent
                    ? "text-caramel-light"
                    : isDone
                    ? "text-emerald-700"
                    : "text-slate-400"
                }`}
              >
                Step {stage.step}
              </span>
              {isDone && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              {isCurrent && (
                <span className="w-2 h-2 rounded-full bg-caramel-light animate-pulse" />
              )}
            </div>
            <p
              className={`mt-1.5 text-xs font-bold leading-snug ${
                isCurrent
                  ? "text-white"
                  : isDone
                  ? "text-slate-900"
                  : "text-slate-600"
              }`}
            >
              {stage.label}
            </p>
            {!compact && (
              <p
                className={`mt-1 text-[11px] leading-relaxed ${
                  isCurrent ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {stage.description}
              </p>
            )}
          </InteractiveTag>
        );
      })}
    </div>
  );
}
