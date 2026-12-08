import { useState } from "react";
import {
  Edit3,
  ExternalLink,
  MessageSquare,
  Plus,
  Search,
  X,
} from "lucide-react";
import { RETURN_STATUSES } from "@/lib/platform-data";
import {
  ClientDocument,
  ClientRecord,
  OfficeSection,
  ReturnStageNumber,
  ReturnStatus,
  ReturnUpdateLog,
  StaffMember,
  TaxReturnRecord,
  UserRole,
} from "@/lib/platform-types";
import {
  DocumentStatusBadge,
  FiveStepReturnTracker,
  MiniStageProgress,
  ReturnStatusBadge,
} from "./StatusBadge";

interface ClientsSectionProps {
  role: UserRole;
  activeStaff: StaffMember;
  clients: ClientRecord[];
  staff: StaffMember[];
  returns: TaxReturnRecord[];
  documents: ClientDocument[];
  logs: ReturnUpdateLog[];
  selectedClientId: string;
  staffFilter: string;
  onSelectClient: (id: string) => void;
  onStaffFilterChange: (staffId: string) => void;
  onSaveClient: (client: ClientRecord, isNew: boolean) => void;
  onReassignClient: (clientId: string, newStaffId: string) => void;
  onUpdateReturnStage: (returnId: string, stage: ReturnStageNumber) => void;
  onNavigate: (section: OfficeSection) => void;
  onOpenClientMessage: (clientId: string) => void;
  onPreviewClientPortal: (clientId: string) => void;
}

