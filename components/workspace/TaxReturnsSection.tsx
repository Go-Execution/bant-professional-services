import { useEffect, useState } from "react";
import { Check, Plus, Save, Search, X } from "lucide-react";
import { RETURN_STAGES, RETURN_STATUSES } from "@/lib/platform-data";
import {
  ClientRecord,
  ReturnStageNumber,
  ReturnStatus,
  StaffMember,
  TaxReturnRecord,
  UserRole,
} from "@/lib/platform-types";
import {
  FiveStepReturnTracker,
  MiniStageProgress,
  ReturnStatusBadge,
} from "./StatusBadge";

interface TaxReturnsSectionProps {
  role: UserRole;
  activeStaff: StaffMember;
  returns: TaxReturnRecord[];
  clients: ClientRecord[];
  staff: StaffMember[];
  onSaveReturn: (updated: TaxReturnRecord, isNew: boolean) => void;
}

export default function TaxReturnsSection({
  role,
  activeStaff,
  returns,
  clients,
  staff,
  onSaveReturn,
}: TaxReturnsSectionProps) {
  const [statusFilter, setStatusFilter] = useState<ReturnStatus | "All">("All");
  const [stageFilter, setStageFilter] = useState<number | "All">("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(returns[0]?.id || "");
  const [draft, setDraft] = useState<TaxReturnRecord | null>(
    returns[0] ? { ...returns[0] } : null
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newReturnDraft, setNewReturnDraft] = useState({
    clientId: clients[0]?.id || "",
    taxYear: "2025",
    returnType: "Form 1040 (Individual US Tax Return)",
    assignedStaffId: activeStaff.id,
  });

  const canPrepare =
    role === "admin" || activeStaff.permissions.includes("prepare_returns");

  const getClient = (clientId: string) =>
    clients.find((c) => c.id === clientId);

  const filteredReturns = returns.filter((ret) => {
    if (statusFilter !== "All" && ret.status !== statusFilter) return false;
    if (stageFilter !== "All" && ret.stage !== stageFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const cName = (getClient(ret.clientId)?.fullName || "").toLowerCase();
      return (
        cName.includes(q) ||
        ret.returnType.toLowerCase().includes(q) ||
        ret.taxYear.includes(q)
      );
    }
    return true;
  });

  const activeReturn =
    returns.find((r) => r.id === selectedId) ||
    filteredReturns[0] ||
    returns[0];

  useEffect(() => {
    if (activeReturn) {
      setDraft({ ...activeReturn });
    }
  }, [activeReturn]);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    onSaveReturn({ ...draft, lastUpdated: "Just now" }, false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleCreateReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReturnDraft.clientId) return;
    const created: TaxReturnRecord = {
      id: `ret-${Date.now()}`,
      clientId: newReturnDraft.clientId,
      taxYear: newReturnDraft.taxYear,
      returnType: newReturnDraft.returnType,
      assignedStaffId: newReturnDraft.assignedStaffId,
      stage: 1,
      status: "Not Started",
      w2Count: 0,
      form1099Count: 0,
      wagesTotal: 0,
      otherIncomeTotal: 0,
      deductionsSummary: "Standard / itemized review pending intake",
      estimatedOutcome: "Pending tax documents",
      clientActionRequested:
        "Please verify personal details and upload W-2 / 1099 forms.",
      filingOutcome: "Return opened",
      paymentStatus: "Pending",
      lastUpdated: "Just now",
    };
    onSaveReturn(created, true);
    setSelectedId(created.id);
    setNewModalOpen(false);
  };

  const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            US Tax Returns
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Track each return across the 5-step preparation workflow, enter
            income figures, and record filing outcomes
          </p>
        </div>

        {canPrepare && (
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open Tax Return</span>
          </button>
        )}
      </div>

      {/* Returns Directory Table with Horizontal Status Tabs */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {/* Underline Status Tabs */}
        <div className="px-4 border-b border-slate-200 flex items-center gap-5 overflow-x-auto text-[12.5px]">
          <button
            type="button"
            onClick={() => setStatusFilter("All")}
            className={`py-3 border-b-2 whitespace-nowrap transition-colors ${
              statusFilter === "All"
                ? "border-[#1B365D] text-[#1B365D] font-semibold"
                : "border-transparent text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            All Returns{" "}
            <span className="crm-mono text-[11px] ml-1 text-slate-400">
              ({returns.length})
            </span>
          </button>
          {RETURN_STATUSES.map((st) => {
            const count = returns.filter((r) => r.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`py-3 border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? "border-[#1B365D] text-[#1B365D] font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 font-medium"
                }`}
              >
                {st}{" "}
                <span className="crm-mono text-[11px] ml-1 text-slate-400">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Stage Toolbar */}
        <div className="p-3.5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 max-w-xl">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by client or form..."
                className="crm-input pl-8"
              />
            </div>

            <select
              value={stageFilter}
              onChange={(e) =>
                setStageFilter(
                  e.target.value === "All" ? "All" : Number(e.target.value)
                )
              }
              className="crm-input"
            >
              <option value="All">All 5 Workflow Stages</option>
              {RETURN_STAGES.map((s) => (
                <option key={s.step} value={s.step}>
                  Step {s.step}: {s.label}
                </option>
              ))}
            </select>
          </div>

          <span className="text-[12px] text-slate-500 crm-num">
            {filteredReturns.length} return
            {filteredReturns.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Returns Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-3">Client</th>
                <th className="py-2.5 px-3">Tax Year &amp; Forms</th>
                <th className="py-2.5 px-3">Workflow Stage</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Reported Income</th>
                <th className="py-2.5 px-3">Est. Outcome</th>
                <th className="py-2.5 px-3">Preparer</th>
                <th className="py-2.5 pl-3 pr-4 text-right">Workpaper</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13px]">
              {filteredReturns.map((ret) => {
                const client = getClient(ret.clientId);
                const preparer = staff.find(
                  (s) => s.id === ret.assignedStaffId
                );
                const selected = activeReturn?.id === ret.id;
                const totalIncome = ret.wagesTotal + ret.otherIncomeTotal;

                return (
                  <tr
                    key={ret.id}
                    onClick={() => setSelectedId(ret.id)}
                    className={`cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#1B365D]/[0.05]"
                        : "hover:bg-slate-50/80"
                    }`}
                  >
                    <td className="py-3 pl-4 pr-3 align-middle">
                      <p className="font-semibold text-slate-900">
                        {client?.fullName || "Client"}
                      </p>
                      <span className="crm-mono text-[11px] text-slate-400">
                        {client?.reference}
                      </span>
                    </td>
                    <td className="py-3 px-3 align-middle max-w-[220px]">
                      <span className="crm-mono text-[11.5px] font-medium text-slate-500">
                        TY {ret.taxYear}
                      </span>
                      <p className="text-[12.5px] text-slate-800 truncate">
                        {ret.returnType}
                      </p>
                    </td>
                    <td className="py-3 px-3 align-middle">
                      <MiniStageProgress stage={ret.stage} />
                    </td>
                    <td className="py-3 px-3 align-middle">
                      <ReturnStatusBadge status={ret.status} />
                    </td>
                    <td className="py-3 px-3 align-middle text-right crm-mono text-[12.5px] text-slate-800">
                      {totalIncome > 0 ? currency.format(totalIncome) : "-"}
                    </td>
                    <td className="py-3 px-3 align-middle text-[12.5px] font-medium text-slate-800">
                      {ret.estimatedOutcome}
                    </td>
                    <td className="py-3 px-3 align-middle text-[12.5px] text-slate-600 whitespace-nowrap">
                      {preparer?.name.replace(" (Admin)", "") || "Office"}
                    </td>
                    <td className="py-3 pl-3 pr-4 align-middle text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(ret.id)}
                        className="crm-btn-secondary px-2.5 py-1 rounded text-[12px]"
                      >
                        {selected ? "Active" : "Edit"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Tax Return Workpaper Detail */}
      {draft && (
        <form
          onSubmit={handleSaveDetails}
          className="bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/40 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="crm-mono text-[11px] uppercase text-slate-500">
                Return Workpaper • TY {draft.taxYear}
              </span>
              <h3 className="text-[16px] font-semibold text-slate-900">
                {getClient(draft.clientId)?.fullName} • {draft.returnType}
              </h3>
            </div>

            <div className="flex items-center gap-2.5">
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                  <Check className="w-3.5 h-3.5" /> Saved to audit log
                </span>
              )}
              <ReturnStatusBadge status={draft.status} />
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* 5-Step Process Stepper */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-slate-700">
                Workflow Sequence (Click a step to advance return)
              </label>
              <FiveStepReturnTracker
                currentStage={draft.stage}
                compact
                onSelectStage={
                  canPrepare
                    ? (stage: ReturnStageNumber) => {
                        const suggestedStatus: Record<
                          ReturnStageNumber,
                          ReturnStatus
                        > = {
                          1: "Not Started",
                          2: "Waiting for Client",
                          3: "In Progress",
                          4: "Under Review",
                          5: "Completed",
                        };
                        setDraft({
                          ...draft,
                          stage,
                          status: suggestedStatus[stage],
                        });
                      }
                    : undefined
                }
              />
            </div>

            {/* Aligned Form Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Return Status
                </label>
                <select
                  disabled={!canPrepare}
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      status: e.target.value as ReturnStatus,
                    })
                  }
                  className="crm-input font-medium"
                >
                  {RETURN_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Assigned Preparer
                </label>
                <select
                  disabled={!canPrepare}
                  value={draft.assignedStaffId}
                  onChange={(e) =>
                    setDraft({ ...draft, assignedStaffId: e.target.value })
                  }
                  className="crm-input"
                >
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name.replace(" (Admin)", "")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Invoice / Fee Status
                </label>
                <select
                  disabled={!canPrepare}
                  value={draft.paymentStatus}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentStatus: e.target.value as "Pending" | "Complete",
                    })
                  }
                  className="crm-input"
                >
                  <option value="Pending">Pending</option>
                  <option value="Complete">Complete</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  W-2 Count
                </label>
                <input
                  disabled={!canPrepare}
                  type="number"
                  min={0}
                  value={draft.w2Count}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      w2Count: Number(e.target.value) || 0,
                    })
                  }
                  className="crm-input crm-mono"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  1099 Count
                </label>
                <input
                  disabled={!canPrepare}
                  type="number"
                  min={0}
                  value={draft.form1099Count}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      form1099Count: Number(e.target.value) || 0,
                    })
                  }
                  className="crm-input crm-mono"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  W-2 Wages ($)
                </label>
                <input
                  disabled={!canPrepare}
                  type="number"
                  min={0}
                  value={draft.wagesTotal}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      wagesTotal: Number(e.target.value) || 0,
                    })
                  }
                  className="crm-input crm-mono"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  1099 / Other Income ($)
                </label>
                <input
                  disabled={!canPrepare}
                  type="number"
                  min={0}
                  value={draft.otherIncomeTotal}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      otherIncomeTotal: Number(e.target.value) || 0,
                    })
                  }
                  className="crm-input crm-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Forms &amp; Schedules Included
                </label>
                <input
                  disabled={!canPrepare}
                  type="text"
                  value={draft.returnType}
                  onChange={(e) =>
                    setDraft({ ...draft, returnType: e.target.value })
                  }
                  className="crm-input"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Estimated Refund / Balance Outcome
                </label>
                <input
                  disabled={!canPrepare}
                  type="text"
                  value={draft.estimatedOutcome}
                  onChange={(e) =>
                    setDraft({ ...draft, estimatedOutcome: e.target.value })
                  }
                  className="crm-input font-semibold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Deductions &amp; Credits Summary
                </label>
                <input
                  disabled={!canPrepare}
                  type="text"
                  value={draft.deductionsSummary}
                  onChange={(e) =>
                    setDraft({ ...draft, deductionsSummary: e.target.value })
                  }
                  className="crm-input"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Action Requested from Client (Shown in Client Portal)
                </label>
                <input
                  disabled={!canPrepare}
                  type="text"
                  value={draft.clientActionRequested}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      clientActionRequested: e.target.value,
                    })
                  }
                  className="crm-input"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Filing Outcome
                </label>
                <input
                  disabled={!canPrepare}
                  type="text"
                  value={draft.filingOutcome}
                  onChange={(e) =>
                    setDraft({ ...draft, filingOutcome: e.target.value })
                  }
                  className="crm-input"
                />
              </div>
            </div>

            {canPrepare && (
              <div className="pt-3 border-t border-slate-200 flex justify-end">
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Return Workpaper</span>
                </button>
              </div>
            )}
          </div>
        </form>
      )}

      {/* Centered Modal for Opening a New Tax Return */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Open Individual US Tax Return
              </h3>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReturn} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Client *
                </label>
                <select
                  value={newReturnDraft.clientId}
                  onChange={(e) =>
                    setNewReturnDraft({
                      ...newReturnDraft,
                      clientId: e.target.value,
                    })
                  }
                  className="crm-input"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} ({c.reference})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Tax Year
                  </label>
                  <select
                    value={newReturnDraft.taxYear}
                    onChange={(e) =>
                      setNewReturnDraft({
                        ...newReturnDraft,
                        taxYear: e.target.value,
                      })
                    }
                    className="crm-input"
                  >
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2024">2024</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Assigned Preparer
                  </label>
                  <select
                    value={newReturnDraft.assignedStaffId}
                    onChange={(e) =>
                      setNewReturnDraft({
                        ...newReturnDraft,
                        assignedStaffId: e.target.value,
                      })
                    }
                    className="crm-input"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name.replace(" (Admin)", "")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Forms &amp; Return Scope
                </label>
                <input
                  required
                  type="text"
                  value={newReturnDraft.returnType}
                  onChange={(e) =>
                    setNewReturnDraft({
                      ...newReturnDraft,
                      returnType: e.target.value,
                    })
                  }
                  className="crm-input"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  Create Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
