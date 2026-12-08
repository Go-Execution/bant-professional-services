import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  FileText,
  FolderOpen,
  History,
  UserCheck,
  Users,
} from "lucide-react";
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
import { ReturnStatusBadge } from "./StatusBadge";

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
            r.assignedStaffId === activeStaff.id || scopedClientIds.has(r.clientId)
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
  const outstandingDocs = scopedDocuments.filter(
    (d) => d.status === "Requested" || d.status === "Needs Attention"
  ).length;
  const openTasks = scopedTasks.filter((t) => !t.completed);

  const pendingPaymentsTotal = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);
  const completedPaymentsTotal = payments
    .filter((p) => p.status === "Complete")
    .reduce((sum, p) => sum + p.amount, 0);

  const getClientName = (clientId: string) =>
    clients.find((c) => c.id === clientId)?.fullName || "Client";

  const getStaffName = (staffId: string) =>
    staff.find((s) => s.id === staffId)?.name || "Unassigned";

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <section className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-8 border border-slate-800 shadow-sm relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-caramel/15 blur-3xl"
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-caramel-light text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {role === "admin"
                ? "Admin & Principal Office Workspace"
                : `Staff Workspace • ${activeStaff.roleTitle}`}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {activeStaff.name.replace(" (Admin)", "")}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {role === "admin"
                ? "Oversee active tax clients, staff assignments, 5-step US tax return progress, client documents, follow-up tasks, and flat-fee invoices from one organised place."
                : "Manage your assigned tax clients, verify uploaded W-2s and 1099s, update return preparation stages, and respond to client requests."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("clients")}
              className="btn-caramel px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span>Manage Clients</span>
            </button>
            {role === "admin" && (
              <button
                type="button"
                onClick={() => onNavigate("employees")}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 inline-flex items-center gap-2 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-caramel-light" />
                <span>Staff &amp; Employees ({staff.length})</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4 Primary Summary Cards (Directly from Section 2: Dashboard Purpose) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("clients")}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:border-caramel transition-all text-left group"
        >
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-caramel-dark group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {scopedClients.length}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-800">Active Clients</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {role === "admin"
              ? `Across ${staff.length} office team accounts`
              : "Assigned directly to you"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("returns")}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:border-caramel transition-all text-left group"
        >
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-caramel-dark group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {returnsInProgress}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-800">
            Returns in Progress
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {scopedReturns.filter((r) => r.status === "Completed").length}{" "}
            completed this season
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("documents")}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:border-caramel transition-all text-left group"
        >
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <FolderOpen className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-caramel-dark group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {outstandingDocs}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-800">
            Outstanding Documents
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Requested or needing verification
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("tasks")}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:border-caramel transition-all text-left group"
        >
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-caramel-dark group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {openTasks.length}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-800">
            Tasks Requiring Attention
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {openTasks.filter((t) => t.priority === "High").length} high-priority
            follow-ups
          </p>
        </button>
      </section>

      {/* Section 4: 5-Step Tax Return Process Pipeline */}
      <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
              5-Step Return Workflow
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Tax Return Process Overview
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("returns")}
            className="text-xs font-bold text-slate-900 hover:text-caramel-dark inline-flex items-center gap-1"
          >
            <span>Open All Tax Returns</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {RETURN_STAGES.map((stage) => {
            const count = scopedReturns.filter(
              (r) => r.stage === stage.step
            ).length;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => onNavigate("returns")}
                className="rounded-xl bg-[#F8F7F4] hover:bg-amber-50/50 border border-slate-200 hover:border-caramel p-4 text-left transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                    Step {stage.step}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-900">
                    {count}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">
                  {stage.label}
                </p>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {stage.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Admin Staff / Employee Workload Snapshot */}
      {role === "admin" && (
        <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                Office Team &amp; Employees
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                Staff Workload &amp; Client Assignments
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-4 text-xs text-slate-600 bg-[#F8F7F4] px-3.5 py-2 rounded-xl border border-slate-200">
                <span className="inline-flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  Collected: <strong className="text-slate-900">${completedPaymentsTotal}</strong>
                </span>
                <span>•</span>
                <span>
                  Pending Fees: <strong className="text-slate-900">${pendingPaymentsTotal}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("employees")}
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-caramel-light" />
                <span>Manage Employees</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {staff.map((member) => {
              const memberClients = clients.filter(
                (c) => c.assignedStaffId === member.id
              );
              const memberActiveReturns = returns.filter(
                (r) =>
                  r.assignedStaffId === member.id && r.status !== "Completed"
              );
              const memberOpenTasks = tasks.filter(
                (t) => t.assignedStaffId === member.id && !t.completed
              );

              return (
                <div
                  key={member.id}
                  className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-[#0F172A] text-caramel-light font-bold text-xs flex items-center justify-center shrink-0">
                        {member.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {member.name.replace(" (Admin)", "")}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {member.roleTitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        member.status === "Active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {member.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-white rounded-lg p-2.5 border border-slate-200">
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        {memberClients.length}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Clients
                      </p>
                    </div>
                    <div className="border-x border-slate-100">
                      <p className="text-base font-bold text-slate-900">
                        {memberActiveReturns.length}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Active
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        {memberOpenTasks.length}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Tasks
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onFilterByStaff(member.id)}
                    className="w-full py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-900 text-xs font-semibold text-slate-800 transition-colors"
                  >
                    View Assigned Clients
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Two-Column Action Queue: Returns Awaiting Action + Important Return Updates Log */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Returns & Follow-ups Requiring Attention */}
        <div className="xl:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-caramel-dark" />
              <h2 className="text-lg font-bold text-slate-900">
                Returns &amp; Tasks Requiring Attention
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("tasks")}
              className="text-xs font-bold text-caramel-dark hover:underline"
            >
              View All Tasks
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {scopedReturns.map((ret) => (
              <div
                key={ret.id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectClient(ret.clientId)}
                      className="text-sm font-bold text-slate-900 hover:text-caramel-dark hover:underline text-left"
                    >
                      {getClientName(ret.clientId)}
                    </button>
                    <ReturnStatusBadge status={ret.status} />
                  </div>
                  <p className="text-xs text-slate-600">
                    Step {ret.stage} of 5 • {ret.returnType} • Assigned to{" "}
                    <span className="font-semibold text-slate-800">
                      {getStaffName(ret.assignedStaffId).replace(" (Admin)", "")}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectClient(ret.clientId)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-900 text-xs font-semibold text-slate-800 shrink-0 self-start sm:self-center"
                >
                  Open Record
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Updates Made to Client Returns (PDF Key Feature #8) */}
        <div className="xl:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-caramel-dark" />
            <h2 className="text-lg font-bold text-slate-900">
              Recent Return Updates
            </h2>
          </div>

          <div className="space-y-3">
            {logs.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900">
                    {getClientName(entry.clientId)}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {entry.summary}
                </p>
                <p className="text-[11px] font-semibold text-caramel-dark flex items-center gap-1 pt-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Updated by {entry.actorName}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
