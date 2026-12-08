"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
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
import { INITIAL_TASKS } from "@/lib/platform-data";

export default function AdminWorkspacePage() {
  const [signedIn, setSignedIn] = useState(true);
  const [role, setRole] = useState<UserRole>("admin");
  const [activeSection, setActiveSection] =
    useState<OfficeSection>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Core Shared Workspace State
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

  // Active Persona Selection for Role Switcher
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

  // Client Mutations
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

  // Staff / Employee Mutations
  const handleSaveStaff = (member: StaffMember, isNew: boolean) => {
    if (isNew) {
      setStaff((prev) => [...prev, member]);
    } else {
      setStaff((prev) =>
        prev.map((s) => (s.id === member.id ? member : s))
      );
    }
  };

  // Tax Return Mutations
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
      `Advanced return to Step ${stage} (${stageLabel}) • Status: ${nextStatus}.`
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

  // Document Mutations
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

  // Task & Message Mutations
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

  // Payment Mutations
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

  // Sign-In Screen (When Signed Out)
  if (!signedIn) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 space-y-6">
          <div className="text-center space-y-3">
            <Image
              src="/logo.png"
              alt="BNT Professional Services"
              width={1024}
              height={1024}
              className="w-20 h-20 object-contain mx-auto"
            />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-caramel-light text-xs font-bold uppercase tracking-wider">
              <Lock className="w-3 h-3" />
              US Tax Preparation Platform
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              Sign In to BNT Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Select a workspace role below to preview the approved Admin,
              Employee, or Client Portal experience.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setRole("admin");
                setSignedIn(true);
              }}
              className="w-full p-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-left flex items-center justify-between transition-colors"
            >
              <div>
                <p className="text-sm font-bold text-caramel-light">
                  1. Admin Workspace (Principal)
                </p>
                <p className="text-xs text-slate-300">
                  Full control: Employees, Clients, Returns, Payments &amp;
                  Settings
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-caramel-light shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("employee");
                setSignedIn(true);
              }}
              className="w-full p-4 rounded-xl bg-[#F8F7F4] hover:bg-amber-50 border border-slate-200 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  2. Employee / Office Staff View
                </p>
                <p className="text-xs text-slate-600">
                  Assigned clients, tax prep, document review &amp; follow-ups
                </p>
              </div>
              <UserCheck className="w-5 h-5 text-caramel-dark shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("client");
                setSignedIn(true);
              }}
              className="w-full p-4 rounded-xl bg-[#F8F7F4] hover:bg-amber-50 border border-slate-200 text-left flex items-center justify-between transition-colors"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  3. Private Client Portal View
                </p>
                <p className="text-xs text-slate-600">
                  My Information, Tax Documents, My Tax Return &amp; Messages
                </p>
              </div>
              <Users className="w-5 h-5 text-caramel-dark shrink-0" />
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Navigation items aligned strictly to Section 2 of Approved Outline + dedicated Staff & Employees
  const openTasksCount = tasks.filter((t) => !t.completed).length;
  const unreadMsgsCount = messages.filter((m) => m.unreadByOffice).length;
  const outstandingDocsCount = documents.filter(
    (d) => d.status === "Requested" || d.status === "Needs Attention"
  ).length;

  const navItems: Array<{
    id: OfficeSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "clients", label: "Clients", icon: Users, badge: clients.length },
    {
      id: "employees",
      label: "Staff & Employees",
      icon: UserCheck,
      badge: staff.length,
    },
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
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const sectionTitles: Record<
    OfficeSection,
    { title: string; subtitle: string }
  > = {
    dashboard: {
      title: "Office Dashboard",
      subtitle:
        "Summary of active clients, returns in progress, outstanding documents, and tasks requiring attention.",
    },
    clients: {
      title: "Client Records & Management",
      subtitle:
        "Create client records and view contact details, assigned staff, previous returns, and related documents.",
    },
    employees: {
      title: "Staff & Employees",
      subtitle:
        "Manage office staff accounts, employee client assignments, and role-based access permissions.",
    },
    returns: {
      title: "US Tax Returns",
      subtitle:
        "Create and manage a tax return for each client, enter tax information, review details, and track its 5-step status.",
    },
    documents: {
      title: "Client Tax Documents",
      subtitle:
        "View and organise documents received from clients, including W-2s, 1099s, and supporting records.",
    },
    tasks: {
      title: "Follow-Up Tasks",
      subtitle:
        "Track missing information, document requests, and tax return reviews across the office team.",
    },
    messages: {
      title: "Client & Office Messages",
      subtitle:
        "Keep client-related communication together so important requests and responses are easy to find.",
    },
    payments: {
      title: "Invoices & Payments",
      subtitle:
        "Record flat-rate service fees, issue invoices, and track pending or complete client payments.",
    },
    settings: {
      title: "Workspace Settings",
      subtitle:
        "Manage staff accounts, access permissions, and BNT Professional Services business information.",
    },
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1324] text-white">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <Image
              src="/logo.png"
              alt="BNT Professional Services"
              width={256}
              height={256}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-bold tracking-tight text-white truncate">
              BNT Professional
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-widest text-caramel-light">
              Tax Platform CRM
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      {role !== "client" ? (
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Office Workspace
          </p>
          {navItems.map((item) => {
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
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-caramel text-slate-950 font-bold shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-slate-950" : "text-caramel-light"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      active
                        ? "bg-slate-950 text-white"
                        : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      ) : (
        <div className="flex-1 px-4 py-5 space-y-4">
          <div className="rounded-xl bg-white/10 border border-white/10 p-4 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-caramel-light">
              Client Portal Mode
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              Previewing the private 4-section Client Portal as{" "}
              <strong className="text-white">
                {activePreviewClient?.fullName}
              </strong>
              .
            </p>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className="w-full mt-2 py-2 rounded-lg bg-caramel text-slate-950 text-xs font-bold"
            >
              Back to Admin Workspace
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="w-full px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-caramel-light" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={() => setSignedIn(false)}
          className="w-full px-3 py-2 rounded-xl hover:bg-rose-500/15 text-xs font-semibold text-rose-300 flex items-center gap-2 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Switch Account / Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-slate-900">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-64 lg:flex lg:flex-col">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Sticky Top Command & Role Switcher Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-50"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                  {role === "client"
                    ? "Client Portal Preview"
                    : sectionTitles[activeSection].title}
                </h1>
                <p className="hidden md:block text-xs text-slate-500">
                  {role === "client"
                    ? "Private client view with My Information, Tax Documents, My Tax Return, and Messages."
                    : sectionTitles[activeSection].subtitle}
                </p>
              </div>
            </div>

            {/* 3-Role Live Workspace Switcher (Admin / Employee / Client) */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-xl bg-[#F8F7F4] p-1 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setRole("admin")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    role === "admin"
                      ? "bg-[#0F172A] text-caramel-light shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => setRole("employee")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    role === "employee"
                      ? "bg-[#0F172A] text-caramel-light shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Employee
                </button>
                <button
                  type="button"
                  onClick={() => setRole("client")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 ${
                    role === "client"
                      ? "bg-[#0F172A] text-caramel-light shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Client Portal</span>
                </button>
              </div>

              {/* Persona Dropdown when viewing as Employee or Client */}
              {role === "employee" && (
                <select
                  value={activeEmployeeId}
                  onChange={(e) => setActiveEmployeeId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-caramel bg-amber-50/70 text-xs font-bold text-slate-900"
                  aria-label="Select employee account"
                >
                  {staff
                    .filter((s) => s.id !== "staff-admin")
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        Staff: {s.name} ({s.roleTitle})
                      </option>
                    ))}
                </select>
              )}

              {role === "client" && (
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-caramel bg-amber-50/70 text-xs font-bold text-slate-900"
                  aria-label="Select client portal account"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      Client: {c.fullName}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </header>

        {/* Active Workspace Body */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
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
