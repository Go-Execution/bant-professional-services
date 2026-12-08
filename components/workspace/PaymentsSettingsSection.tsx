import { useState } from "react";
import { Check, Plus, Save, X } from "lucide-react";
import { STAFF_PERMISSION_META } from "@/lib/platform-data";
import {
  ClientRecord,
  FirmSettings,
  InvoicePayment,
  OfficeSection,
  StaffMember,
  UserRole,
} from "@/lib/platform-types";

interface PaymentsSectionProps {
  role: UserRole;
  activeStaff: StaffMember;
  payments: InvoicePayment[];
  clients: ClientRecord[];
  onTogglePaymentStatus: (paymentId: string) => void;
  onIssueInvoice: (invoice: InvoicePayment) => void;
}

export function PaymentsSection({
  role,
  activeStaff,
  payments,
  clients,
  onTogglePaymentStatus,
  onIssueInvoice,
}: PaymentsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    clientId: clients[0]?.id || "",
    taxYear: "2025",
    serviceDescription: "Individual US Form 1040 Flat-Fee Preparation",
    amount: 225,
    dueDate: "2026-12-20",
  });

  const canManagePayments =
    role === "admin" || activeStaff.permissions.includes("manage_payments");

  const totalInvoiced = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalComplete = payments
    .filter((p) => p.status === "Complete")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientId || !form.amount) return;
    const nextNum = 41 + payments.length;
    onIssueInvoice({
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-0${nextNum}`,
      clientId: form.clientId,
      taxYear: form.taxYear,
      serviceDescription: form.serviceDescription,
      amount: Number(form.amount),
      issuedDate: new Date().toISOString().split("T")[0],
      dueDate: form.dueDate,
      status: "Pending",
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Invoices &amp; Payments
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Record flat-rate service fees, issue invoices, and track pending or
            completed client payments
          </p>
        </div>

        {canManagePayments && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Issue Invoice</span>
          </button>
        )}
      </div>

      {/* Unified 3-Column Financial Strip */}
      <section className="bg-white border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4 sm:p-5">
          <p className="text-[12px] font-medium text-slate-500">
            Total Service Fees Billed
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-slate-900 crm-mono leading-none">
            ${totalInvoiced.toLocaleString()}
          </p>
          <p className="mt-1.5 text-[11.5px] text-slate-400">
            Upfront flat-rate tax billing
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-[12px] font-medium text-slate-500">
            Payments Complete
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-emerald-700 crm-mono leading-none">
            ${totalComplete.toLocaleString()}
          </p>
          <p className="mt-1.5 text-[11.5px] text-slate-400 crm-num">
            {payments.filter((p) => p.status === "Complete").length} paid
            invoice(s)
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-[12px] font-medium text-slate-500">
            Payments Pending
          </p>
          <p className="mt-1.5 text-[24px] font-semibold text-amber-700 crm-mono leading-none">
            ${totalPending.toLocaleString()}
          </p>
          <p className="mt-1.5 text-[11.5px] text-slate-400 crm-num">
            {payments.filter((p) => p.status === "Pending").length} awaiting
            collection
          </p>
        </div>
      </section>

      {/* Invoices Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/60">
          <h3 className="text-[13.5px] font-semibold text-slate-900">
            Client Invoice Ledger
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-3">Invoice #</th>
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3">Service Description</th>
                <th className="py-2.5 px-3">Issued</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                {canManagePayments && (
                  <th className="py-2.5 pl-3 pr-4 text-right">Action</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13px]">
              {payments.map((inv) => {
                const client = clients.find((c) => c.id === inv.clientId);
                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3 pl-4 pr-3 align-middle crm-mono text-[12px] font-medium text-slate-800 whitespace-nowrap">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-3 align-middle font-medium text-slate-900 whitespace-nowrap">
                      {client?.fullName || "Client"}
                    </td>
                    <td className="py-3 px-3 align-middle text-[12.5px] text-slate-600">
                      {inv.serviceDescription}
                    </td>
                    <td className="py-3 px-3 align-middle crm-mono text-[12px] text-slate-500 whitespace-nowrap">
                      {inv.issuedDate}
                    </td>
                    <td className="py-3 px-3 align-middle crm-mono text-[12px] text-slate-600 whitespace-nowrap">
                      {inv.dueDate}
                    </td>
                    <td className="py-3 px-3 align-middle text-right crm-mono font-semibold text-slate-900 whitespace-nowrap">
                      ${inv.amount.toLocaleString()}.00
                    </td>
                    <td className="py-3 px-3 align-middle">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11.5px] font-medium border ${
                          inv.status === "Complete"
                            ? "bg-emerald-50/80 text-emerald-800 border-emerald-200"
                            : "bg-amber-50/80 text-amber-800 border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            inv.status === "Complete"
                              ? "bg-emerald-600"
                              : "bg-amber-500"
                          }`}
                        />
                        {inv.status}
                      </span>
                    </td>
                    {canManagePayments && (
                      <td className="py-3 pl-3 pr-4 align-middle text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onTogglePaymentStatus(inv.id)}
                          className="crm-btn-secondary px-2.5 py-1 rounded text-[12px]"
                        >
                          {inv.status === "Pending"
                            ? "Mark Complete"
                            : "Set Pending"}
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Centered Issue Invoice Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Issue Flat-Fee Invoice
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Client *
                </label>
                <select
                  value={form.clientId}
                  onChange={(e) =>
                    setForm({ ...form, clientId: e.target.value })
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
                  Service Description *
                </label>
                <input
                  required
                  type="text"
                  value={form.serviceDescription}
                  onChange={(e) =>
                    setForm({ ...form, serviceDescription: e.target.value })
                  }
                  className="crm-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Flat Fee ($) *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: Number(e.target.value) || 0 })
                    }
                    className="crm-input crm-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="crm-input crm-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface SettingsSectionProps {
  role: UserRole;
  settings: FirmSettings;
  staff: StaffMember[];
  onSaveSettings: (updated: FirmSettings) => void;
  onNavigate: (section: OfficeSection) => void;
}

export function SettingsSection({
  role,
  settings,
  staff,
  onSaveSettings,
  onNavigate,
}: SettingsSectionProps) {
  const [draft, setDraft] = useState<FirmSettings>({ ...settings });
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[20px] font-semibold text-slate-900">
          Workspace Settings
        </h2>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Manage BNT Professional Services firm details, staff accounts, and
          role permissions
        </p>
      </div>

      {/* Business Information Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-lg overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-[13.5px] font-semibold text-slate-900">
            Basic Business Information
          </h3>
          {saved && (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
              <Check className="w-3.5 h-3.5" /> Changes saved
            </span>
          )}
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Practice Name
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.businessName}
              onChange={(e) =>
                setDraft({ ...draft, businessName: e.target.value })
              }
              className="crm-input"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Office Address
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.officeAddress}
              onChange={(e) =>
                setDraft({ ...draft, officeAddress: e.target.value })
              }
              className="crm-input"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Office Phone
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="crm-input crm-mono"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Primary Office Email
            </label>
            <input
              disabled={role !== "admin"}
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="crm-input"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Operating Hours
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.operatingHours}
              onChange={(e) =>
                setDraft({ ...draft, operatingHours: e.target.value })
              }
              className="crm-input"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Default Tax Year
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.defaultTaxYear}
              onChange={(e) =>
                setDraft({ ...draft, defaultTaxYear: e.target.value })
              }
              className="crm-input crm-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Client Portal Welcome Note
            </label>
            <textarea
              disabled={role !== "admin"}
              rows={2}
              value={draft.portalWelcomeNote}
              onChange={(e) =>
                setDraft({ ...draft, portalWelcomeNote: e.target.value })
              }
              className="crm-input resize-none"
            />
          </div>
        </div>

        {role === "admin" && (
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/40 flex justify-end">
            <button
              type="submit"
              className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Settings</span>
            </button>
          </div>
        )}
      </form>

      {/* Staff Accounts & Permissions Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-[13.5px] font-semibold text-slate-900">
            Staff Accounts &amp; Access Permissions
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("employees")}
            className="crm-btn-secondary h-8 px-3 rounded-md text-[12px]"
          >
            Manage Staff Accounts
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-5 pr-3">Staff Account</th>
                {STAFF_PERMISSION_META.map((p) => (
                  <th key={p.id} className="py-2.5 px-2.5 text-center">
                    {p.label.split(" ")[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {staff.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pl-5 pr-3">
                    <p className="font-semibold text-slate-900">{s.name}</p>
                    <p className="text-[11.5px] text-slate-500">
                      {s.roleTitle}
                    </p>
                  </td>
                  {STAFF_PERMISSION_META.map((p) => (
                    <td key={p.id} className="py-3 px-2.5 text-center">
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
    </div>
  );
}
