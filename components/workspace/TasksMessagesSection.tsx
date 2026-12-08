import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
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
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["open", "completed", "all"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
                statusFilter === tab
                  ? "bg-slate-900 text-white"
                  : "bg-[#F8F7F4] text-slate-700 border border-slate-200 hover:border-slate-400"
              }`}
            >
              {tab === "open"
                ? `Open Tasks (${tasks.filter((t) => !t.completed).length})`
                : tab === "completed"
                ? `Completed (${tasks.filter((t) => t.completed).length})`
                : "All Tasks"}
            </button>
          ))}

          <select
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white"
          >
            <option value="all">All Office Staff</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                Assigned: {s.name.replace(" (Admin)", "")}
              </option>
            ))}
          </select>
        </div>

        {canManageTasks && (
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="btn-caramel px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>Add Follow-Up Task</span>
          </button>
        )}
      </div>

      {newOpen && (
        <div className="bg-white rounded-2xl p-6 border-2 border-caramel shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-lg font-bold text-slate-900">
              Create Follow-Up Task
            </h3>
            <button
              type="button"
              onClick={() => setNewOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleCreate}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm"
          >
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Follow-Up Item Description *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Request missing 1099-INT statement and verify routing number"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Client
              </label>
              <select
                value={draft.clientId}
                onChange={(e) =>
                  setDraft({ ...draft, clientId: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Assign to Employee
              </label>
              <select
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
                Category &amp; Due Date
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      category: e.target.value as TaskCategory,
                    })
                  }
                  className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                >
                  <option value="Missing Information">Missing Info</option>
                  <option value="Document Request">Document Request</option>
                  <option value="Return Review">Return Review</option>
                  <option value="Client Follow-Up">Client Follow-Up</option>
                </select>
                <input
                  type="date"
                  value={draft.dueDate}
                  onChange={(e) =>
                    setDraft({ ...draft, dueDate: e.target.value })
                  }
                  className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between pt-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-700">Priority:</span>
                {(["High", "Normal", "Low"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDraft({ ...draft, priority: p })}
                    className={`px-3 py-1 rounded-lg font-semibold border ${
                      draft.priority === p
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-300"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-caramel px-5 py-2 rounded-xl text-xs font-bold"
                >
                  Save Task
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No follow-up tasks match this filter.
          </div>
        ) : (
          filtered.map((task) => {
            const client = clients.find((c) => c.id === task.clientId);
            const assignee = staff.find((s) => s.id === task.assignedStaffId);
            return (
              <div
                key={task.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    disabled={!canManageTasks}
                    onClick={() => onToggleTask(task.id)}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      task.completed
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-slate-300 hover:border-slate-900 bg-white"
                    }`}
                    aria-label="Toggle task complete"
                  >
                    {task.completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <div className="space-y-1">
                    <p
                      className={`text-sm font-bold ${
                        task.completed
                          ? "line-through text-slate-400"
                          : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Client: {client?.fullName || "General"}
                      </span>
                      <span>•</span>
                      <span>
                        Assigned:{" "}
                        <strong>
                          {assignee?.name.replace(" (Admin)", "") || "Office"}
                        </strong>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Due {task.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="px-2.5 py-1 rounded-lg bg-[#F8F7F4] border border-slate-200 text-xs font-semibold text-slate-700">
                    {task.category}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      task.priority === "High"
                        ? "bg-rose-50 text-rose-800 border border-rose-200"
                        : task.priority === "Normal"
                        ? "bg-amber-50 text-amber-800 border border-amber-200"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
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
    "Your 2025 US Tax Return review summary is now uploaded in your portal. Please review and let us know if you approve.",
    "Your return has been completed and accepted. Your flat-fee invoice receipt is available in your portal.",
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentClient || !replyText.trim()) return;
    onSendMessage(currentClient.id, replyText.trim());
    setReplyText("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left: Client Threads */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="px-4 py-3.5 border-b border-slate-200 bg-[#F8F7F4] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Client Conversations
          </span>
          <MessageSquare className="w-4 h-4 text-caramel-dark" />
        </div>

        <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
          {clients.map((client) => {
            const clientMsgs = messages.filter((m) => m.clientId === client.id);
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
                className={`w-full p-4 text-left transition-colors space-y-1 ${
                  selected
                    ? "bg-amber-50/70 border-l-4 border-l-caramel"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {client.fullName}
                  </span>
                  {hasUnread && (
                    <span className="px-2 py-0.5 rounded-full bg-caramel text-slate-950 text-[10px] font-bold">
                      New
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Assigned:{" "}
                  {assigned?.name.replace(" (Admin)", "") || "Office"}
                </p>
                <p className="text-xs text-slate-600 line-clamp-1">
                  {lastMsg
                    ? lastMsg.body
                    : "No messages yet - start conversation"}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Active Conversation Thread */}
      {currentClient && (
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-h-[540px]">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {currentClient.fullName}
              </h3>
              <p className="text-xs text-slate-500">
                {currentClient.reference} • {currentClient.email} •{" "}
                {currentClient.phone}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F8F7F4] border border-slate-200 text-xs font-semibold text-slate-700">
              Replying as {activeStaff.name.replace(" (Admin)", "")}
            </span>
          </div>

          <div className="p-6 space-y-4 flex-1 overflow-y-auto bg-[#F8F7F4]/60">
            {threadMessages.length === 0 ? (
              <div className="text-center py-12 text-sm text-slate-500">
                No messages with {currentClient.fullName} yet. Send a message
                below to notify their client portal.
              </div>
            ) : (
              threadMessages.map((msg) => {
                const isOffice = msg.senderType === "office";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-xl ${
                      isOffice ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                      <span className="font-bold text-slate-700">
                        {msg.senderName}
                      </span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isOffice
                          ? "bg-[#0F172A] text-white"
                          : "bg-white border border-slate-200 text-slate-800 shadow-sm"
                      }`}
                    >
                      {msg.body}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Templates + Composer */}
          <form
            onSubmit={handleSend}
            className="p-4 border-t border-slate-200 bg-white space-y-3 rounded-b-2xl"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 inline-flex items-center gap-1 mr-1">
                <Sparkles className="w-3 h-3 text-caramel-dark" /> Quick Reply:
              </span>
              {[
                { label: "Request W-2 / Docs", idx: 0 },
                { label: "Ready for Review", idx: 1 },
                { label: "Return Completed", idx: 2 },
              ].map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => setReplyText(quickTemplates[tpl.idx])}
                  className="px-2.5 py-1 rounded-lg bg-[#F8F7F4] hover:bg-amber-50 border border-slate-200 text-[11px] font-semibold text-slate-700"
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
                placeholder={`Write a message to ${currentClient.fullName}...`}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                className="btn-caramel px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
