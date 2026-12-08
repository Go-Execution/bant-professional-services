import { useState } from "react";
import {
  Calendar,
  Edit3,
  ExternalLink,
  FileText,
  FolderOpen,
  History,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Shield,
  UserCheck,
  Users,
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
      {/* Top Filter & Action Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client, ref, phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900"
            />
          </div>

          <select
            value={staffFilter}
            onChange={(e) => onStaffFilterChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:border-slate-900"
          >
            <option value="all">All Assigned Staff</option>
            {role === "employee" && (
              <option value="mine">My Assigned Clients Only</option>
            )}
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                Assigned: {s.name.replace(" (Admin)", "")}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as ReturnStatus | "All")
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:border-slate-900"
          >
            <option value="All">All Return Statuses</option>
            {RETURN_STATUSES.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>

        {canEditClients && (
          <button
            type="button"
            onClick={openNewClientForm}
            className="btn-caramel px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Client</span>
          </button>
        )}
      </div>

      {/* Create / Edit Client Inline Card */}
      {editorClient && (
        <div className="bg-white rounded-2xl p-6 border-2 border-caramel shadow-md space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                {isNewRecord
                  ? "Step 1: Create Client & Open Tax Return"
                  : "Update Client Record"}
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                {isNewRecord
                  ? `New Client Record (${editorClient.reference})`
                  : `Editing ${editorClient.fullName}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditorClient(null)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Jordan Hayes, RN"
                  value={editorClient.fullName}
                  onChange={(e) =>
                    setEditorClient({
                      ...editorClient,
                      fullName: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 bg-white focus:outline-none focus:border-slate-900"
                >
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name.replace(" (Admin)", "")} ({s.roleTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  placeholder="client@example.com"
                  value={editorClient.email}
                  onChange={(e) =>
                    setEditorClient({ ...editorClient, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  placeholder="(430) 244-1818"
                  value={editorClient.phone}
                  onChange={(e) =>
                    setEditorClient({ ...editorClient, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 bg-white focus:outline-none focus:border-slate-900"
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Occupation / Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Registered Nurse (RN)"
                  value={editorClient.occupation}
                  onChange={(e) =>
                    setEditorClient({
                      ...editorClient,
                      occupation: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  SSN (Last 4 Masked)
                </label>
                <input
                  type="text"
                  placeholder="***-**-1234"
                  value={editorClient.ssnMasked}
                  onChange={(e) =>
                    setEditorClient({
                      ...editorClient,
                      ssnMasked: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preparer Notes
                </label>
                <input
                  type="text"
                  placeholder="W-2 sources, deductions, shift availability..."
                  value={editorClient.notes}
                  onChange={(e) =>
                    setEditorClient({ ...editorClient, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditorClient(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-caramel px-5 py-2 rounded-xl text-sm font-bold"
              >
                {isNewRecord
                  ? "Save Client & Open 2025 Return"
                  : "Save Client Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Master-Detail Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left List: Client Roster */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 bg-[#F8F7F4] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Client Directory ({filteredClients.length})
            </span>
            {staffFilter !== "all" && (
              <button
                type="button"
                onClick={() => onStaffFilterChange("all")}
                className="text-xs font-semibold text-caramel-dark hover:underline"
              >
                Clear Filter
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filteredClients.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                No clients match the selected filters.
              </div>
            ) : (
              filteredClients.map((client) => {
                const isSelected = activeClient?.id === client.id;
                const ret = getClientReturn(client.id);
                const assigned = staff.find(
                  (s) => s.id === client.assignedStaffId
                );

                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => onSelectClient(client.id)}
                    className={`w-full p-4 text-left transition-colors flex items-start gap-3 ${
                      isSelected
                        ? "bg-amber-50/70 border-l-4 border-l-caramel"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`w-10 h-10 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-[#0F172A] text-caramel-light"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {client.initials}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {client.fullName}
                        </p>
                        <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                          {client.reference}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate">
                        {client.filingStatus} • Assigned:{" "}
                        <span className="font-semibold text-slate-800">
                          {assigned?.name.replace(" (Admin)", "") ||
                            "Unassigned"}
                        </span>
                      </p>
                      {ret && (
                        <div className="pt-1">
                          <ReturnStatusBadge status={ret.status} />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Workspace: Client 360 Detail */}
        {activeClient && (
          <div className="xl:col-span-8 space-y-5">
            {/* Client Profile Header Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="w-14 h-14 rounded-2xl bg-[#0F172A] text-caramel-light font-bold text-base flex items-center justify-center shrink-0">
                    {activeClient.initials}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                        {activeClient.reference}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500">
                        Added {activeClient.createdDate}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                      {activeClient.fullName}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {activeClient.occupation || "Individual Tax Client"} •{" "}
                      {activeClient.filingStatus} ({activeClient.dependents}{" "}
                      dependent{activeClient.dependents === 1 ? "" : "s"})
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canEditClients && (
                    <button
                      type="button"
                      onClick={() => openEditClientForm(activeClient)}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-900 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Client</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenClientMessage(activeClient.id)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-900 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-caramel-dark" />
                    <span>Message</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreviewClientPortal(activeClient.id)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-caramel-light" />
                    <span>View Client Portal</span>
                  </button>
                </div>
              </div>

              {/* Staff Assignment Bar */}
              <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm">
                  <UserCheck className="w-4 h-4 text-caramel-dark shrink-0" />
                  <span className="text-slate-700">Assigned Office Staff:</span>
                  <strong className="text-slate-900">
                    {staff
                      .find((s) => s.id === activeClient.assignedStaffId)
                      ?.name.replace(" (Admin)", "") || "Unassigned"}
                  </strong>
                </div>

                {role === "admin" && (
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600">
                      Reassign:
                    </label>
                    <select
                      value={activeClient.assignedStaffId}
                      onChange={(e) =>
                        onReassignClient(activeClient.id, e.target.value)
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-slate-900"
                    >
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name.replace(" (Admin)", "")} ({s.roleTitle})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Contact & Personal Tax Information Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-caramel-dark" /> Email
                  </span>
                  <p className="mt-1 font-semibold text-slate-900 break-all">
                    {activeClient.email}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-caramel-dark" /> Phone
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {activeClient.phone}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-caramel-dark" /> SSN &amp;
                    DOB
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {activeClient.ssnMasked} • DOB {activeClient.dateOfBirth}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3 sm:col-span-2">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-caramel-dark" /> Mailing
                    Address
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {activeClient.address}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-caramel-dark" />{" "}
                    Filing Profile
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {activeClient.filingStatus} • {activeClient.dependents} Dep.
                  </p>
                </div>
              </div>

              {activeClient.notes && (
                <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-3.5 text-xs text-slate-800">
                  <strong className="text-slate-900">Office Notes:</strong>{" "}
                  {activeClient.notes}
                </div>
              )}
            </div>

            {/* Active Tax Return & 5-Step Progress Card */}
            {activeReturn && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                      {activeReturn.taxYear} US Individual Tax Return
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">
                      {activeReturn.returnType}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <ReturnStatusBadge status={activeReturn.status} />
                    <button
                      type="button"
                      onClick={() => onNavigate("returns")}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-900 text-xs font-semibold text-slate-800"
                    >
                      Edit Return Details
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
                <p className="text-[11px] text-slate-500">
                  Click any step above to update this client&apos;s tax return
                  stage and log the change automatically.
                </p>
              </div>
            )}

            {/* Related Documents & Previous Returns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Related Documents */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-caramel-dark" />
                    <span>Related Documents ({activeDocs.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate("documents")}
                    className="text-xs font-bold text-caramel-dark hover:underline"
                  >
                    Manage All
                  </button>
                </div>

                {activeDocs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">
                    No documents uploaded for this client yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl bg-[#F8F7F4] border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {doc.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {doc.category} • {doc.uploadedAt}
                          </p>
                        </div>
                        <DocumentStatusBadge status={doc.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Previous Returns & Update Log */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
                    <FileText className="w-4 h-4 text-caramel-dark" />
                    <span>Previous Returns</span>
                  </h3>
                  {activeClient.priorReturns.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      First-year client record (no prior returns on file).
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {activeClient.priorReturns.map((pr) => (
                        <div
                          key={pr.taxYear}
                          className="p-3 rounded-xl bg-[#F8F7F4] border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">
                              {pr.taxYear} • {pr.formType}
                            </span>
                            <p className="text-slate-600 mt-0.5">{pr.outcome}</p>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                            {pr.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-2.5">
                    <History className="w-3.5 h-3.5 text-caramel-dark" />
                    <span>Return Update History</span>
                  </h4>
                  <div className="space-y-2">
                    {activeLogs.slice(0, 3).map((l) => (
                      <div
                        key={l.id}
                        className="text-xs text-slate-700 border-l-2 border-caramel pl-3 py-0.5"
                      >
                        <p>{l.summary}</p>
                        <p className="text-[11px] text-slate-400">
                          {l.actorName} • {l.timestamp}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
