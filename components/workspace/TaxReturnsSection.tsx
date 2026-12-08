import { useEffect, useState } from "react";
import {
  CheckCircle2,
  DollarSign,
  FileText,
  Plus,
  Save,
  Search,
  X,
} from "lucide-react";
import { RETURN_STAGES, RETURN_STATUSES } from "@/lib/platform-data";
import {
  ClientRecord,
  ReturnStageNumber,
  ReturnStatus,
  StaffMember,
  TaxReturnRecord,
  UserRole,
} from "@/lib/platform-types";
import { FiveStepReturnTracker, ReturnStatusBadge } from "./StatusBadge";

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

  const getClientName = (clientId: string) =>
    clients.find((c) => c.id === clientId)?.fullName || "Client";

  const filteredReturns = returns.filter((ret) => {
    if (statusFilter !== "All" && ret.status !== statusFilter) return false;
    if (stageFilter !== "All" && ret.stage !== stageFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const cName = getClientName(ret.clientId).toLowerCase();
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
    onSaveReturn(
      {
        ...draft,
        lastUpdated: "Just now",
      },
      false
    );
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
      {/* Status Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {RETURN_STATUSES.map((st) => {
          const count = returns.filter((r) => r.status === st).length;
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(active ? "All" : st)}
              className={`rounded-2xl p-4 border text-left transition-all ${
                active
                  ? "bg-[#0F172A] border-[#0F172A] text-white shadow-sm"
                  : "bg-white border-slate-200 hover:border-caramel text-slate-900"
              }`}
            >
              <p
                className={`text-2xl font-bold ${
                  active ? "text-caramel-light" : "text-slate-900"
                }`}
              >
                {count}
              </p>
              <p
                className={`text-xs font-semibold mt-1 ${
                  active ? "text-slate-200" : "text-slate-600"
                }`}
              >
                {st}
              </p>
            </button>
          );
        })}
      </div>

      {/* Filter & Create Return Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client or form type..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <select
            value={stageFilter}
            onChange={(e) =>
              setStageFilter(
                e.target.value === "All" ? "All" : Number(e.target.value)
              )
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white"
          >
            <option value="All">All 5 Return Process Steps</option>
            {RETURN_STAGES.map((s) => (
              <option key={s.step} value={s.step}>
                Step {s.step}: {s.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as ReturnStatus | "All")
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white"
          >
            <option value="All">All Statuses</option>
            {RETURN_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {canPrepare && (
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="btn-caramel px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Open New Tax Return</span>
          </button>
        )}
      </div>

      {/* Create New Tax Return Form */}
      {newModalOpen && (
        <div className="bg-white rounded-2xl p-6 border-2 border-caramel shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-lg font-bold text-slate-900">
              Open Individual US Tax Return
            </h3>
            <button
              type="button"
              onClick={() => setNewModalOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleCreateReturn}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Select Client *
              </label>
              <select
                value={newReturnDraft.clientId}
                onChange={(e) =>
                  setNewReturnDraft({
                    ...newReturnDraft,
                    clientId: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.reference})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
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
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                <option value="2025">2025 Tax Year</option>
                <option value="2026">2026 Tax Year</option>
                <option value="2024">2024 Prior Year</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Return Scope / Forms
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
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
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
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name.replace(" (Admin)", "")}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-caramel px-5 py-2 rounded-xl text-xs font-bold"
              >
                Create Return Record
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Returns Table + Interactive Return Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Returns List */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 bg-[#F8F7F4] text-xs font-bold uppercase tracking-wider text-slate-700">
            Tax Returns ({filteredReturns.length})
          </div>
          <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filteredReturns.map((ret) => {
              const selected = activeReturn?.id === ret.id;
              const preparer = staff.find((s) => s.id === ret.assignedStaffId);
              return (
                <button
                  key={ret.id}
                  type="button"
                  onClick={() => setSelectedId(ret.id)}
                  className={`w-full p-4 text-left transition-colors space-y-2 ${
                    selected
                      ? "bg-amber-50/70 border-l-4 border-l-caramel"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {getClientName(ret.clientId)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {ret.taxYear} • {ret.returnType}
                      </p>
                    </div>
                    <ReturnStatusBadge status={ret.status} />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span>
                      Step {ret.stage}/5:{" "}
                      <strong className="text-slate-700">
                        {
                          RETURN_STAGES.find((s) => s.step === ret.stage)
                            ?.label
                        }
                      </strong>
                    </span>
                    <span>
                      {preparer?.name.replace(" (Admin)", "") || "Office"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Return Preparation & Status Editor */}
        {draft && (
          <form
            onSubmit={handleSaveDetails}
            className="xl:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                  {draft.taxYear} Individual US Tax Return
                </span>
                <h2 className="text-2xl font-bold text-slate-900">
                  {getClientName(draft.clientId)}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Last updated {draft.lastUpdated}
                </p>
              </div>
              <ReturnStatusBadge status={draft.status} />
            </div>

            {savedNotice && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Tax return details updated and logged to the client&apos;s
                  return record.
                </span>
              </div>
            )}

            {/* Interactive 5-Step Process Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                5-Step Return Workflow Stage (Click to Update)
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

            {/* Status, Preparer & Form Scope */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold"
                >
                  {RETURN_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assigned Preparer
                </label>
                <select
                  disabled={!canPrepare}
                  value={draft.assignedStaffId}
                  onChange={(e) =>
                    setDraft({ ...draft, assignedStaffId: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name.replace(" (Admin)", "")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Payment Status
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  <option value="Pending">Pending</option>
                  <option value="Complete">Complete</option>
                </select>
              </div>
            </div>

            {/* Entered Tax Information */}
            <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-caramel-dark" />
                  <span>Tax Information &amp; Income Summary</span>
                </span>
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  Combined Income:{" "}
                  {currency.format(draft.wagesTotal + draft.otherIncomeTotal)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    W-2 Forms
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    1099 Forms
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    1099 / Other ($)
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Return Forms / Scope
                  </label>
                  <input
                    disabled={!canPrepare}
                    type="text"
                    value={draft.returnType}
                    onChange={(e) =>
                      setDraft({ ...draft, returnType: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Estimated Refund / Balance Outcome
                  </label>
                  <input
                    disabled={!canPrepare}
                    type="text"
                    value={draft.estimatedOutcome}
                    onChange={(e) =>
                      setDraft({ ...draft, estimatedOutcome: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Deductions &amp; Credits Notes
                </label>
                <input
                  disabled={!canPrepare}
                  type="text"
                  value={draft.deductionsSummary}
                  onChange={(e) =>
                    setDraft({ ...draft, deductionsSummary: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Action Requested from Client (Visible in Client Portal)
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
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Final Filing Outcome
                  </label>
                  <input
                    disabled={!canPrepare}
                    type="text"
                    value={draft.filingOutcome}
                    onChange={(e) =>
                      setDraft({ ...draft, filingOutcome: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>
              </div>
            </div>

            {canPrepare ? (
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="btn-caramel px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Return &amp; Record Update</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                Your current staff role has read-only access to tax return
                preparation figures.
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
