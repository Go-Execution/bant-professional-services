import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FolderOpen,
  MessageSquare,
  Save,
  Send,
  ShieldCheck,
  UploadCloud,
  User,
} from "lucide-react";
import {
  ClientDocument,
  ClientMessage,
  ClientPortalSection,
  ClientRecord,
  DocumentCategory,
  InvoicePayment,
  TaxReturnRecord,
} from "@/lib/platform-types";
import {
  DocumentStatusBadge,
  FiveStepReturnTracker,
  ReturnStatusBadge,
} from "./StatusBadge";

interface ClientPortalViewProps {
  client: ClientRecord;
  taxReturn?: TaxReturnRecord;
  documents: ClientDocument[];
  messages: ClientMessage[];
  invoices: InvoicePayment[];
  welcomeNote: string;
  onUpdateClientInfo: (updated: ClientRecord) => void;
  onClientUploadDocument: (doc: ClientDocument) => void;
  onClientSendMessage: (body: string) => void;
}

export default function ClientPortalView({
  client,
  taxReturn,
  documents,
  messages,
  invoices,
  welcomeNote,
  onUpdateClientInfo,
  onClientUploadDocument,
  onClientSendMessage,
}: ClientPortalViewProps) {
  const [activeTab, setActiveTab] =
    useState<ClientPortalSection>("my-tax-return");
  const [infoDraft, setInfoDraft] = useState<ClientRecord>({ ...client });
  const [infoSaved, setInfoSaved] = useState(false);
  const [uploadCategory, setUploadCategory] =
    useState<DocumentCategory>("W-2");
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");

  useEffect(() => {
    setInfoDraft({ ...client });
  }, [client]);

  // Exact 4 sections from Section 3: Client Portal of Approved Outline
  const tabs: Array<{
    id: ClientPortalSection;
    label: string;
    icon: typeof User;
    badge?: number;
  }> = [
    {
      id: "my-tax-return",
      label: "My Tax Return",
      icon: FileText,
    },
    {
      id: "tax-documents",
      label: "Tax Documents",
      icon: FolderOpen,
      badge: documents.length,
    },
    {
      id: "my-information",
      label: "My Information",
      icon: User,
    },
    {
      id: "messages",
      label: "Messages",
      icon: MessageSquare,
      badge: messages.length,
    },
  ];

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateClientInfo(infoDraft);
    setInfoSaved(true);
    setTimeout(() => setInfoSaved(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newDoc: ClientDocument = {
      id: `doc-${Date.now()}`,
      clientId: client.id,
      name: file.name,
      category: uploadCategory,
      taxYear: taxReturn?.taxYear || "2025",
      uploadedAt: "Just now",
      uploadedBy: "Client",
      size: `${Math.max(0.2, file.size / (1024 * 1024)).toFixed(1)} MB`,
      status: "Received",
    };
    onClientUploadDocument(newDoc);
    setUploadSuccess(file.name);
    setTimeout(() => setUploadSuccess(null), 4000);
    e.target.value = "";
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    onClientSendMessage(messageInput.trim());
    setMessageInput("");
  };

  const requestedDocs = documents.filter(
    (d) => d.status === "Requested" || d.status === "Needs Attention"
  );

  return (
    <div className="space-y-6">
      {/* Client Welcome Card */}
      <div className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-7 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-caramel-light">
            <ShieldCheck className="w-4 h-4" />
            <span>Private Client Portal • {client.reference}</span>
          </div>
          <h2 className="text-2xl font-bold">{client.fullName}</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            {welcomeNote}
          </p>
        </div>
        {taxReturn && (
          <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 shrink-0 text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">
              {taxReturn.taxYear} Return Status
            </p>
            <p className="text-base font-bold text-caramel-light mt-0.5">
              {taxReturn.status}
            </p>
          </div>
        )}
      </div>

      {/* 4 Approved Client Portal Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                active
                  ? "bg-white border-2 border-caramel shadow-sm text-slate-900"
                  : "bg-white border-slate-200 hover:border-slate-400 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-2.5 font-bold text-xs sm:text-sm">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-caramel-dark" : "text-slate-400"
                  }`}
                />
                <span>{tab.label}</span>
              </span>
              {typeof tab.badge === "number" && (
                <span className="px-2 py-0.5 rounded-full bg-[#F8F7F4] border border-slate-200 text-xs font-bold text-slate-800">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: MY TAX RETURN */}
      {activeTab === "my-tax-return" && (
        <div className="space-y-5">
          {taxReturn ? (
            <>
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">
                      {taxReturn.taxYear} US Individual Tax Return
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                      {taxReturn.returnType}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Last updated {taxReturn.lastUpdated}
                    </p>
                  </div>
                  <ReturnStatusBadge status={taxReturn.status} />
                </div>

                {/* 5-Step Progress */}
                <FiveStepReturnTracker currentStage={taxReturn.stage} />

                {/* Action Requested by Office */}
                <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-caramel-dark shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-slate-900">
                      Next Action Requested by BNT Office
                    </p>
                    <p className="text-slate-700">
                      {taxReturn.clientActionRequested}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 text-sm">
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Estimated Outcome
                    </span>
                    <p className="text-base font-bold text-slate-900 mt-1">
                      {taxReturn.estimatedOutcome}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Filing Status
                    </span>
                    <p className="text-base font-bold text-slate-900 mt-1">
                      {taxReturn.filingOutcome}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F8F7F4] border border-slate-200 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Flat-Fee Invoice Status
                    </span>
                    <p className="text-base font-bold text-slate-900 mt-1">
                      {invoices[0]
                        ? `$${invoices[0].amount} • ${invoices[0].status}`
                        : taxReturn.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-sm text-slate-600">
              Your tax return is being set up by our Rusk, TX office.
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: TAX DOCUMENTS */}
      {activeTab === "tax-documents" && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Tax Documents</h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Upload your W-2s, 1099s, and supporting records, and see which
              documents have been received by BNT Professional Services.
            </p>
          </div>

          {requestedDocs.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Requested by Office ({requestedDocs.length})
              </p>
              {requestedDocs.map((rd) => (
                <p key={rd.id} className="text-sm text-slate-800">
                  • <strong>{rd.name}</strong>{" "}
                  {rd.notes ? `(${rd.notes})` : ""}
                </p>
              ))}
            </div>
          )}

          {uploadSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {uploadSuccess} uploaded securely and marked Received.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center bg-[#F8F7F4] rounded-2xl p-5 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                1. Document Type
              </label>
              <select
                value={uploadCategory}
                onChange={(e) =>
                  setUploadCategory(e.target.value as DocumentCategory)
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900"
              >
                <option value="W-2">Form W-2</option>
                <option value="1099">Form 1099</option>
                <option value="Identification">Driver License / ID</option>
                <option value="Deductions & Receipts">
                  Deductions / Receipts
                </option>
                <option value="Prior Year Return">Prior Year Return</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <span className="block text-xs font-bold text-slate-700 mb-1.5">
                2. Upload File (256-Bit Encrypted)
              </span>
              <label className="border-2 border-dashed border-slate-300 hover:border-slate-900 bg-white rounded-xl p-4 flex items-center justify-center gap-3 cursor-pointer transition-colors">
                <UploadCloud className="w-6 h-6 text-caramel-dark shrink-0" />
                <div className="text-left">
                  <span className="text-sm font-bold text-slate-900 block">
                    Click to choose PDF, JPG, or PNG
                  </span>
                  <span className="text-xs text-slate-500">
                    Sent directly to your private BNT client file
                  </span>
                </div>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Documents on File ({documents.length})
            </h4>
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl bg-[#F8F7F4] border border-slate-200 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-caramel-dark shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {doc.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {doc.category} • {doc.uploadedAt}
                    </p>
                  </div>
                </div>
                <DocumentStatusBadge status={doc.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: MY INFORMATION */}
      {activeTab === "my-information" && (
        <form
          onSubmit={handleSaveInfo}
          className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                My Information
              </h3>
              <p className="text-sm text-slate-600">
                Review and update personal details needed for your US tax
                preparation.
              </p>
            </div>
            {infoSaved && (
              <span className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                Information Updated
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Legal Name
              </label>
              <input
                required
                type="text"
                value={infoDraft.fullName}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, fullName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Occupation
              </label>
              <input
                type="text"
                value={infoDraft.occupation}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, occupation: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                required
                type="email"
                value={infoDraft.email}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                required
                type="tel"
                value={infoDraft.phone}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, phone: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Filing Status
              </label>
              <select
                value={infoDraft.filingStatus}
                onChange={(e) =>
                  setInfoDraft({
                    ...infoDraft,
                    filingStatus:
                      e.target.value as ClientRecord["filingStatus"],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                <option value="Single">Single</option>
                <option value="Married Filing Jointly">
                  Married Filing Jointly
                </option>
                <option value="Head of Household">Head of Household</option>
                <option value="Married Filing Separately">
                  Married Filing Separately
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Number of Dependents
              </label>
              <input
                type="number"
                min={0}
                value={infoDraft.dependents}
                onChange={(e) =>
                  setInfoDraft({
                    ...infoDraft,
                    dependents: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Current Mailing Address
              </label>
              <input
                type="text"
                value={infoDraft.address}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, address: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="btn-caramel px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save My Information</span>
            </button>
          </div>
        </form>
      )}

      {/* SECTION 4: MESSAGES */}
      {activeTab === "messages" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[440px]">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">
              Messages with BNT Professional Services
            </h3>
            <p className="text-xs text-slate-500">
              Direct communication with your assigned tax preparer and our Rusk,
              TX office.
            </p>
          </div>

          <div className="p-6 space-y-4 flex-1 bg-[#F8F7F4]/60 overflow-y-auto">
            {messages.map((msg) => {
              const isClient = msg.senderType === "client";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-xl ${
                    isClient ? "ml-auto items-end" : "mr-auto items-start"
                  }`}
                >
                  <span className="text-[11px] text-slate-500 mb-1">
                    <strong>{msg.senderName}</strong> • {msg.timestamp}
                  </span>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isClient
                        ? "bg-[#0F172A] text-white"
                        : "bg-white border border-slate-200 text-slate-800 shadow-sm"
                    }`}
                  >
                    {msg.body}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSendMessage}
            className="p-4 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Send a message or question to BNT Professional Services..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
            />
            <button
              type="submit"
              className="btn-caramel px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
