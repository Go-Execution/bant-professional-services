import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Plus,
  Save,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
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
      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Total Service Fees Recorded
          </span>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            ${totalInvoiced.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            100% upfront flat-rate pricing (zero refund cut)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Payments Complete
          </span>
          <p className="text-3xl font-bold text-emerald-700 mt-2">
            ${totalComplete.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {payments.filter((p) => p.status === "Complete").length} paid
            invoice(s)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Payments Pending
          </span>
          <p className="text-3xl font-bold text-amber-700 mt-2">
            ${totalPending.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {payments.filter((p) => p.status === "Pending").length} awaiting
            client payment
          </p>
        </div>
      </div>

      {/* Header Action */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Invoices &amp; Service Fee Ledger
          </h3>
          <p className="text-xs text-slate-500">
            Record flat-rate preparation fees, issue client invoices, and track
            payment completion.
          </p>
        </div>

        {canManagePayments && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-caramel px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Issue Flat-Fee Invoice</span>
          </button>
        )}
      </div>

      {modalOpen && (
        <div className="bg-white rounded-2xl p-6 border-2 border-caramel shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-lg font-bold text-slate-900">
              Issue Client Service Fee Invoice
            </h3>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleCreate}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Client *
              </label>
              <select
                value={form.clientId}
                onChange={(e) =>
                  setForm({ ...form, clientId: e.target.value })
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

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Service Description *
              </label>
              <input
                required
                type="text"
                value={form.serviceDescription}
                onChange={(e) =>
                  setForm({ ...form, serviceDescription: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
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
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 font-bold"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-caramel px-5 py-2 rounded-xl text-xs font-bold"
              >
                Create &amp; Send Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left">
            <thead>
              <tr className="bg-[#F8F7F4] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-4 py-3.5">Client</th>
                <th className="px-4 py-3.5">Service Description</th>
                <th className="px-4 py-3.5">Fee Amount</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Status</th>
                {canManagePayments && (
                  <th className="px-5 py-3.5 text-right">Action</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {payments.map((inv) => {
                const client = clients.find((c) => c.id === inv.clientId);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-bold text-slate-900 text-xs sm:text-sm">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-800 text-xs sm:text-sm">
                      {client?.fullName || "Client"}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {inv.serviceDescription}
                    </td>
                    <td className="px-4 py-4 font-bold text-slate-900">
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {inv.dueDate}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                          inv.status === "Complete"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {inv.status === "Complete" ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {inv.status}
                      </span>
                    </td>
                    {canManagePayments && (
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onTogglePaymentStatus(inv.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 hover:border-slate-900 text-xs font-semibold text-slate-800 inline-flex items-center gap-1"
                        >
                          <DollarSign className="w-3.5 h-3.5 text-caramel-dark" />
                          <span>
                            {inv.status === "Pending"
                              ? "Mark Complete"
                              : "Set Pending"}
                          </span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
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
      {/* Staff Accounts & Access Permissions Matrix */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
              Access Permissions
            </span>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-caramel-dark" />
              <span>Staff Accounts &amp; Role Matrix</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("employees")}
            className="btn-caramel px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
          >
            <UserCheck className="w-4 h-4" />
            <span>Open Employee &amp; Permission Editor</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead>
              <tr className="bg-[#F8F7F4] border-y border-slate-200 font-bold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-3">Staff Account</th>
                {STAFF_PERMISSION_META.map((p) => (
                  <th key={p.id} className="px-3 py-3 text-center">
                    {p.label.split(" ")[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{s.name}</p>
                    <p className="text-slate-500">{s.roleTitle}</p>
                  </td>
                  {STAFF_PERMISSION_META.map((p) => (
                    <td key={p.id} className="px-3 py-3 text-center">
                      {s.permissions.includes(p.id) ? (
                        <span className="inline-flex w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center font-bold">
                          ✓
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
      </div>

      {/* Basic Business Information */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
              Firm Profile
            </span>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-caramel-dark" />
              <span>Basic Business Information</span>
            </h3>
          </div>
          {saved && (
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              Settings Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Business Name
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.businessName}
              onChange={(e) =>
                setDraft({ ...draft, businessName: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Office Address
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.officeAddress}
              onChange={(e) =>
                setDraft({ ...draft, officeAddress: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Office Phone
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Official Office Email
            </label>
            <input
              disabled={role !== "admin"}
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Operating Hours
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.operatingHours}
              onChange={(e) =>
                setDraft({ ...draft, operatingHours: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Default Active Tax Year
            </label>
            <input
              disabled={role !== "admin"}
              type="text"
              value={draft.defaultTaxYear}
              onChange={(e) =>
                setDraft({ ...draft, defaultTaxYear: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Client Portal Welcome Message
            </label>
            <textarea
              disabled={role !== "admin"}
              rows={2}
              value={draft.portalWelcomeNote}
              onChange={(e) =>
                setDraft({ ...draft, portalWelcomeNote: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 resize-none"
            />
          </div>
        </div>

        {role === "admin" && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="btn-caramel px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Business Settings</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
