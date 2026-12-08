"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Eye,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import {
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_LOGS,
  INITIAL_MESSAGES,
  INITIAL_PAYMENTS,
  INITIAL_RETURNS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_TASKS,
  RETURN_STAGES,
} from "@/lib/platform-data";
import {
  ClientDocument,
  ClientMessage,
  ClientRecord,
  DocumentStatus,
  FirmSettings,
  FollowUpTask,
  InvoicePayment,
  OfficeSection,
  ReturnStageNumber,
  ReturnStatus,
  ReturnUpdateLog,
  StaffMember,
  TaxReturnRecord,
  UserRole,
} from "@/lib/platform-types";
import DashboardOverview from "@/components/workspace/DashboardOverview";
import ClientsSection from "@/components/workspace/ClientsSection";
import EmployeesSection from "@/components/workspace/EmployeesSection";
import TaxReturnsSection from "@/components/workspace/TaxReturnsSection";
import DocumentsSection from "@/components/workspace/DocumentsSection";
import {
  MessagesSection,
  TasksSection,
} from "@/components/workspace/TasksMessagesSection";
import {
  PaymentsSection,
  SettingsSection,
} from "@/components/workspace/PaymentsSettingsSection";
import ClientPortalView from "@/components/workspace/ClientPortalView";

export default function AdminWorkspacePage() {
  const [signedIn, setSignedIn] = useState(true);
  const [role, setRole] = useState<UserRole>("admin");
  const [activeSection, setActiveSection] =
    useState<OfficeSection>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [clients, setClients] = useState<ClientRecord[]>(INITIAL_CLIENTS);
  const [returns, setReturns] = useState<TaxReturnRecord[]>(INITIAL_RETURNS);
  const [documents, setDocuments] =
    useState<ClientDocument[]>(INITIAL_DOCUMENTS);
  const [tasks, setTasks] = useState<FollowUpTask[]>(INITIAL_TASKS);
  const [messages, setMessages] = useState<ClientMessage[]>(INITIAL_MESSAGES);
  const [payments, setPayments] = useState<InvoicePayment[]>(INITIAL_PAYMENTS);
  const [logs, setLogs] = useState<ReturnUpdateLog[]>(INITIAL_LOGS);
  const [settings, setSettings] = useState<FirmSettings>(INITIAL_SETTINGS);

  const [activeEmployeeId, setActiveEmployeeId] = useState<string>("staff-1");
  const [selectedClientId, setSelectedClientId] = useState<string>(
    INITIAL_CLIENTS[0].id
  );
  const [clientStaffFilter, setClientStaffFilter] = useState<string>("all");

  const activeStaff =
    role === "admin"
      ? staff.find((s) => s.id === "staff-admin") || staff[0]
      : staff.find((s) => s.id === activeEmployeeId) || staff[1] || staff[0];

  const activePreviewClient =
    clients.find((c) => c.id === selectedClientId) || clients[0];

  const appendLog = (clientId: string, summary: string) => {
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        clientId,
        actorName: activeStaff.name.replace(" (Admin)", ""),
        summary,
        timestamp: "Just now",
      },
      ...prev,
    ]);
  };

  const handleSaveClient = (client: ClientRecord, isNew: boolean) => {
    if (isNew) {
      setClients((prev) => [client, ...prev]);
      const newReturn: TaxReturnRecord = {
        id: `ret-${Date.now()}`,
        clientId: client.id,
        taxYear: settings.defaultTaxYear,
        returnType: `Form 1040 (${client.filingStatus})`,
        assignedStaffId: client.assignedStaffId,
        stage: 1,
        status: "Not Started",
        w2Count: 0,
        form1099Count: 0,
        wagesTotal: 0,
        otherIncomeTotal: 0,
        deductionsSummary: "Awaiting client tax documents",
        estimatedOutcome: "Pending intake",
        clientActionRequested:
          "Please verify personal details and upload 2025 W-2 / 1099 forms.",
        filingOutcome: "Return opened",
        paymentStatus: "Pending",
        lastUpdated: "Just now",
      };
      setReturns((prev) => [newReturn, ...prev]);
      setSelectedClientId(client.id);
      appendLog(
        client.id,
        `Created client record ${client.reference} and opened ${settings.defaultTaxYear} Form 1040 return (Step 1: Client added).`
      );
    } else {
      setClients((prev) =>
        prev.map((c) => (c.id === client.id ? client : c))
      );
      appendLog(client.id, "Updated client contact and filing profile.");
    }
  };

  const handleReassignClient = (clientId: string, newStaffId: string) => {
    const targetStaff = staff.find((s) => s.id === newStaffId);
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId ? { ...c, assignedStaffId: newStaffId } : c
      )
    );
    setReturns((prev) =>
      prev.map((r) =>
        r.clientId === clientId ? { ...r, assignedStaffId: newStaffId } : r
      )
    );
    appendLog(
      clientId,
      `Assigned client record and tax return to ${
        targetStaff?.name.replace(" (Admin)", "") || "staff"
      }.`
    );
  };

  const handleSaveStaff = (member: StaffMember, isNew: boolean) => {
    if (isNew) {
      setStaff((prev) => [...prev, member]);
    } else {
      setStaff((prev) =>
        prev.map((s) => (s.id === member.id ? member : s))
      );
    }
  };

  const handleUpdateReturnStage = (
    returnId: string,
    stage: ReturnStageNumber
  ) => {
    const target = returns.find((r) => r.id === returnId);
    if (!target) return;
    const statusMap: Record<ReturnStageNumber, ReturnStatus> = {
      1: "Not Started",
      2: "Waiting for Client",
      3: "In Progress",
      4: "Under Review",
      5: "Completed",
    };
    const nextStatus = statusMap[stage];
    const stageLabel =
      RETURN_STAGES.find((s) => s.step === stage)?.label || "";

    setReturns((prev) =>
      prev.map((r) =>
        r.id === returnId
          ? { ...r, stage, status: nextStatus, lastUpdated: "Just now" }
          : r
      )
    );
    appendLog(
      target.clientId,
      `Updated return to Step ${stage} (${stageLabel}) • ${nextStatus}.`
    );
  };

  const handleSaveReturn = (updated: TaxReturnRecord, isNew: boolean) => {
    if (isNew) {
      setReturns((prev) => [updated, ...prev]);
      appendLog(
        updated.clientId,
        `Opened ${updated.taxYear} ${updated.returnType} return.`
      );
    } else {
      setReturns((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r))
      );
      appendLog(
        updated.clientId,
        `Updated ${updated.taxYear} tax return details (Step ${updated.stage} • ${updated.status}).`
      );
    }
  };

  const handleUpdateDocStatus = (docId: string, status: DocumentStatus) => {
    const target = documents.find((d) => d.id === docId);
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status } : d))
    );
    if (target) {
      appendLog(
        target.clientId,
        `Marked document "${target.name}" as ${status}.`
      );
    }
  };

  const handleAddDocument = (
    doc: ClientDocument,
    createFollowUpTask: boolean
  ) => {
    setDocuments((prev) => [doc, ...prev]);
    if (createFollowUpTask) {
      const client = clients.find((c) => c.id === doc.clientId);
      setTasks((prev) => [
        {
          id: `task-${Date.now()}`,
          clientId: doc.clientId,
          assignedStaffId: client?.assignedStaffId || activeStaff.id,
          title: `Requested missing document: ${doc.name}`,
          category: "Document Request",
          priority: "High",
          dueDate: new Date().toISOString().split("T")[0],
          completed: false,
        },
        ...prev,
      ]);
      appendLog(doc.clientId, `Requested missing document: ${doc.name}.`);
    } else {
      appendLog(doc.clientId, `Uploaded document: ${doc.name}.`);
    }
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const handleAddTask = (task: FollowUpTask) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleOfficeSendMessage = (clientId: string, body: string) => {
    setMessages((prev) =>
      prev
        .map((m) =>
          m.clientId === clientId ? { ...m, unreadByOffice: false } : m
        )
        .concat({
          id: `msg-${Date.now()}`,
          clientId,
          senderType: "office",
          senderName: activeStaff.name.replace(" (Admin)", ""),
          senderRole: activeStaff.roleTitle,
          body,
          timestamp: "Just now",
        })
    );
  };

  const handleClientSendMessage = (body: string) => {
    if (!activePreviewClient) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        clientId: activePreviewClient.id,
        senderType: "client",
        senderName: activePreviewClient.fullName,
        senderRole: "Client",
        body,
        timestamp: "Just now",
        unreadByOffice: true,
      },
    ]);
  };

  const handleTogglePayment = (paymentId: string) => {
    const inv = payments.find((p) => p.id === paymentId);
    const nextStatus = inv?.status === "Pending" ? "Complete" : "Pending";
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId ? { ...p, status: nextStatus } : p
      )
    );
    if (inv) {
      setReturns((prev) =>
        prev.map((r) =>
          r.clientId === inv.clientId ? { ...r, paymentStatus: nextStatus } : r
        )
      );
      appendLog(
        inv.clientId,
        `Marked invoice ${inv.invoiceNumber} ($${inv.amount}) payment ${nextStatus}.`
      );
    }
  };

  const handleIssueInvoice = (invoice: InvoicePayment) => {
    setPayments((prev) => [invoice, ...prev]);
    appendLog(
      invoice.clientId,
      `Issued flat-fee invoice ${invoice.invoiceNumber} for $${invoice.amount}.`
    );
  };

  // Clean Enterprise Sign-In Screen
  if (!signedIn) {
    return (
      <div className="crm-root min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-lg border border-slate-200 shadow-sm p-7 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <Image
              src="/logo.png"
              alt="BNT Professional Services"
              width={128}
              height={128}
              className="w-11 h-11 object-contain shrink-0"
            />
            <div>
              <h1 className="text-[16px] font-semibold text-slate-900">
                BNT Tax Practice Platform
              </h1>
              <p className="text-[12px] text-slate-500">
                Select an account role to sign in
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setRole("admin");
                setSignedIn(true);
              }}
              className="w-full p-3.5 rounded-md border border-slate-200 hover:border-[#1B365D] hover:bg-slate-50 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <p className="text-[13.5px] font-semibold text-slate-900">
                  Administrator (Principal Consultant)
                </p>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  Full practice access: Staff permissions, clients, returns &amp;
                  billing
                </p>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#1B365D] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("employee");
                setSignedIn(true);
              }}
              className="w-full p-3.5 rounded-md border border-slate-200 hover:border-[#1B365D] hover:bg-slate-50 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <p className="text-[13.5px] font-semibold text-slate-900">
                  Office Staff / Tax Preparer
                </p>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  Assigned clients, return preparation, documents &amp; tasks
                </p>
              </div>
              <UserCheck className="w-4 h-4 text-slate-500 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("client");
                setSignedIn(true);
              }}
              className="w-full p-3.5 rounded-md border border-slate-200 hover:border-[#1B365D] hover:bg-slate-50 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <p className="text-[13.5px] font-semibold text-slate-900">
                  Individual Client Portal
                </p>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  My Information, Tax Documents, My Tax Return &amp; Messages
                </p>
              </div>
              <Lock className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[12px] text-slate-500">
            <span>133 N Henderson St, Rusk, TX</span>
            <Link
              href="/"
              className="font-medium text-[#1B365D] hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const openTasksCount = tasks.filter((t) => !t.completed).length;
  const unreadMsgsCount = messages.filter((m) => m.unreadByOffice).length;
  const outstandingDocsCount = documents.filter(
    (d) => d.status === "Requested" || d.status === "Needs Attention"
  ).length;

  const navGroups: Array<{
    heading: string;
    items: Array<{
      id: OfficeSection;
      label: string;
      icon: typeof LayoutDashboard;
      badge?: number;
    }>;
  }> = [
    {
      heading: "Practice",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "clients", label: "Clients", icon: Users, badge: clients.length },
        {
          id: "returns",
          label: "Tax Returns",
          icon: FileText,
          badge: returns.filter((r) => r.status !== "Completed").length,
        },
        {
          id: "documents",
          label: "Documents",
          icon: FolderOpen,
          badge: outstandingDocsCount || undefined,
        },
      ],
    },
    {
      heading: "Workflow",
      items: [
        {
          id: "tasks",
          label: "Tasks",
          icon: ClipboardList,
          badge: openTasksCount || undefined,
        },
        {
          id: "messages",
          label: "Messages",
          icon: MessageSquare,
          badge: unreadMsgsCount || undefined,
        },
        { id: "payments", label: "Payments", icon: CreditCard },
      ],
    },
    {
      heading: "Administration",
      items: [
        {
          id: "employees",
          label: "Staff & Employees",
          icon: UserCheck,
          badge: staff.length,
        },
        { id: "settings", label: "Settings", icon: Settings },
      ],
    },
  ];

  const sectionLabels: Record<OfficeSection, string> = {
    dashboard: "Dashboard",
    clients: "Clients",
    employees: "Staff & Employees",
    returns: "Tax Returns",
    documents: "Documents",
    tasks: "Tasks",
    messages: "Messages",
    payments: "Payments",
    settings: "Settings",
  };

  // Pure White Enterprise Tax-CRM Sidebar
  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 text-slate-800 select-none">
      {/* Aligned 56px Top Brand Header */}
      <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <Image
            src="/logo.png"
            alt="BNT Professional Services"
            width={128}
            height={128}
            className="w-8 h-8 object-contain shrink-0"
          />
          <div className="min-w-0">
            <span className="block text-[13.5px] font-semibold text-slate-900 truncate leading-tight">
              BNT Tax Practice
            </span>
            <span className="block text-[11px] text-slate-500 truncate leading-tight">
              Office CRM &amp; Portal
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded text-slate-400 hover:text-slate-700"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      {role !== "client" ? (
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.heading} className="space-y-0.5">
              <p className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                {group.heading}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`relative w-full h-9 px-2.5 rounded-md text-[13px] flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? "bg-[#1B365D]/[0.08] text-[#1B365D] font-semibold"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 font-medium"
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#1B365D]" />
                    )}
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#1B365D]" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === "number" && (
                      <span
                        className={`crm-mono text-[11px] px-1.5 py-0.5 rounded leading-none ${
                          active
                            ? "bg-[#1B365D] text-white font-medium"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      ) : (
        <div className="flex-1 p-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1B365D]">
              Client Portal Preview
            </p>
            <p className="text-[12px] text-slate-600 leading-normal">
              Viewing private portal for{" "}
              <strong className="text-slate-900">
                {activePreviewClient?.fullName}
              </strong>
              .
            </p>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className="crm-btn-primary w-full py-1.5 rounded text-[12px]"
            >
              Return to Admin View
            </button>
          </div>
        </div>
      )}

      {/* Bottom Profile & Utility Links */}
      <div className="border-t border-slate-200 p-3 space-y-2.5 bg-slate-50/50">
        <div className="flex items-center gap-2.5 px-1">
          <span className="w-8 h-8 rounded-md bg-[#1B365D] text-white text-[11.5px] font-semibold flex items-center justify-center shrink-0">
            {role === "client"
              ? activePreviewClient?.initials
              : activeStaff.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-slate-900 truncate leading-tight">
              {role === "client"
                ? activePreviewClient?.fullName
                : activeStaff.name.replace(" (Admin)", "")}
            </p>
            <p className="text-[11px] text-slate-500 truncate leading-tight">
              {role === "admin"
                ? "Administrator"
                : role === "employee"
                ? activeStaff.roleTitle
                : "Tax Client"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-200/80 text-[11.5px]">
          <Link
            href="/"
            className="px-2 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium flex items-center justify-center gap-1"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Website</span>
          </Link>
          <button
            type="button"
            onClick={() => setSignedIn(false)}
            className="px-2 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium flex items-center justify-center gap-1"
          >
            <LogOut className="w-3 h-3" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="crm-root min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Desktop Fixed White Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-[236px] lg:flex lg:flex-col">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-[250px] max-w-[85vw] h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="lg:pl-[236px] flex flex-col min-h-screen">
        {/* Aligned 56px White Sticky Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 text-[13px] truncate">
              <span className="text-slate-400 hidden sm:inline">
                Workspace
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline shrink-0" />
              <span className="font-semibold text-slate-900 truncate">
                {role === "client"
                  ? "Client Portal"
                  : sectionLabels[activeSection]}
              </span>
            </div>
          </div>

          {/* Right: Compact Segmented Role Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden xl:inline text-[11.5px] text-slate-400 font-medium">
              Role View:
            </span>
            <div className="inline-flex items-center rounded-md bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`px-2.5 py-1 rounded text-[12px] transition-colors ${
                  role === "admin"
                    ? "bg-white text-slate-900 font-semibold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => setRole("employee")}
                className={`px-2.5 py-1 rounded text-[12px] transition-colors ${
                  role === "employee"
                    ? "bg-white text-slate-900 font-semibold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                Staff
              </button>
              <button
                type="button"
                onClick={() => setRole("client")}
                className={`px-2.5 py-1 rounded text-[12px] transition-colors inline-flex items-center gap-1 ${
                  role === "client"
                    ? "bg-white text-slate-900 font-semibold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Client</span>
              </button>
            </div>

            {role === "employee" && (
              <select
                value={activeEmployeeId}
                onChange={(e) => setActiveEmployeeId(e.target.value)}
                className="h-8 px-2.5 rounded-md border border-slate-300 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-[#1B365D]"
                aria-label="Select active employee"
              >
                {staff
                  .filter((s) => s.id !== "staff-admin")
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            )}

            {role === "client" && (
              <select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="h-8 px-2.5 rounded-md border border-slate-300 bg-white text-[12px] font-medium text-slate-800 focus:outline-none focus:border-[#1B365D]"
                aria-label="Select active client"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <div className="p-4 sm:p-6 lg:p-7 flex-1 max-w-[1380px] w-full mx-auto">
          {role === "client" && activePreviewClient ? (
            <ClientPortalView
              client={activePreviewClient}
              taxReturn={returns.find(
                (r) => r.clientId === activePreviewClient.id
              )}
              documents={documents.filter(
                (d) => d.clientId === activePreviewClient.id
              )}
              messages={messages.filter(
                (m) => m.clientId === activePreviewClient.id
              )}
              invoices={payments.filter(
                (p) => p.clientId === activePreviewClient.id
              )}
              welcomeNote={settings.portalWelcomeNote}
              onUpdateClientInfo={(updated) =>
                handleSaveClient(updated, false)
              }
              onClientUploadDocument={(doc) => handleAddDocument(doc, false)}
              onClientSendMessage={handleClientSendMessage}
            />
          ) : (
            <>
              {activeSection === "dashboard" && (
                <DashboardOverview
                  role={role}
                  activeStaff={activeStaff}
                  clients={clients}
                  staff={staff}
                  returns={returns}
                  documents={documents}
                  tasks={tasks}
                  payments={payments}
                  logs={logs}
                  onNavigate={setActiveSection}
                  onSelectClient={(clientId) => {
                    setSelectedClientId(clientId);
                    setActiveSection("clients");
                  }}
                  onFilterByStaff={(staffId) => {
                    setClientStaffFilter(staffId);
                    setActiveSection("clients");
                  }}
                />
              )}

              {activeSection === "clients" && (
                <ClientsSection
                  role={role}
                  activeStaff={activeStaff}
                  clients={clients}
                  staff={staff}
                  returns={returns}
                  documents={documents}
                  logs={logs}
                  selectedClientId={selectedClientId}
                  staffFilter={clientStaffFilter}
                  onSelectClient={setSelectedClientId}
                  onStaffFilterChange={setClientStaffFilter}
                  onSaveClient={handleSaveClient}
                  onReassignClient={handleReassignClient}
                  onUpdateReturnStage={handleUpdateReturnStage}
                  onNavigate={setActiveSection}
                  onOpenClientMessage={(clientId) => {
                    setSelectedClientId(clientId);
                    setActiveSection("messages");
                  }}
                  onPreviewClientPortal={(clientId) => {
                    setSelectedClientId(clientId);
                    setRole("client");
                  }}
                />
              )}

              {activeSection === "employees" && (
                <EmployeesSection
                  role={role}
                  staff={staff}
                  clients={clients}
                  returns={returns}
                  tasks={tasks}
                  onSaveStaff={handleSaveStaff}
                  onAssignClientToStaff={handleReassignClient}
                  onViewStaffClients={(staffId) => {
                    setClientStaffFilter(staffId);
                    setActiveSection("clients");
                  }}
                  onPreviewAsEmployee={(staffId) => {
                    setActiveEmployeeId(staffId);
                    setRole("employee");
                    setActiveSection("dashboard");
                  }}
                />
              )}

              {activeSection === "returns" && (
                <TaxReturnsSection
                  role={role}
                  activeStaff={activeStaff}
                  returns={returns}
                  clients={clients}
                  staff={staff}
                  onSaveReturn={handleSaveReturn}
                />
              )}

              {activeSection === "documents" && (
                <DocumentsSection
                  role={role}
                  activeStaff={activeStaff}
                  documents={documents}
                  clients={clients}
                  onUpdateDocumentStatus={handleUpdateDocStatus}
                  onAddDocument={handleAddDocument}
                />
              )}

              {activeSection === "tasks" && (
                <TasksSection
                  role={role}
                  activeStaff={activeStaff}
                  tasks={tasks}
                  clients={clients}
                  staff={staff}
                  onToggleTask={handleToggleTask}
                  onAddTask={handleAddTask}
                />
              )}

              {activeSection === "messages" && (
                <MessagesSection
                  activeStaff={activeStaff}
                  clients={clients}
                  staff={staff}
                  messages={messages}
                  activeClientId={selectedClientId}
                  onSelectClientThread={setSelectedClientId}
                  onSendMessage={handleOfficeSendMessage}
                />
              )}

              {activeSection === "payments" && (
                <PaymentsSection
                  role={role}
                  activeStaff={activeStaff}
                  payments={payments}
                  clients={clients}
                  onTogglePaymentStatus={handleTogglePayment}
                  onIssueInvoice={handleIssueInvoice}
                />
              )}

              {activeSection === "settings" && (
                <SettingsSection
                  role={role}
                  settings={settings}
                  staff={staff}
                  onSaveSettings={setSettings}
                  onNavigate={setActiveSection}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