export default function ClientsSection({
  role,
  activeStaff,
  clients,
  staff,
  returns,
  documents,
  logs,
  selectedClientId,
  staffFilter,
  onSelectClient,
  onStaffFilterChange,
  onSaveClient,
  onReassignClient,
  onUpdateReturnStage,
  onNavigate,
  onOpenClientMessage,
  onPreviewClientPortal,
}: ClientsSectionProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReturnStatus | "All">("All");
  const [detailTab, setDetailTab] = useState<
    "overview" | "return" | "documents" | "history"
  >("overview");
  const [editorClient, setEditorClient] = useState<ClientRecord | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const canEditClients =
    role === "admin" || activeStaff.permissions.includes("manage_clients");

  const getClientReturn = (clientId: string) =>
    returns.find((r) => r.clientId === clientId);

  const filteredClients = clients.filter((c) => {
    if (role === "employee" && staffFilter === "mine") {
      if (c.assignedStaffId !== activeStaff.id) return false;
    } else if (staffFilter !== "all" && staffFilter !== "mine") {
      if (c.assignedStaffId !== staffFilter) return false;
    }

    const ret = getClientReturn(c.id);
    if (statusFilter !== "All" && ret?.status !== statusFilter) {
      return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.reference.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.occupation.toLowerCase().includes(q)
      );
    }

    return true;
  });

  const activeClient =
    clients.find((c) => c.id === selectedClientId) ||
    filteredClients[0] ||
    clients[0];

  const activeReturn = activeClient
    ? getClientReturn(activeClient.id)
    : undefined;
  const activeDocs = activeClient
    ? documents.filter((d) => d.clientId === activeClient.id)
    : [];
  const activeLogs = activeClient
    ? logs.filter((l) => l.clientId === activeClient.id)
    : [];

  const openNewClientForm = () => {
    const nextNum = 101 + clients.length;
    setIsNewRecord(true);
    setEditorClient({
      id: `client-${Date.now()}`,
      reference: `BNT-2026-${nextNum}`,
      fullName: "",
      initials: "NC",
      email: "",
      phone: "",
      address: "Rusk, TX 75785",
      ssnMasked: "***-**-0000",
      dateOfBirth: "1990-01-01",
      filingStatus: "Single",
      dependents: 0,
      occupation: "",
      assignedStaffId:
        role === "employee" ? activeStaff.id : staff[1]?.id || staff[0].id,
      createdDate: new Date().toISOString().split("T")[0],
      notes: "",
      priorReturns: [],
    });
  };

  const openEditClientForm = (client: ClientRecord) => {
    setIsNewRecord(false);
    setEditorClient({ ...client });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorClient || !editorClient.fullName.trim()) return;
    const parts = editorClient.fullName.replace(/,.*/, "").trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0] || "")
      .join("")
      .toUpperCase();

    onSaveClient(
      {
        ...editorClient,
        fullName: editorClient.fullName.trim(),
        initials: initials || "CL",
      },
      isNewRecord
    );
    setEditorClient(null);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Client Directory
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Create client records and manage contact details, staff assignments,
            tax returns, and uploaded documents
          </p>
        </div>

        {canEditClients && (
          <button
            type="button"
            onClick={openNewClientForm}
            className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Client</span>
          </button>
        )}
      </div>

      {/* Filter Bar + Clients Data Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-3.5 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-3xl">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, ID, phone, email..."
                className="crm-input pl-8"
              />
            </div>

            <select
              value={staffFilter}
              onChange={(e) => onStaffFilterChange(e.target.value)}
              className="crm-input"
            >
              <option value="all">All Assigned Staff</option>
              {role === "employee" && (
                <option value="mine">Assigned to Me</option>
              )}
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  Staff: {s.name.replace(" (Admin)", "")}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ReturnStatus | "All")
              }
              className="crm-input"
            >
              <option value="All">All Return Statuses</option>
              {RETURN_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 text-[12px] text-slate-500">
            <span className="crm-num">
              Showing{" "}
              <strong className="text-slate-900">
                {filteredClients.length}
              </strong>{" "}
              of {clients.length} clients
            </span>
            {(staffFilter !== "all" || statusFilter !== "All" || search) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  onStaffFilterChange("all");
                }}
                className="font-medium text-[#1B365D] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Full-Width High-Density Clients Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-3">Ref ID</th>
                <th className="py-2.5 px-3">Client Name</th>
                <th className="py-2.5 px-3">Filing Profile</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3">Assigned Staff</th>
                <th className="py-2.5 px-3">2025 Stage</th>
                <th className="py-2.5 px-3">Return Status</th>
                <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13px]">
              {filteredClients.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13px] text-slate-500"
                  >
                    No client records match the current search or filters.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                  const isSelected = activeClient?.id === client.id;
                  const ret = getClientReturn(client.id);

                  return (
                    <tr
                      key={client.id}
                      onClick={() => onSelectClient(client.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#1B365D]/[0.05]"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="py-3 pl-4 pr-3 align-middle crm-mono text-[12px] text-slate-500 whitespace-nowrap">
                        {client.reference}
                      </td>
                      <td className="py-3 px-3 align-middle">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "bg-[#1B365D] text-white"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {client.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 leading-tight">
                              {client.fullName}
                            </p>
                            <p className="text-[11.5px] text-slate-500 truncate max-w-[200px]">
                              {client.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 align-middle text-[12.5px] text-slate-700">
                        <span className="block">{client.filingStatus}</span>
                        <span className="text-[11px] text-slate-400 crm-num">
                          {client.dependents} dependent
                          {client.dependents === 1 ? "" : "s"}
                        </span>
                      </td>
                      <td className="py-3 px-3 align-middle crm-mono text-[12px] text-slate-700 whitespace-nowrap">
                        {client.phone}
                      </td>
                      <td
                        className="py-3 px-3 align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {role === "admin" ? (
                          <select
                            value={client.assignedStaffId}
                            onChange={(e) =>
                              onReassignClient(client.id, e.target.value)
                            }
                            className="h-7 px-2 rounded border border-slate-200 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-[#1B365D]"
                          >
                            {staff.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name.replace(" (Admin)", "")}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-[12.5px] text-slate-700">
                            {staff
                              .find((s) => s.id === client.assignedStaffId)
                              ?.name.replace(" (Admin)", "") || "Unassigned"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 align-middle">
                        {ret ? (
                          <MiniStageProgress stage={ret.stage} />
                        ) : (
                          <span className="text-[12px] text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 align-middle">
                        {ret ? (
                          <ReturnStatusBadge status={ret.status} />
                        ) : (
                          <span className="text-[12px] text-slate-400">
                            No Return
                          </span>
                        )}
                      </td>
                      <td
                        className="py-3 pl-3 pr-4 align-middle text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectClient(client.id)}
                            className="crm-btn-secondary px-2.5 py-1 rounded text-[12px]"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onPreviewClientPortal(client.id)}
                            className="crm-btn-secondary px-2 py-1 rounded text-[12px] inline-flex items-center gap-1"
                            title="Open Client Portal Preview"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Portal</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Client Tabbed Record Inspector */}
      {activeClient && (
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {/* Client Inspector Header */}
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-md bg-[#1B365D] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
                {activeClient.initials}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-semibold text-slate-900">
                    {activeClient.fullName}
                  </h3>
                  <span className="crm-mono text-[11.5px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {activeClient.reference}
                  </span>
                </div>
                <p className="text-[12.5px] text-slate-500">
                  {activeClient.occupation || "Individual Tax Client"} • Added{" "}
                  <span className="crm-num">{activeClient.createdDate}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canEditClients && (
                <button
                  type="button"
                  onClick={() => openEditClientForm(activeClient)}
                  className="crm-btn-secondary h-8 px-3 rounded-md text-[12px] inline-flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenClientMessage(activeClient.id)}
                className="crm-btn-secondary h-8 px-3 rounded-md text-[12px] inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Messages</span>
              </button>
              <button
                type="button"
                onClick={() => onPreviewClientPortal(activeClient.id)}
                className="crm-btn-primary h-8 px-3 rounded-md text-[12px] inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Client Portal View</span>
              </button>
            </div>
          </div>

          {/* Clean Underline Tabs */}
          <div className="px-5 border-b border-slate-200 flex items-center gap-6 overflow-x-auto text-[13px]">
            {[
              { id: "overview", label: "Overview & Profile" },
              {
                id: "return",
                label: `Tax Return (${
                  activeReturn ? `Step ${activeReturn.stage}/5` : "None"
                })`,
              },
              {
                id: "documents",
                label: `Documents (${activeDocs.length})`,
              },
              {
                id: "history",
                label: `Prior Returns & Audit Log (${activeLogs.length})`,
              },
            ].map((tab) => {
              const active = detailTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDetailTab(tab.id as typeof detailTab)}
                  className={`py-2.5 border-b-2 font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "border-[#1B365D] text-[#1B365D] font-semibold"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="p-5">
            {detailTab === "overview" && (
              <div className="space-y-4">
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 text-[13px]">
                  <div>
                    <dt className="text-[11.5px] font-medium text-slate-500">
                      Email Address
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900 break-all">
                      {activeClient.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] font-medium text-slate-500">
                      Phone Number
                    </dt>
                    <dd className="mt-0.5 crm-mono text-slate-900">
                      {activeClient.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] font-medium text-slate-500">
                      SSN (Masked) &amp; Date of Birth
                    </dt>
                    <dd className="mt-0.5 crm-mono text-slate-900">
                      {activeClient.ssnMasked} • {activeClient.dateOfBirth}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11.5px] font-medium text-slate-500">
                      Filing Status &amp; Dependents
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {activeClient.filingStatus} ({activeClient.dependents})
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11.5px] font-medium text-slate-500">
                      Mailing Address
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {activeClient.address}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11.5px] font-medium text-slate-500">
                      Assigned Staff Preparer
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {staff
                        .find((s) => s.id === activeClient.assignedStaffId)
                        ?.name.replace(" (Admin)", "") || "Unassigned"}
                    </dd>
                  </div>
                </dl>

                {activeClient.notes && (
                  <div className="pt-3 border-t border-slate-100 text-[12.5px] text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Preparer Notes:
                    </span>{" "}
                    {activeClient.notes}
                  </div>
                )}
              </div>
            )}

            {detailTab === "return" && (
              <div className="space-y-4">
                {activeReturn ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-semibold text-slate-900">
                          {activeReturn.taxYear} {activeReturn.returnType}
                        </p>
                        <p className="text-[12px] text-slate-500">
                          Estimated Outcome:{" "}
                          <strong className="text-slate-800">
                            {activeReturn.estimatedOutcome}
                          </strong>{" "}
                          • Updated {activeReturn.lastUpdated}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <ReturnStatusBadge status={activeReturn.status} />
                        <button
                          type="button"
                          onClick={() => onNavigate("returns")}
                          className="crm-btn-secondary h-8 px-3 rounded text-[12px]"
                        >
                          Open Full Workpaper
                        </button>
                      </div>
                    </div>

                    <FiveStepReturnTracker
                      currentStage={activeReturn.stage}
                      compact
                      onSelectStage={(stage) =>
                        onUpdateReturnStage(activeReturn.id, stage)
                      }
                    />
                    <p className="text-[11.5px] text-slate-400">
                      Click any step above to advance or update the client&apos;s
                      return workflow stage.
                    </p>
                  </>
                ) : (
                  <p className="text-[13px] text-slate-500">
                    No active tax return opened for this client.
                  </p>
                )}
              </div>
            )}

            {detailTab === "documents" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[12.5px] text-slate-500">
                    Tax records associated with {activeClient.fullName}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate("documents")}
                    className="text-[12px] font-medium text-[#1B365D] hover:underline"
                  >
                    Manage in Documents
                  </button>
                </div>

                {activeDocs.length === 0 ? (
                  <p className="text-[13px] text-slate-500 py-4">
                    No documents uploaded yet.
                  </p>
                ) : (
                  <table className="w-full text-left border-collapse text-[12.5px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                        <th className="py-2 pr-3">Document File</th>
                        <th className="py-2 px-3">Category</th>
                        <th className="py-2 px-3">Uploaded</th>
                        <th className="py-2 pl-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeDocs.map((doc) => (
                        <tr key={doc.id}>
                          <td className="py-2.5 pr-3 font-medium text-slate-900">
                            {doc.name}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {doc.category}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 crm-num">
                            {doc.uploadedAt}
                          </td>
                          <td className="py-2.5 pl-3 text-right">
                            <DocumentStatusBadge status={doc.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {detailTab === "history" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-[12px] font-semibold uppercase tracking-wide text-slate-500 mb-2.5">
                    Previous Tax Returns
                  </h4>
                  {activeClient.priorReturns.length === 0 ? (
                    <p className="text-[12.5px] text-slate-500">
                      No prior-year returns recorded.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                      {activeClient.priorReturns.map((pr) => (
                        <div
                          key={pr.taxYear}
                          className="px-3.5 py-2.5 flex items-center justify-between text-[12.5px]"
                        >
                          <div>
                            <span className="crm-mono font-semibold text-slate-900">
                              {pr.taxYear}
                            </span>{" "}
                            <span className="text-slate-600">
                              • {pr.formType}
                            </span>
                            <p className="text-[11.5px] text-slate-500">
                              {pr.outcome}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium">
                            {pr.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-[12px] font-semibold uppercase tracking-wide text-slate-500 mb-2.5">
                    Return Audit Log
                  </h4>
                  <div className="space-y-2.5">
                    {activeLogs.map((l) => (
                      <div
                        key={l.id}
                        className="border-l-2 border-slate-300 pl-3 text-[12.5px]"
                      >
                        <p className="text-slate-800">{l.summary}</p>
                        <p className="text-[11px] text-slate-400">
                          {l.actorName} • {l.timestamp}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Centered Enterprise Modal for Add / Edit Client */}
      {editorClient && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-semibold text-slate-900">
                  {isNewRecord
                    ? `New Client Record (${editorClient.reference})`
                    : `Edit Client Profile • ${editorClient.reference}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditorClient(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Jordan Hayes, RN"
                    value={editorClient.fullName}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        fullName: e.target.value,
                      })
                    }
                    className="crm-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Assigned Staff Member *
                  </label>
                  <select
                    value={editorClient.assignedStaffId}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        assignedStaffId: e.target.value,
                      })
                    }
                    className="crm-input"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name.replace(" (Admin)", "")} ({s.roleTitle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="client@example.com"
                    value={editorClient.email}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        email: e.target.value,
                      })
                    }
                    className="crm-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="(430) 244-1818"
                    value={editorClient.phone}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        phone: e.target.value,
                      })
                    }
                    className="crm-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Filing Status
                  </label>
                  <select
                    value={editorClient.filingStatus}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        filingStatus:
                          e.target.value as ClientRecord["filingStatus"],
                      })
                    }
                    className="crm-input"
                  >
                    <option value="Single">Single</option>
                    <option value="Married Filing Jointly">
                      Married Filing Jointly
                    </option>
                    <option value="Head of Household">Head of Household</option>
                    <option value="Married Filing Separately">
                      Married Filing Separately
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-medium text-slate-700 mb-1">
                      Dependents
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editorClient.dependents}
                      onChange={(e) =>
                        setEditorClient({
                          ...editorClient,
                          dependents: Number(e.target.value) || 0,
                        })
                      }
                      className="crm-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-slate-700 mb-1">
                      SSN (Masked)
                    </label>
                    <input
                      type="text"
                      value={editorClient.ssnMasked}
                      onChange={(e) =>
                        setEditorClient({
                          ...editorClient,
                          ssnMasked: e.target.value,
                        })
                      }
                      className="crm-input crm-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Occupation
                  </label>
                  <input
                    type="text"
                    placeholder="Registered Nurse (RN)"
                    value={editorClient.occupation}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        occupation: e.target.value,
                      })
                    }
                    className="crm-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Mailing Address
                  </label>
                  <input
                    type="text"
                    value={editorClient.address}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        address: e.target.value,
                      })
                    }
                    className="crm-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Office Notes
                  </label>
                  <input
                    type="text"
                    placeholder="W-2 count, healthcare deductions, notes..."
                    value={editorClient.notes}
                    onChange={(e) =>
                      setEditorClient({
                        ...editorClient,
                        notes: e.target.value,
                      })
                    }
                    className="crm-input"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditorClient(null)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  {isNewRecord
                    ? "Create Client & Open Return"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
