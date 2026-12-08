import { ArrowUpRight, Plus, UserCheck } from "lucide-react";
import { RETURN_STAGES } from "@/lib/platform-data";
import {
  ClientDocument,
  ClientRecord,
  FollowUpTask,
  InvoicePayment,
  OfficeSection,
  ReturnUpdateLog,
  StaffMember,
  TaxReturnRecord,
  UserRole,
} from "@/lib/platform-types";
import { MiniStageProgress, ReturnStatusBadge } from "./StatusBadge";

interface DashboardOverviewProps {
  role: UserRole;
  activeStaff: StaffMember;
  clients: ClientRecord[];
  staff: StaffMember[];
  returns: TaxReturnRecord[];
  documents: ClientDocument[];
  tasks: FollowUpTask[];
  payments: InvoicePayment[];
  logs: ReturnUpdateLog[];
  onNavigate: (section: OfficeSection) => void;
  onSelectClient: (clientId: string) => void;
  onFilterByStaff: (staffId: string) => void;
}

export default function DashboardOverview({
  role,
  activeStaff,
  clients,
  staff,
  returns,
  documents,
  tasks,
  payments,
  logs,
  onNavigate,
  onSelectClient,
  onFilterByStaff,
}: DashboardOverviewProps) {
  const scopedClients =
    role === "employee"
      ? clients.filter((c) => c.assignedStaffId === activeStaff.id)
      : clients;
  const scopedClientIds = new Set(scopedClients.map((c) => c.id));

  const scopedReturns =
    role === "employee"
      ? returns.filter(
          (r) =>
            r.assignedStaffId === activeStaff.id ||
            scopedClientIds.has(r.clientId)
        )
      : returns;

  const scopedDocuments =
    role === "employee"
      ? documents.filter((d) => scopedClientIds.has(d.clientId))
      : documents;

  const scopedTasks =
    role === "employee"
      ? tasks.filter((t) => t.assignedStaffId === activeStaff.id)
      : tasks;

  const returnsInProgress = scopedReturns.filter(
    (r) => r.status !== "Completed"
  ).length;
  const completedReturns = scopedReturns.filter(
    (r) => r.status === "Completed"
  ).length;
  const outstandingDocs = scopedDocuments.filter(
    (d) => d.status === "Requested" || d.status === "Needs Attention"
  ).length;
  const openTasks = scopedTasks.filter((t) => !t.completed);

  const pendingFees = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);
  const collectedFees = payments
    .filter((p) => p.status === "Complete")
    .reduce((sum, p) => sum + p.amount, 0);

  const getClient = (clientId: string) =>
    clients.find((c) => c.id === clientId);
  const getStaffName = (staffId: string) =>
    staff.find((s) => s.id === staffId)?.name.replace(" (Admin)", "") ||
    "Unassigned";

  return (
    <div className="space-y-6">
      {/* Clean Enterprise Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Practice Overview
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            {role === "admin"
              ? "2025 US Individual Tax Preparation • Office summary, workflow stages, and team workload"
              : `Assigned workload for ${activeStaff.name} (${activeStaff.roleTitle})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === "admin" && (
            <button
              type="button"
              onClick={() => onNavigate("employees")}
              className="crm-btn-secondary h-8 px-3 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-slate-500" />
              <span>Staff &amp; Permissions ({staff.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate("clients")}
            className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Client Directory</span>
          </button>
        </div>
      </div>

      {/* Unified 4-Cell KPI Ledger Bar */}
      <section className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
        <button
          type="button"
          onClick={() => onNavigate("clients")}
          className="p-4 sm:p-5 text-left hover:bg-slate-50/70 transition-colors group"
        >
          <div className="flex items-center justify-between text-[12px] font-medium text-slate-500">
            <span>Active Clients</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600" />
          </div>
          <p className="mt-2 text-[26px] font-semibold text-slate-900 crm-num leading-none">
            {scopedClients.length}
          </p>
          <p className="mt-2 text-[11.5px] text-slate-500">
            {role === "admin"
              ? `Assigned across ${staff.length} staff accounts`
              : "Active individual tax files"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("returns")}
          className="p-4 sm:p-5 text-left hover:bg-slate-50/70 transition-colors group"
        >
          <div className="flex items-center justify-between text-[12px] font-medium text-slate-500">
            <span>Returns in Progress</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600" />
          </div>
          <p className="mt-2 text-[26px] font-semibold text-slate-900 crm-num leading-none">
            {returnsInProgress}
          </p>
          <p className="mt-2 text-[11.5px] text-slate-500">
            <span className="text-emerald-700 font-medium crm-num">
              {completedReturns} completed
            </span>{" "}
            this tax season
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("documents")}
          className="p-4 sm:p-5 text-left hover:bg-slate-50/70 transition-colors group"
        >
          <div className="flex items-center justify-between text-[12px] font-medium text-slate-500">
            <span>Outstanding Documents</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600" />
          </div>
          <p className="mt-2 text-[26px] font-semibold text-slate-900 crm-num leading-none">
            {outstandingDocs}
          </p>
          <p className="mt-2 text-[11.5px] text-slate-500">
            {scopedDocuments.filter((d) => d.status === "Verified").length} of{" "}
            {scopedDocuments.length} files verified
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("tasks")}
          className="p-4 sm:p-5 text-left hover:bg-slate-50/70 transition-colors group"
        >
          <div className="flex items-center justify-between text-[12px] font-medium text-slate-500">
            <span>Tasks Requiring Attention</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600" />
          </div>
          <p className="mt-2 text-[26px] font-semibold text-slate-900 crm-num leading-none">
            {openTasks.length}
          </p>
          <p className="mt-2 text-[11.5px] text-slate-500">
            <span className="text-amber-700 font-medium crm-num">
              {openTasks.filter((t) => t.priority === "High").length} high
              priority
            </span>{" "}
            follow-ups
          </p>
        </button>
      </section>

      {/* 5-Stage Tax Return Workflow Bar */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2">
            <h3 className="text-[13px] font-semibold text-slate-900">
              Tax Return Workflow Pipeline
            </h3>
            <span className="text-[11.5px] text-slate-400">•</span>
            <span className="text-[12px] text-slate-500">
              5-stage US individual return sequence
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("returns")}
            className="text-[12px] font-medium text-[#1B365D] hover:underline"
          >
            Open Return Tracker
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {RETURN_STAGES.map((stage) => {
            const count = scopedReturns.filter(
              (r) => r.stage === stage.step
            ).length;
            const pct =
              scopedReturns.length > 0
                ? Math.round((count / scopedReturns.length) * 100)
                : 0;

            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => onNavigate("returns")}
                className="p-4 text-left hover:bg-slate-50/80 transition-colors flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="crm-mono text-[11px] font-medium text-slate-400 uppercase">
                      Stage 0{stage.step}
                    </span>
                    <span className="crm-mono text-[18px] font-semibold text-slate-900">
                      {count}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] font-semibold text-slate-900">
                    {stage.label}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-slate-500 leading-snug line-clamp-2">
                    {stage.description}
                  </p>
                </div>

                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1B365D]"
                    style={{ width: `${Math.max(count > 0 ? 18 : 0, pct)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Operational Workspace (8 / 4 Aligned Grid) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: Active Client Returns Data Table */}
        <section className="xl:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-[13.5px] font-semibold text-slate-900">
                Active Client Returns
              </h3>
            </div>
            <div className="flex items-center gap-4 text-[12px]">
              {role === "admin" && (
                <span className="hidden sm:inline text-slate-500 crm-num">
                  Collected:{" "}
                  <strong className="text-slate-900">${collectedFees}</strong> •
                  Pending:{" "}
                  <strong className="text-slate-900">${pendingFees}</strong>
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavigate("clients")}
                className="font-medium text-[#1B365D] hover:underline"
              >
                View all clients
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                  <th className="py-2.5 pl-4 pr-3">Client</th>
                  <th className="py-2.5 px-3">Form / Tax Year</th>
                  <th className="py-2.5 px-3">Workflow Stage</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Preparer</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[13px]">
                {scopedReturns.map((ret) => {
                  const client = getClient(ret.clientId);
                  return (
                    <tr
                      key={ret.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 pl-4 pr-3 align-middle">
                        <button
                          type="button"
                          onClick={() => onSelectClient(ret.clientId)}
                          className="font-semibold text-slate-900 hover:text-[#1B365D] hover:underline text-left block"
                        >
                          {client?.fullName || "Client"}
                        </button>
                        <span className="crm-mono text-[11px] text-slate-400">
                          {client?.reference}
                        </span>
                      </td>
                      <td className="py-3 px-3 align-middle text-slate-600 max-w-[200px]">
                        <span className="block truncate text-[12.5px] text-slate-800">
                          {ret.returnType}
                        </span>
                        <span className="text-[11px] text-slate-400 crm-num">
                          TY {ret.taxYear}
                        </span>
                      </td>
                      <td className="py-3 px-3 align-middle">
                        <MiniStageProgress stage={ret.stage} />
                      </td>
                      <td className="py-3 px-3 align-middle">
                        <ReturnStatusBadge status={ret.status} />
                      </td>
                      <td className="py-3 px-3 align-middle text-[12.5px] text-slate-700 whitespace-nowrap">
                        {getStaffName(ret.assignedStaffId)}
                      </td>
                      <td className="py-3 pl-3 pr-4 align-middle text-right">
                        <button
                          type="button"
                          onClick={() => onSelectClient(ret.clientId)}
                          className="crm-btn-secondary px-2.5 py-1 rounded text-[12px]"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right 4 Cols: Office Team Workload + Return Activity Log */}
        <div className="xl:col-span-4 space-y-6">
          {role === "admin" && (
            <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-[13.5px] font-semibold text-slate-900">
                  Office Staff Workload
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate("employees")}
                  className="text-[12px] font-medium text-[#1B365D] hover:underline"
                >
                  Manage Team
                </button>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                    <th className="py-2 pl-4 pr-2">Staff Member</th>
                    <th className="py-2 px-2 text-right">Clients</th>
                    <th className="py-2 px-2 text-right">Active</th>
                    <th className="py-2 pl-2 pr-4 text-right">Tasks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[12.5px]">
                  {staff.map((member) => {
                    const cCount = clients.filter(
                      (c) => c.assignedStaffId === member.id
                    ).length;
                    const rCount = returns.filter(
                      (r) =>
                        r.assignedStaffId === member.id &&
                        r.status !== "Completed"
                    ).length;
                    const tCount = tasks.filter(
                      (t) => t.assignedStaffId === member.id && !t.completed
                    ).length;

                    return (
                      <tr
                        key={member.id}
                        onClick={() => onFilterByStaff(member.id)}
                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 pl-4 pr-2 align-middle">
                          <span className="font-medium text-slate-900 block leading-tight">
                            {member.name.replace(" (Admin)", "")}
                          </span>
                          <span className="text-[11px] text-slate-400 block truncate max-w-[165px]">
                            {member.roleTitle}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 align-middle text-right crm-mono text-slate-700">
                          {cCount}
                        </td>
                        <td className="py-2.5 px-2 align-middle text-right crm-mono text-slate-700">
                          {rCount}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 align-middle text-right crm-mono font-medium text-slate-900">
                          {tCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          )}

          {/* Return Update Audit Log */}
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200">
              <h3 className="text-[13.5px] font-semibold text-slate-900">
                Recent Return Activity
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {logs.slice(0, 5).map((entry) => (
                <div key={entry.id} className="px-4 py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-slate-900">
                      {getClient(entry.clientId)?.fullName || "Client"}
                    </span>
                    <span className="text-[11px] text-slate-400 crm-num">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="text-[12px] text-slate-600 leading-normal">
                    {entry.summary}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    By {entry.actorName}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
