import { useState } from "react";
import { Check, Edit3, Eye, Plus, X } from "lucide-react";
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
  const [assignModalStaff, setAssignModalStaff] = useState<StaffMember | null>(
    null
  );
  const [selectedClientToAssign, setSelectedClientToAssign] = useState("");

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
      specialty: "Individual Form 1040 Preparation & Document Review",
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
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Staff &amp; Employees
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Individual staff accounts, client workload assignments, and access
            permissions based on job responsibilities
          </p>
        </div>

        {role === "admin" ? (
          <button
            type="button"
            onClick={openNewEmployee}
            className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Staff Account</span>
          </button>
        ) : (
          <span className="px-2.5 py-1 rounded border border-amber-200 bg-amber-50 text-[12px] font-medium text-amber-800 self-start sm:self-center">
            Read-only in Staff View
          </span>
        )}
      </div>

      {/* Unified 4-Cell Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4">
          <p className="text-[12px] font-medium text-slate-500">
            Staff Accounts
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-slate-900 crm-num leading-none">
            {staff.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[12px] font-medium text-slate-500">
            Active Team Members
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-emerald-700 crm-num leading-none">
            {staff.filter((s) => s.status === "Active").length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[12px] font-medium text-slate-500">
            Assigned Client Files
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-slate-900 crm-num leading-none">
            {clients.length}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[12px] font-medium text-slate-500">
            Open Team Tasks
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-slate-900 crm-num leading-none">
            {tasks.filter((t) => !t.completed).length}
          </p>
        </div>
      </section>

      {/* Enterprise Staff Directory Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
          <h3 className="text-[13.5px] font-semibold text-slate-900">
            Office Team Directory &amp; Assigned Clients
          </h3>
          <span className="text-[12px] text-slate-500">
            Click any client count to filter the Client Directory
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-3">Employee</th>
                <th className="py-2.5 px-3">Role &amp; Responsibility</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Assigned Clients</th>
                <th className="py-2.5 px-3 text-right">Active Returns</th>
                <th className="py-2.5 px-3 text-right">Open Tasks</th>
                <th className="py-2.5 px-3">Access Modules</th>
                <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13px]">
              {staff.map((member) => {
                const assignedClients = clients.filter(
                  (c) => c.assignedStaffId === member.id
                );
                const activeReturnsCount = returns.filter(
                  (r) =>
                    r.assignedStaffId === member.id && r.status !== "Completed"
                ).length;
                const openTasksCount = tasks.filter(
                  (t) => t.assignedStaffId === member.id && !t.completed
                ).length;

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded bg-[#1B365D] text-white text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                          {member.initials}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900 leading-tight">
                            {member.name}
                          </p>
                          <p className="text-[11.5px] text-slate-500">
                            {member.email} •{" "}
                            <span className="crm-mono">{member.phone}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle max-w-[230px]">
                      <p className="font-medium text-slate-800 text-[12.5px]">
                        {member.roleTitle}
                      </p>
                      <p className="text-[11.5px] text-slate-500 truncate">
                        {member.specialty}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 align-middle">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11.5px] font-medium border ${
                          member.status === "Active"
                            ? "bg-emerald-50/80 text-emerald-800 border-emerald-200"
                            : member.status === "Invited"
                            ? "bg-amber-50/80 text-amber-800 border-amber-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            member.status === "Active"
                              ? "bg-emerald-600"
                              : member.status === "Invited"
                              ? "bg-amber-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {member.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 align-middle">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewStaffClients(member.id)}
                          className="crm-mono text-[12px] font-semibold text-[#1B365D] hover:underline"
                        >
                          {assignedClients.length} client
                          {assignedClients.length === 1 ? "" : "s"}
                        </button>
                        {role === "admin" && (
                          <button
                            type="button"
                            onClick={() => {
                              const available = clients.find(
                                (c) => c.assignedStaffId !== member.id
                              );
                              setSelectedClientToAssign(available?.id || "");
                              setAssignModalStaff(member);
                            }}
                            className="text-[11px] px-1.5 py-0.5 rounded border border-slate-200 hover:border-slate-400 text-slate-600 bg-white"
                          >
                            + Assign
                          </button>
                        )}
                      </div>
                      {assignedClients.length > 0 && (
                        <p className="text-[11px] text-slate-400 truncate max-w-[180px] mt-0.5">
                          {assignedClients
                            .map((c) => c.fullName.split(",")[0])
                            .join(", ")}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-3 align-middle text-right crm-mono text-slate-800">
                      {activeReturnsCount}
                    </td>

                    <td className="py-3.5 px-3 align-middle text-right crm-mono text-slate-800">
                      {openTasksCount}
                    </td>

                    <td className="py-3.5 px-3 align-middle">
                      <span className="text-[12px] text-slate-700 crm-num">
                        {member.permissions.length} of{" "}
                        {STAFF_PERMISSION_META.length} modules
                      </span>
                    </td>

                    <td className="py-3.5 pl-3 pr-4 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {role === "admin" && (
                          <button
                            type="button"
                            onClick={() => openEditEmployee(member)}
                            className="crm-btn-secondary px-2.5 py-1 rounded text-[12px] inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Permissions</span>
                          </button>
                        )}
                        {member.id !== "staff-admin" && (
                          <button
                            type="button"
                            onClick={() => onPreviewAsEmployee(member.id)}
                            className="crm-btn-secondary px-2.5 py-1 rounded text-[12px] inline-flex items-center gap-1"
                            title={`Preview workspace as ${member.name}`}
                          >
                            <Eye className="w-3 h-3" />
                            <span>Preview</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Role-Based Access Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/60">
          <h3 className="text-[13.5px] font-semibold text-slate-900">
            Permissions Matrix by Staff Account
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-3">Staff Member</th>
                {STAFF_PERMISSION_META.map((p) => (
                  <th key={p.id} className="py-2.5 px-2.5 text-center">
                    {p.label.replace(" & ", " / ").split(" ").slice(0, 2).join(" ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {staff.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pl-4 pr-3 font-medium text-slate-900">
                    {s.name}
                  </td>
                  {STAFF_PERMISSION_META.map((p) => (
                    <td key={p.id} className="py-2.5 px-2.5 text-center">
                      {s.permissions.includes(p.id) ? (
                        <span className="inline-flex w-5 h-5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Assign Client Modal */}
      {assignModalStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Assign Client to {assignModalStaff.name}
              </h3>
              <button
                type="button"
                onClick={() => setAssignModalStaff(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Select Client Record
                </label>
                <select
                  value={selectedClientToAssign}
                  onChange={(e) => setSelectedClientToAssign(e.target.value)}
                  className="crm-input"
                >
                  <option value="">Choose a client...</option>
                  {clients
                    .filter((c) => c.assignedStaffId !== assignModalStaff.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.reference})
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setAssignModalStaff(null)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!selectedClientToAssign}
                  onClick={() => {
                    if (selectedClientToAssign) {
                      onAssignClientToStaff(
                        selectedClientToAssign,
                        assignModalStaff.id
                      );
                    }
                    setAssignModalStaff(null);
                  }}
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  Confirm Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Centered Add / Edit Employee & Permissions Modal */}
      {editor && role === "admin" && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-[15px] font-semibold text-slate-900">
                {isNew
                  ? "Add Office Staff Account"
                  : `Staff Profile & Permissions • ${editor.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Emily Carter"
                    value={editor.name}
                    onChange={(e) =>
                      setEditor({ ...editor, name: e.target.value })
                    }
                    className="crm-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Job Title *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Senior Tax Preparer"
                    value={editor.roleTitle}
                    onChange={(e) =>
                      setEditor({ ...editor, roleTitle: e.target.value })
                    }
                    className="crm-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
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
                    className="crm-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12px] font-medium text-slate-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={editor.phone}
                      onChange={(e) =>
                        setEditor({ ...editor, phone: e.target.value })
                      }
                      className="crm-input crm-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-slate-700 mb-1">
                      Status
                    </label>
                    <select
                      value={editor.status}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          status: e.target.value as StaffMember["status"],
                        })
                      }
                      className="crm-input"
                    >
                      <option value="Active">Active</option>
                      <option value="Invited">Invited</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Responsibilities / Focus
                  </label>
                  <input
                    type="text"
                    value={editor.specialty}
                    onChange={(e) =>
                      setEditor({ ...editor, specialty: e.target.value })
                    }
                    className="crm-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[12px] font-semibold text-slate-800">
                  Module Access Permissions
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STAFF_PERMISSION_META.map((perm) => {
                    const checked = editor.permissions.includes(perm.id);
                    return (
                      <button
                        key={perm.id}
                        type="button"
                        onClick={() => togglePermission(perm.id)}
                        className={`p-3 rounded-md border text-left flex items-start gap-2.5 transition-colors ${
                          checked
                            ? "border-[#1B365D] bg-[#1B365D]/[0.04]"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                            checked
                              ? "bg-[#1B365D] text-white"
                              : "border border-slate-300 bg-white"
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <div>
                          <p className="text-[12.5px] font-semibold text-slate-900 leading-tight">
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

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  {isNew ? "Create Staff Account" : "Save Permissions"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
