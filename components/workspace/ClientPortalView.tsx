import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  FileText,
  Save,
  Send,
  UploadCloud,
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

  const tabs: Array<{
    id: ClientPortalSection;
    label: string;
    count?: number;
  }> = [
    { id: "my-tax-return", label: "My Tax Return" },
    {
      id: "tax-documents",
      label: "Tax Documents",
      count: documents.length,
    },
    { id: "my-information", label: "My Information" },
    { id: "messages", label: "Messages", count: messages.length },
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
    <div className="space-y-5">
      {/* Clean White Client Portal Header */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-md bg-[#1B365D] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
              {client.initials}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] font-semibold text-slate-900">
                  {client.fullName}
                </h2>
                <span className="crm-mono text-[11.5px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {client.reference}
                </span>
              </div>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                {welcomeNote}
              </p>
            </div>
          </div>

          {taxReturn && (
            <div className="shrink-0">
              <ReturnStatusBadge status={taxReturn.status} />
            </div>
          )}
        </div>

        {/* Clean 4-Tab Horizontal Navigation */}
        <div className="px-5 border-t border-slate-200 bg-slate-50/50 flex items-center gap-6 overflow-x-auto text-[13px]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? "border-[#1B365D] text-[#1B365D] font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 font-medium"
                }`}
              >
                {tab.label}
                {typeof tab.count === "number" && (
                  <span className="crm-mono text-[11px] text-slate-400 ml-1.5">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MY TAX RETURN */}
      {activeTab === "my-tax-return" && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          {taxReturn ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div>
                  <span className="crm-mono text-[11px] uppercase text-slate-400">
                    Tax Year {taxReturn.taxYear}
                  </span>
                  <h3 className="text-[16px] font-semibold text-slate-900">
                    {taxReturn.returnType}
                  </h3>
                </div>
                <span className="text-[12px] text-slate-500 crm-num">
                  Updated {taxReturn.lastUpdated}
                </span>
              </div>

              <FiveStepReturnTracker currentStage={taxReturn.stage} />

              <div className="rounded-md bg-amber-50/70 border border-amber-200 p-3.5 flex items-start gap-2.5 text-[13px]">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Action Requested by BNT Office
                  </p>
                  <p className="text-slate-700 mt-0.5">
                    {taxReturn.clientActionRequested}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg">
                <div className="p-3.5">
                  <span className="text-[11.5px] font-medium text-slate-500">
                    Estimated Outcome
                  </span>
                  <p className="mt-1 text-[14px] font-semibold text-slate-900">
                    {taxReturn.estimatedOutcome}
                  </p>
                </div>
                <div className="p-3.5">
                  <span className="text-[11.5px] font-medium text-slate-500">
                    Filing Progress
                  </span>
                  <p className="mt-1 text-[14px] font-semibold text-slate-900">
                    {taxReturn.filingOutcome}
                  </p>
                </div>
                <div className="p-3.5">
                  <span className="text-[11.5px] font-medium text-slate-500">
                    Service Fee Status
                  </span>
                  <p className="mt-1 text-[14px] font-semibold text-slate-900 crm-mono">
                    {invoices[0]
                      ? `$${invoices[0].amount}.00 • ${invoices[0].status}`
                      : taxReturn.paymentStatus}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-[13px] text-slate-500 py-6 text-center">
              Your tax return is being prepared by our office.
            </p>
          )}
        </div>
      )}

      {/* TAB 2: TAX DOCUMENTS */}
      {activeTab === "tax-documents" && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-slate-200 space-y-4">
            <div>
              <h3 className="text-[15px] font-semibold text-slate-900">
                Upload Tax Forms &amp; Supporting Records
              </h3>
              <p className="text-[12.5px] text-slate-500">
                Upload W-2s, 1099s, identification, and deduction receipts
              </p>
            </div>

            {requestedDocs.length > 0 && (
              <div className="rounded-md bg-amber-50/80 border border-amber-200 p-3 text-[12.5px] text-slate-800 space-y-1">
                <p className="font-semibold text-amber-900">
                  Outstanding Items Requested ({requestedDocs.length}):
                </p>
                {requestedDocs.map((rd) => (
                  <p key={rd.id}>
                    • <strong>{rd.name}</strong>{" "}
                    {rd.notes ? `- ${rd.notes}` : ""}
                  </p>
                ))}
              </div>
            )}

            {uploadSuccess && (
              <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-[12.5px] font-medium text-emerald-800 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{uploadSuccess} uploaded and marked Received.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Document Category
                </label>
                <select
                  value={uploadCategory}
                  onChange={(e) =>
                    setUploadCategory(e.target.value as DocumentCategory)
                  }
                  className="crm-input"
                >
                  <option value="W-2">Form W-2</option>
                  <option value="1099">Form 1099</option>
                  <option value="Identification">Driver License / ID</option>
                  <option value="Deductions & Receipts">
                    Deductions &amp; Receipts
                  </option>
                  <option value="Prior Year Return">Prior Year Return</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="border border-dashed border-slate-300 hover:border-[#1B365D] bg-slate-50/60 rounded-md px-4 py-2.5 flex items-center justify-center gap-2.5 cursor-pointer transition-colors">
                  <UploadCloud className="w-4 h-4 text-[#1B365D] shrink-0" />
                  <span className="text-[12.5px] font-medium text-slate-800">
                    Choose PDF, JPG, or PNG file to upload
                  </span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
                  <th className="py-2.5 pl-5 pr-3">File Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {documents.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-3 pl-5 pr-3 font-medium text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{doc.name}</span>
                    </td>
                    <td className="py-3 px-3 text-[12.5px] text-slate-600">
                      {doc.category}
                    </td>
                    <td className="py-3 px-3 text-[12px] text-slate-500 crm-num">
                      {doc.uploadedAt}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right">
                      <DocumentStatusBadge status={doc.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MY INFORMATION */}
      {activeTab === "my-information" && (
        <form
          onSubmit={handleSaveInfo}
          className="bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-slate-900">
                Personal Tax Information
              </h3>
            </div>
            {infoSaved && (
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                <Check className="w-3.5 h-3.5" /> Saved
              </span>
            )}
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Full Legal Name
              </label>
              <input
                required
                type="text"
                value={infoDraft.fullName}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, fullName: e.target.value })
                }
                className="crm-input"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Occupation
              </label>
              <input
                type="text"
                value={infoDraft.occupation}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, occupation: e.target.value })
                }
                className="crm-input"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                required
                type="email"
                value={infoDraft.email}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, email: e.target.value })
                }
                className="crm-input"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                required
                type="tel"
                value={infoDraft.phone}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, phone: e.target.value })
                }
                className="crm-input crm-mono"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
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
                className="crm-input"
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
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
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
                className="crm-input crm-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Mailing Address
              </label>
              <input
                type="text"
                value={infoDraft.address}
                onChange={(e) =>
                  setInfoDraft({ ...infoDraft, address: e.target.value })
                }
                className="crm-input"
              />
            </div>
          </div>

          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/40 flex justify-end">
            <button
              type="submit"
              className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Information</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: MESSAGES */}
      {activeTab === "messages" && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col min-h-[420px]">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/50">
            <h3 className="text-[14px] font-semibold text-slate-900">
              Office Messages
            </h3>
            <p className="text-[12px] text-slate-500">
              Direct communication with BNT Professional Services
            </p>
          </div>

          <div className="p-5 space-y-3.5 flex-1 bg-slate-50/30 overflow-y-auto">
            {messages.map((msg) => {
              const isClient = msg.senderType === "client";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-lg ${
                    isClient ? "ml-auto items-end" : "mr-auto items-start"
                  }`}
                >
                  <span className="text-[11px] text-slate-400 mb-1">
                    <strong className="text-slate-600">{msg.senderName}</strong>{" "}
                    • <span className="crm-num">{msg.timestamp}</span>
                  </span>
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isClient
                        ? "bg-[#1B365D] text-white"
                        : "bg-white border border-slate-200 text-slate-800"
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
            className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Write a message to BNT Professional Services..."
              className="crm-input flex-1"
            />
            <button
              type="submit"
              className="crm-btn-primary h-8 px-4 rounded-md text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
