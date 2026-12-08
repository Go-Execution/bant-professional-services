import { Check } from "lucide-react";
import { RETURN_STAGES } from "@/lib/platform-data";
import {
  DocumentStatus,
  ReturnStageNumber,
  ReturnStatus,
} from "@/lib/platform-types";

export function ReturnStatusBadge({ status }: { status: ReturnStatus }) {
  const styles: Record<ReturnStatus, { wrap: string; dot: string }> = {
    "Not Started": {
      wrap: "bg-slate-50 text-slate-700 border-slate-200",
      dot: "bg-slate-400",
    },
    "In Progress": {
      wrap: "bg-blue-50/80 text-blue-800 border-blue-200",
      dot: "bg-blue-600",
    },
    "Waiting for Client": {
      wrap: "bg-amber-50/80 text-amber-800 border-amber-200",
      dot: "bg-amber-500",
    },
    "Under Review": {
      wrap: "bg-indigo-50/80 text-indigo-800 border-indigo-200",
      dot: "bg-indigo-600",
    },
    Completed: {
      wrap: "bg-emerald-50/80 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-600",
    },
  };

  const s = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11.5px] font-medium border whitespace-nowrap ${s.wrap}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} />
      <span>{status}</span>
    </span>
  );
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const styles: Record<DocumentStatus, { wrap: string; dot: string }> = {
    Verified: {
      wrap: "bg-emerald-50/80 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-600",
    },
    Received: {
      wrap: "bg-blue-50/80 text-blue-800 border-blue-200",
      dot: "bg-blue-600",
    },
    "Needs Attention": {
      wrap: "bg-rose-50/80 text-rose-800 border-rose-200",
      dot: "bg-rose-600",
    },
    Requested: {
      wrap: "bg-amber-50/80 text-amber-800 border-amber-200",
      dot: "bg-amber-500",
    },
  };

  const s = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11.5px] font-medium border whitespace-nowrap ${s.wrap}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} />
      <span>{status}</span>
    </span>
  );
}

export function MiniStageProgress({ stage }: { stage: ReturnStageNumber }) {
  const label = RETURN_STAGES.find((s) => s.step === stage)?.label || "";
  return (
    <div className="space-y-1 min-w-[128px]">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-700 truncate">{label}</span>
        <span className="crm-mono text-[10.5px] text-slate-400 ml-2">
          {stage}/5
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`h-1.5 rounded-sm ${
              n < stage
                ? "bg-emerald-600"
                : n === stage
                ? "bg-[#1B365D]"
                : "bg-slate-200"
            }`}
          />
        ))}
      </div>
    </div>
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
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
      {RETURN_STAGES.map((stage) => {
        const isDone = stage.step < currentStage;
        const isCurrent = stage.step === currentStage;
        const Tag = onSelectStage ? "button" : "div";

        return (
          <Tag
            key={stage.step}
            {...(onSelectStage
              ? {
                  type: "button" as const,
                  onClick: () => onSelectStage(stage.step),
                }
              : {})}
            className={`relative p-3.5 text-left transition-colors ${
              isCurrent
                ? "bg-[#1B365D]/[0.04]"
                : isDone
                ? "bg-white"
                : "bg-slate-50/50"
            } ${onSelectStage ? "hover:bg-slate-50 cursor-pointer" : ""}`}
          >
            {isCurrent && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1B365D]" />
            )}
            <div className="flex items-center gap-2">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] crm-mono font-semibold shrink-0 ${
                  isCurrent
                    ? "bg-[#1B365D] text-white"
                    : isDone
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-300 text-slate-400 bg-white"
                }`}
              >
                {isDone ? <Check className="w-3 h-3" /> : stage.step}
              </span>
              <span
                className={`text-[11px] crm-mono uppercase tracking-wide ${
                  isCurrent
                    ? "text-[#1B365D] font-semibold"
                    : isDone
                    ? "text-emerald-700 font-medium"
                    : "text-slate-400"
                }`}
              >
                Step {stage.step}
              </span>
            </div>
            <p
              className={`mt-2 text-[12.5px] leading-snug ${
                isCurrent
                  ? "font-semibold text-slate-900"
                  : isDone
                  ? "font-medium text-slate-800"
                  : "font-medium text-slate-500"
              }`}
            >
              {stage.label}
            </p>
            {!compact && (
              <p className="mt-1 text-[11.5px] text-slate-500 leading-normal">
                {stage.description}
              </p>
            )}
          </Tag>
        );
      })}
    </div>
  );
}
