import { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  FileText,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { STAFF_PERMISSION_META } from "@/lib/platform-data";
import {
  ClientRecord,
  FollowUpTask,
  StaffMember,
  StaffPermission,
  TaxReturnRecord,
  UserRole,
} from "@/lib/platform-types";

interface EmployeesSectionProps {
  role: UserRole;
  staff: StaffMember[];
  clients: ClientRecord[];
  returns: TaxReturnRecord[];
  tasks: FollowUpTask[];
  onSaveStaff: (member: StaffMember, isNew: boolean) => void;
  onAssignClientToStaff: (clientId: string, staffId: string) => void;
  onViewStaffClients: (staffId: string) => void;
  onPreviewAsEmployee: (staffId: string) => void;
}

export default function EmployeesSection({
  role,
  staff,
  clients,
  returns,
  tasks,
  onSaveStaff,
  onAssignClientToStaff,
  onViewStaffClients,
  onPreviewAsEmployee,
}: EmployeesSectionProps) {
  const [editor, setEditor] = useState<StaffMember | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [assignPick, setAssignPick] = useState<Record<string, string>>({});

  const openNewEmployee = () => {
    setIsNew(true);
    setEditor({
      id: `staff-${Date.now()}`,
      name: "",
      initials: "ST",
      roleTitle: "Tax Preparer",
      email: "",
      phone: "(430) 244-1818",
      status: "Active",
      permissions: [
        "manage_clients",
        "prepare_returns",
        "review_documents",
        "manage_tasks",
        "client_messaging",
      ],
      joinedDate: "Dec 2026",
      specialty: "Individual US Form 1040 Preparation & Document Review",
    });
  };

  const openEditEmployee = (member: StaffMember) => {
    setIsNew(false);
    setEditor({ ...member, permissions: [...member.permissions] });
  };

  const togglePermission = (perm: StaffPermission) => {
    if (!editor) return;
    const exists = editor.permissions.includes(perm);
    setEditor({
      ...editor,
      permissions: exists
        ? editor.permissions.filter((p) => p !== perm)
        : [...editor.permissions, perm],
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor || !editor.name.trim()) return;
    const initials = editor.name
      .replace(/\(.*\)/, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase();

    onSaveStaff(
      {
        ...editor,
        name: editor.name.trim(),
        initials: initials || "ST",
      },
      isNew
    );
    setEditor(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
            Office Team &amp; Access Control
          </span>
          <h2 className="text-2xl font-bold text-slate-900">
            Staff &amp; Employees Management
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Manage individual staff accounts, assign clients to employees, and
            control access permissions based on job responsibilities.
          </p>
        </div>

        {role === "admin" ? (
          <button
            type="button"
            onClick={openNewEmployee}
            className="btn-caramel px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 shrink-0 self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>Add Employee Account</span>
          </button>
        ) : (
          <span className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
            Read-only in Employee View (Admin manages staff permissions)
          </span>
        )}
      </div>

      {/* Team Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Total Office Accounts
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {staff.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Active Staff Members
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {staff.filter((s) => s.status === "Active").length}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Clients Assigned
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {clients.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Open Staff Follow-Ups
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {tasks.filter((t) => !t.completed).length}
          </p>
        </div>
      </div>

      {/* Add / Edit Staff Account & Permissions Modal Card */}
      {editor && role === "admin" && (
        <div className="bg-white rounded-2xl p-6 border-2 border-caramel shadow-md space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                {isNew
                  ? "New Office Staff Account"
                  : "Edit Employee & Access Permissions"}
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                {isNew ? "Create Employee Profile" : editor.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditor(null)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Employee Full Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Emily Carter"
                  value={editor.name}
                  onChange={(e) =>
                    setEditor({ ...editor, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Title / Responsibility *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Senior Tax Preparer"
                  value={editor.roleTitle}
                  onChange={(e) =>
                    setEditor({ ...editor, roleTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Account Status
                </label>
                <select
                  value={editor.status}
                  onChange={(e) =>
                    setEditor({
                      ...editor,
                      status: e.target.value as StaffMember["status"],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 bg-white focus:outline-none focus:border-slate-900"
                >
                  <option value="Active">Active</option>
                  <option value="Invited">Invited</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email *
                </label>
                <input
                  required
                  type="email"
                  placeholder="name@bntprofessional.com"
                  value={editor.email}
                  onChange={(e) =>
                    setEditor({ ...editor, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Direct Phone
                </label>
                <input
                  type="tel"
                  value={editor.phone}
                  onChange={(e) =>
                    setEditor({ ...editor, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Focus Area / Specialty
                </label>
                <input
                  type="text"
                  value={editor.specialty}
                  onChange={(e) =>
                    setEditor({ ...editor, specialty: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            {/* Granular Role Permissions Checkboxes */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Access Permissions Based on Job Responsibilities
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {STAFF_PERMISSION_META.map((perm) => {
                  const checked = editor.permissions.includes(perm.id);
                  return (
                    <button
                      key={perm.id}
                      type="button"
                      onClick={() => togglePermission(perm.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        checked
                          ? "bg-amber-50/70 border-caramel text-slate-900"
                          : "bg-[#F8F7F4] border-slate-200 text-slate-600"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                          checked
                            ? "bg-slate-900 text-white"
                            : "bg-white border border-slate-300 text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {perm.label}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {perm.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-caramel px-5 py-2 rounded-xl text-sm font-bold"
              >
                {isNew ? "Create Employee Account" : "Save Permissions"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {staff.map((member) => {
          const assignedClients = clients.filter(
            (c) => c.assignedStaffId === member.id
          );
          const unassignedForMember = clients.filter(
            (c) => c.assignedStaffId !== member.id
          );
          const memberReturns = returns.filter(
            (r) => r.assignedStaffId === member.id
          );
          const inProgressCount = memberReturns.filter(
            (r) => r.status !== "Completed"
          ).length;
          const completedCount = memberReturns.filter(
            (r) => r.status === "Completed"
          ).length;
          const openTaskCount = tasks.filter(
            (t) => t.assignedStaffId === member.id && !t.completed
          ).length;

          return (
            <div
              key={member.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="w-12 h-12 rounded-2xl bg-[#0F172A] text-caramel-light font-bold text-sm flex items-center justify-center shrink-0">
                      {member.initials}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900">
                          {member.name}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            member.status === "Active"
                              ? "bg-emerald-100 text-emerald-800"
                              : member.status === "Invited"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {member.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-caramel-dark">
                        {member.roleTitle} • Joined {member.joinedDate}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {member.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {member.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  {role === "admin" && (
                    <button
                      type="button"
                      onClick={() => openEditEmployee(member)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 hover:border-slate-900 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit &amp; Permissions</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 bg-[#F8F7F4] rounded-xl px-3.5 py-2.5 border border-slate-200">
                  <strong className="text-slate-900">Responsibility:</strong>{" "}
                  {member.specialty}
                </p>

                {/* Workload Stats */}
                <div className="grid grid-cols-4 gap-2.5 text-center">
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-2.5">
                    <Users className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900">
                      {assignedClients.length}
                    </p>
                    <p className="text-[11px] text-slate-500">Clients</p>
                  </div>
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-2.5">
                    <FileText className="w-4 h-4 text-sky-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900">
                      {inProgressCount}
                    </p>
                    <p className="text-[11px] text-slate-500">In Progress</p>
                  </div>
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900">
                      {completedCount}
                    </p>
                    <p className="text-[11px] text-slate-500">Completed</p>
                  </div>
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-2.5">
                    <ClipboardList className="w-4 h-4 text-amber-600 mx-auto mb-1" />
                    <p className="text-lg font-bold text-slate-900">
                      {openTaskCount}
                    </p>
                    <p className="text-[11px] text-slate-500">Open Tasks</p>
                  </div>
                </div>

                {/* Active Access Permissions */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-caramel-dark" />
                    <span>Granted Workspace Permissions</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STAFF_PERMISSION_META.map((perm) => {
                      const active = member.permissions.includes(perm.id);
                      if (!active) return null;
                      return (
                        <span
                          key={perm.id}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-800"
                        >
                          {perm.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Assigned Client Pills + Quick Assign */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Assigned Clients ({assignedClients.length})
                  </p>
                  {assignedClients.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No clients assigned yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {assignedClients.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onViewStaffClients(member.id)}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-semibold text-slate-900 transition-colors"
                        >
                          {c.fullName}
                        </button>
                      ))}
                    </div>
                  )}

                  {role === "admin" && unassignedForMember.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                      <select
                        value={assignPick[member.id] || ""}
                        onChange={(e) =>
                          setAssignPick({
                            ...assignPick,
                            [member.id]: e.target.value,
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800 bg-white"
                      >
                        <option value="">Assign another client...</option>
                        {unassignedForMember.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.fullName} ({c.reference})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!assignPick[member.id]}
                        onClick={() => {
                          const cid = assignPick[member.id];
                          if (!cid) return;
                          onAssignClientToStaff(cid, member.id);
                          setAssignPick({ ...assignPick, [member.id]: "" });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold disabled:opacity-40"
                      >
                        Assign
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onViewStaffClients(member.id)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 hover:border-slate-900 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5 text-caramel-dark" />
                  <span>Open Assigned Clients</span>
                </button>

                {member.id !== "staff-admin" && (
                  <button
                    type="button"
                    onClick={() => onPreviewAsEmployee(member.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-caramel-light" />
                    <span>
                      Preview as {member.name.split(" ")[0]}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
