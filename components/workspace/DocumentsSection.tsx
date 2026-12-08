import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FilePlus2,
  FileText,
  Send,
  Upload,
  X,
} from "lucide-react";
import {
  ClientDocument,
  ClientRecord,
  DocumentCategory,
  DocumentStatus,
  StaffMember,
  UserRole,
} from "@/lib/platform-types";
import { DocumentStatusBadge } from "./StatusBadge";

interface DocumentsSectionProps {
  role: UserRole;
  activeStaff: StaffMember;
  documents: ClientDocument[];
  clients: ClientRecord[];
  onUpdateDocumentStatus: (docId: string, status: DocumentStatus) => void;
  onAddDocument: (doc: ClientDocument, createFollowUpTask: boolean) => void;
}

const CATEGORIES: DocumentCategory[] = [
  "W-2",
  "1099",
  "Identification",
  "Deductions & Receipts",
  "Return Draft / Approval",
  "Prior Year Return",
];

export default function DocumentsSection({
  role,
  activeStaff,
  documents,
  clients,
  onUpdateDocumentStatus,
  onAddDocument,
}: DocumentsSectionProps) {
  const [clientFilter, setClientFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState<
    DocumentCategory | "all"
  >("all");
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | "all">(
    "all"
  );
  const [modalMode, setModalMode] = useState<"upload" | "request" | null>(null);
  const [docForm, setDocForm] = useState({
    clientId: clients[0]?.id || "",
    name: "",
    category: "W-2" as DocumentCategory,
    taxYear: "2025",
    notes: "",
  });

  const canReview =
    role === "admin" || activeStaff.permissions.includes("review_documents");

  const getClientName = (clientId: string) =>
    clients.find((c) => c.id === clientId)?.fullName || "Client";

  const filteredDocs = documents.filter((d) => {
    if (clientFilter !== "all" && d.clientId !== clientFilter) return false;
    if (categoryFilter !== "all" && d.category !== categoryFilter) return false;
    if (statusFilter !== "all" && d.status !== statusFilter) return false;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.clientId || !docForm.name.trim()) return;

    const isRequest = modalMode === "request";
    const created: ClientDocument = {
      id: `doc-${Date.now()}`,
      clientId: docForm.clientId,
      name: docForm.name.trim(),
      category: docForm.category,
      taxYear: docForm.taxYear,
      uploadedAt: isRequest ? "Requested Today" : "Uploaded Today",
      uploadedBy: "Office",
      size: isRequest ? "-" : "1.2 MB",
      status: isRequest ? "Requested" : "Verified",
      notes: docForm.notes.trim() || undefined,
    };

    onAddDocument(created, isRequest);
    setDocForm({ ...docForm, name: "", notes: "" });
    setModalMode(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Filters & Actions */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white"
          >
            <option value="all">All Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as DocumentCategory | "all")
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white"
          >
            <option value="all">All Document Types</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as DocumentStatus | "all")
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white"
          >
            <option value="all">All Review Statuses</option>
            <option value="Received">Received</option>
            <option value="Verified">Verified</option>
            <option value="Needs Attention">Needs Attention</option>
            <option value="Requested">Requested / Missing</option>
          </select>
        </div>

        {canReview && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setModalMode("request")}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:border-slate-900 text-xs sm:text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4 text-caramel-dark" />
              <span>Request Missing Doc</span>
            </button>
            <button
              type="button"
              onClick={() => setModalMode("upload")}
              className="btn-caramel px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document</span>
            </button>
          </div>
        )}
      </div>

      {/* Upload or Request Modal Card */}
      {modalMode && (
        <div className="bg-white rounded-2xl p-6 border-2 border-caramel shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <FilePlus2 className="w-5 h-5 text-caramel-dark" />
              <h3 className="text-lg font-bold text-slate-900">
                {modalMode === "request"
                  ? "Request Missing Document from Client"
                  : "Upload / Log Client Tax Document"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Client *
              </label>
              <select
                value={docForm.clientId}
                onChange={(e) =>
                  setDocForm({ ...docForm, clientId: e.target.value })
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
                Document Name / Description *
              </label>
              <input
                required
                type="text"
                placeholder={
                  modalMode === "request"
                    ? "e.g. 2025 Employer W-2 Statement"
                    : "e.g. 2025_Form_1040_Review_Draft.pdf"
                }
                value={docForm.name}
                onChange={(e) =>
                  setDocForm({ ...docForm, name: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={docForm.category}
                onChange={(e) =>
                  setDocForm({
                    ...docForm,
                    category: e.target.value as DocumentCategory,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Notes for Client / Team
              </label>
              <input
                type="text"
                placeholder="Optional note..."
                value={docForm.notes}
                onChange={(e) =>
                  setDocForm({ ...docForm, notes: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-caramel px-5 py-2 rounded-xl text-xs font-bold"
              >
                {modalMode === "request"
                  ? "Send Request & Create Follow-Up Task"
                  : "Save Document Record"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Organised Document Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="bg-[#F8F7F4] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="px-5 py-3.5">Document</th>
                <th className="px-4 py-3.5">Client</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Received / Date</th>
                <th className="px-4 py-3.5">Status</th>
                {canReview && (
                  <th className="px-5 py-3.5 text-right">Review Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <FileText className="w-4 h-4 text-caramel-dark shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900 text-xs sm:text-sm">
                          {doc.name}
                        </p>
                        {doc.notes && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            {doc.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-semibold text-slate-800 text-xs sm:text-sm">
                    {getClientName(doc.clientId)}
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {doc.category} ({doc.taxYear})
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {doc.uploadedAt} • {doc.size}
                  </td>
                  <td className="px-4 py-4">
                    <DocumentStatusBadge status={doc.status} />
                  </td>
                  {canReview && (
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {doc.status !== "Verified" && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDocumentStatus(doc.id, "Verified")
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Verify</span>
                          </button>
                        )}
                        {doc.status !== "Needs Attention" && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDocumentStatus(doc.id, "Needs Attention")
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Flag</span>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
