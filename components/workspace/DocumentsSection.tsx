import { useState } from "react";
import { FileText, Send, Upload, X } from "lucide-react";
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Client Documents
          </h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Organise W-2s, 1099s, identification, and supporting tax records
            received from clients
          </p>
        </div>

        {canReview && (
          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setModalMode("request")}
              className="crm-btn-secondary h-8 px-3 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Request Missing Doc</span>
            </button>
            <button
              type="button"
              onClick={() => setModalMode("upload")}
              className="crm-btn-primary h-8 px-3.5 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters + Documents Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-3.5 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="crm-input"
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
              className="crm-input"
            >
              <option value="all">All Categories</option>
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
              className="crm-input"
            >
              <option value="all">All Review Statuses</option>
              <option value="Received">Received</option>
              <option value="Verified">Verified</option>
              <option value="Needs Attention">Needs Attention</option>
              <option value="Requested">Requested</option>
            </select>
          </div>

          <span className="text-[12px] text-slate-500 crm-num">
            {filteredDocs.length} document{filteredDocs.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                <th className="py-2.5 pl-4 pr-3">File Name</th>
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Size</th>
                <th className="py-2.5 px-3">Status</th>
                {canReview && (
                  <th className="py-2.5 pl-3 pr-4 text-right">Review</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[13px]">
              {filteredDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3 pl-4 pr-3 align-middle">
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-slate-900">{doc.name}</p>
                        {doc.notes && (
                          <p className="text-[11.5px] text-slate-500 mt-0.5">
                            {doc.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 align-middle font-medium text-slate-800">
                    {getClientName(doc.clientId)}
                  </td>
                  <td className="py-3 px-3 align-middle text-[12.5px] text-slate-600">
                    {doc.category}{" "}
                    <span className="crm-mono text-[11px] text-slate-400">
                      ({doc.taxYear})
                    </span>
                  </td>
                  <td className="py-3 px-3 align-middle text-[12px] text-slate-600 crm-num">
                    {doc.uploadedAt}
                  </td>
                  <td className="py-3 px-3 align-middle text-right crm-mono text-[12px] text-slate-500">
                    {doc.size}
                  </td>
                  <td className="py-3 px-3 align-middle">
                    <DocumentStatusBadge status={doc.status} />
                  </td>
                  {canReview && (
                    <td className="py-3 pl-3 pr-4 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {doc.status !== "Verified" && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDocumentStatus(doc.id, "Verified")
                            }
                            className="crm-btn-secondary px-2.5 py-1 rounded text-[12px]"
                          >
                            Verify
                          </button>
                        )}
                        {doc.status !== "Needs Attention" && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateDocumentStatus(doc.id, "Needs Attention")
                            }
                            className="crm-btn-secondary px-2.5 py-1 rounded text-[12px]"
                          >
                            Flag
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
      </section>

      {/* Centered Modal for Upload or Request */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-slate-900">
                {modalMode === "request"
                  ? "Request Missing Document from Client"
                  : "Upload Client Tax Document"}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Client *
                </label>
                <select
                  value={docForm.clientId}
                  onChange={(e) =>
                    setDocForm({ ...docForm, clientId: e.target.value })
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
                  Document Name / Description *
                </label>
                <input
                  required
                  type="text"
                  placeholder={
                    modalMode === "request"
                      ? "2025 Employer Form W-2"
                      : "2025_Form_1040_Review_Summary.pdf"
                  }
                  value={docForm.name}
                  onChange={(e) =>
                    setDocForm({ ...docForm, name: e.target.value })
                  }
                  className="crm-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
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
                    className="crm-input"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    Tax Year
                  </label>
                  <input
                    type="text"
                    value={docForm.taxYear}
                    onChange={(e) =>
                      setDocForm({ ...docForm, taxYear: e.target.value })
                    }
                    className="crm-input crm-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Instructions for client or reviewer..."
                  value={docForm.notes}
                  onChange={(e) =>
                    setDocForm({ ...docForm, notes: e.target.value })
                  }
                  className="crm-input"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="crm-btn-secondary h-8 px-3.5 rounded-md text-[12.5px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px]"
                >
                  {modalMode === "request"
                    ? "Send Request & Add Task"
                    : "Save Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
