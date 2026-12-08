import { useState } from "react";
import { Check, Plus, Send, X } from "lucide-react";
import {
  ClientMessage,
  ClientRecord,
  FollowUpTask,
  StaffMember,
  TaskCategory,
  UserRole,
} from "@/lib/platform-types";

interface TasksSectionProps {
  role: UserRole;
  activeStaff: StaffMember;
  tasks: FollowUpTask[];
  clients: ClientRecord[];
  staff: StaffMember[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: FollowUpTask) => void;
}

export function TasksSection({
  role,
  activeStaff,
  tasks,
  clients,
  staff,
  onToggleTask,
  onAddTask,
}: TasksSectionProps) {
  const [statusFilter, setStatusFilter] = useState<"open" | "completed" | "all">(
    "open"
  );
  const [staffFilter, setStaffFilter] = useState(
    role === "employee" ? activeStaff.id : "all"
  );
  const [newOpen, setNewOpen] = useState(false);
  const [draft, setDraft] = useState({
    clientId: clients[0]?.id || "",
    assignedStaffId: activeStaff.id,
    title: "",
    category: "Missing Information" as TaskCategory,
    priority: "Normal" as FollowUpTask["priority"],
    dueDate: new Date().toISOString().split("T")[0],
  });

  const canManageTasks =
    role === "admin" || activeStaff.permissions.includes("manage_tasks");

  const filtered = tasks.filter((t) => {
    if (statusFilter === "open" && t.completed) return false;
    if (statusFilter === "completed" && !t.completed) return false;
    if (staffFilter !== "all" && t.assignedStaffId !== staffFilter)
      return false;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    onAddTask({
      id: `task-${Date.now()}`,
      clientId: draft.clientId,
      assignedStaffId: draft.assignedStaffId,
      title: draft.title.trim(),
      category: draft.category,
      priority: draft.priority,
      dueDate: draft.dueDate,
      completed: false,
    });
    setDraft({ ...draft, title: "" });
    setNewOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Follow-Up Tasks
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Track missing client information, document requests, and tax return
            reviews
          </p>
        </div>

        {canManageTasks && (
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Follow-Up Task</span>
          </button>
        )}
      </div>

      {/* Tasks Table Panel */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5 text-[12.5px]">
            {(
              [
                {
                  id: "open",
                  label: "Open",
                  count: tasks.filter((t) => !t.completed).length,
                },
                {
                  id: "completed",
                  label: "Completed",
                  count: tasks.filter((t) => t.completed).length,
                },
                { id: "all", label: "All Tasks", count: tasks.length },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`py-3 border-b-2 transition-colors ${
                  statusFilter === tab.id
                    ? "border-[#1B365D] text-[#1B365D] font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 font-medium"
                }`}
              >
                {tab.label}{" "}
                <span className="crm-mono text-[11px] text-slate-400 ml-1">
                  ({tab.count})
                </span>
              </button>
            ))}
          </div>

          <div className="py-2">
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="h-8 px-2.5 rounded-md border border-slate-300 bg-white text-[12px] text-slate-800 focus:outline-none focus:border-[#1B365D]"
            >
              <option value="all">All Staff Assignees</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name.replace(" (Admin)", "")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-2 w-10">Done</th>
                <th className="py-2.5 px-3">Task Description</th>
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Assignee</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 pl-3 pr-4 text-right">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-[13px] text-slate-500"
                  >
                    No tasks match this view.
                  </td>
                </tr>
              ) : (
                filtered.map((task) => {
                  const client = clients.find((c) => c.id === task.clientId);
                  const assignee = staff.find(
                    (s) => s.id === task.assignedStaffId
                  );
                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 pl-4 pr-2 align-middle">
                        <button
                          type="button"
                          disabled={!canManageTasks}
                          onClick={() => onToggleTask(task.id)}
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            task.completed
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "border-slate-300 bg-white hover:border-[#1B365D]"
                          }`}
                          aria-label="Toggle task completion"
                        >
                          {task.completed && <Check className="w-3 h-3" />}
                        </button>
                      </td>
                      <td className="py-3 px-3 align-middle">
                        <span
                          className={`font-medium ${
                            task.completed
                              ? "line-through text-slate-400"
                              : "text-slate-900"
                          }`}
                        >
                          {task.title}
                        </span>
                      </td>
                      <td className="py-3 px-3 align-middle font-medium text-slate-700 whitespace-nowrap">
                        {client?.fullName || "General"}
                      </td>
                      <td className="py-3 px-3 align-middle text-[12px] text-slate-600 whitespace-nowrap">
                        {task.category}
                      </td>
                      <td className="py-3 px-3 align-middle text-[12.5px] text-slate-700 whitespace-nowrap">
                        {assignee?.name.replace(" (Admin)", "") || "Office"}
                      </td>
                      <td className="py-3 px-3 align-middle crm-mono text-[12px] text-slate-600 whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="py-3 pl-3 pr-4 align-middle text-right">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium border ${
                            task.priority === "High"
                              ? "bg-rose-50 text-rose-800 border-rose-200"
                              : task.priority === "Normal"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Centered Create Task Modal */}
      {newOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Create Follow-Up Task
              </h3>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Task Description *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Request missing 1099-INT and verify bank routing..."
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                  className="crm-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Client
                  </label>
                  <select
                    value={draft.clientId}
                    onChange={(e) =>
                      setDraft({ ...draft, clientId: e.target.value })
                    }
                    className="crm-input"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Assign to Staff
                  </label>
                  <select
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
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        category: e.target.value as TaskCategory,
                      })
                    }
                    className="crm-input"
                  >
                    <option value="Missing Information">Missing Info</option>
                    <option value="Document Request">Document Request</option>
                    <option value="Return Review">Return Review</option>
                    <option value="Client Follow-Up">Client Follow-Up</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={draft.priority}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        priority: e.target.value as FollowUpTask["priority"],
                      })
                    }
                    className="crm-input"
                  >
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={draft.dueDate}
                    onChange={(e) =>
                      setDraft({ ...draft, dueDate: e.target.value })
                    }
                    className="crm-input crm-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface MessagesSectionProps {
  activeStaff: StaffMember;
  clients: ClientRecord[];
  staff: StaffMember[];
  messages: ClientMessage[];
  activeClientId: string;
  onSelectClientThread: (clientId: string) => void;
  onSendMessage: (clientId: string, body: string) => void;
}

export function MessagesSection({
  activeStaff,
  clients,
  staff,
  messages,
  activeClientId,
  onSelectClientThread,
  onSendMessage,
}: MessagesSectionProps) {
  const [replyText, setReplyText] = useState("");
  const currentClient =
    clients.find((c) => c.id === activeClientId) || clients[0];

  const threadMessages = messages.filter(
    (m) => m.clientId === currentClient?.id
  );

  const quickTemplates = [
    "Hello! Please upload your remaining 2025 W-2 or 1099 form in your Tax Documents tab so we can complete preparation.",
    "Your 2025 US Tax Return review summary is uploaded in your portal. Please review and confirm approval.",
    "Your tax return has been completed and accepted. Your flat-fee invoice receipt is available in your portal.",
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClient || !replyText.trim()) return;
    onSendMessage(currentClient.id, replyText.trim());
    setReplyText("");
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold text-slate-900">
          Client Messages
        </h2>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Direct office-to-client portal threads organised by client record
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
        {/* Left 4 Cols: Thread List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/60 text-[12px] font-semibold text-slate-700">
            Client Threads ({clients.length})
          </div>

          <div className="divide-y divide-slate-200 flex-1 overflow-y-auto">
            {clients.map((client) => {
              const clientMsgs = messages.filter(
                (m) => m.clientId === client.id
              );
              const lastMsg = clientMsgs[clientMsgs.length - 1];
              const hasUnread = clientMsgs.some((m) => m.unreadByOffice);
              const selected = currentClient?.id === client.id;
              const assigned = staff.find(
                (s) => s.id === client.assignedStaffId
              );

              return (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => onSelectClientThread(client.id)}
                  className={`w-full px-4 py-3 text-left transition-colors space-y-1 ${
                    selected
                      ? "bg-[#1B365D]/[0.06]"
                      : "hover:bg-slate-50/80"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-slate-900 truncate">
                      {client.fullName}
                    </span>
                    {hasUnread && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {client.reference} •{" "}
                    {assigned?.name.replace(" (Admin)", "") || "Office"}
                  </p>
                  <p className="text-[12px] text-slate-600 line-clamp-1">
                    {lastMsg ? lastMsg.body : "No messages yet"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 8 Cols: Thread Conversation */}
        {currentClient && (
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-white">
              <div>
                <h3 className="text-[14px] font-semibold text-slate-900">
                  {currentClient.fullName}
                </h3>
                <p className="text-[11.5px] text-slate-500">
                  <span className="crm-mono">{currentClient.reference}</span> •{" "}
                  {currentClient.email} •{" "}
                  <span className="crm-mono">{currentClient.phone}</span>
                </p>
              </div>
              <span className="text-[11.5px] text-slate-500 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                Sending as {activeStaff.name.replace(" (Admin)", "")}
              </span>
            </div>

            <div className="p-5 space-y-3.5 flex-1 overflow-y-auto bg-slate-50/40">
              {threadMessages.length === 0 ? (
                <div className="text-center py-14 text-[13px] text-slate-500">
                  No messages in this thread yet.
                </div>
              ) : (
                threadMessages.map((msg) => {
                  const isOffice = msg.senderType === "office";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-lg ${
                        isOffice ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                        <span className="font-medium text-slate-600">
                          {msg.senderName}
                        </span>
                        <span>•</span>
                        <span className="crm-num">{msg.timestamp}</span>
                      </div>
                      <div
                        className={`rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isOffice
                            ? "bg-[#1B365D] text-white"
                            : "bg-white border border-slate-200 text-slate-800"
                        }`}
                      >
                        {msg.body}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3.5 border-t border-slate-200 bg-white space-y-2.5"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-400 mr-1">
                  Templates:
                </span>
                {[
                  { label: "Request W-2 / Docs", idx: 0 },
                  { label: "Return Ready for Approval", idx: 1 },
                  { label: "Completion Notice", idx: 2 },
                ].map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setReplyText(quickTemplates[tpl.idx])}
                    className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-medium text-slate-700"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Message ${currentClient.fullName}...`}
                  className="crm-input flex-1"
                />
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px] inline-flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
