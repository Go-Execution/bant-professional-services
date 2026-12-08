"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import {
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_MESSAGES,
  INITIAL_PAYMENTS,
  INITIAL_RETURNS,
  INITIAL_SETTINGS,
} from "@/lib/platform-data";
import {
  ClientDocument,
  ClientMessage,
  ClientRecord,
} from "@/lib/platform-types";
import ClientPortalView from "@/components/workspace/ClientPortalView";

export default function PortalPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [clientRecord, setClientRecord] = useState<ClientRecord>(
    INITIAL_CLIENTS[0]
  );
  const [documents, setDocuments] = useState<ClientDocument[]>(
    INITIAL_DOCUMENTS.filter((d) => d.clientId === INITIAL_CLIENTS[0].id)
  );
  const [messages, setMessages] = useState<ClientMessage[]>(
    INITIAL_MESSAGES.filter((m) => m.clientId === INITIAL_CLIENTS[0].id)
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      setIsAuthenticated(true);
    }
  };

  return (
    <div className="crm-root bg-[#F8FAFC] py-12 sm:py-16 px-4 sm:px-8 border-t border-slate-100">
      <div className="max-w-5xl mx-auto space-y-6">
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto bg-white rounded-lg p-7 border border-slate-200 shadow-sm space-y-6">
            <div className="space-y-1.5 text-center border-b border-slate-200 pb-5">
              <div className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-2">
                <Lock className="w-4 h-4 text-[#1B365D]" />
              </div>
              <h1 className="text-[20px] font-semibold text-slate-900">
                Client Tax Portal
              </h1>
              <p className="text-[12.5px] text-slate-500">
                Sign in to upload tax documents, review your 5-step return
                status, and message our office
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="crm-input"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-700 mb-1">
                  Portal Passcode
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="crm-input pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="crm-btn-primary w-full h-9 rounded-md text-[13px] flex items-center justify-center gap-1.5"
              >
                <span>Sign In to Client Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="pt-3 space-y-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsAuthenticated(true)}
                className="crm-btn-secondary w-full h-8 px-3 rounded-md text-[12px]"
              >
                Open Interactive Client Portal Demo
              </button>

              <Link
                href="/admin"
                className="crm-btn-secondary w-full h-8 px-3 rounded-md text-[12px] flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B365D]" />
                <span>Office &amp; Admin Workspace</span>
              </Link>
            </div>

            <p className="text-[12px] text-center text-slate-500 pt-2 border-t border-slate-100">
              Need portal access?{" "}
              <Link
                href="/booking"
                className="text-[#1B365D] font-medium hover:underline"
              >
                Book a consultation
              </Link>{" "}
              or email{" "}
              <a
                href="mailto:info@bntprofessional.com"
                className="text-[#1B365D] font-medium hover:underline"
              >
                info@bntprofessional.com
              </a>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/admin"
                className="crm-btn-secondary h-8 px-3 rounded-md text-[12px] inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B365D]" />
                <span>Switch to Admin / Staff Workspace</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsAuthenticated(false)}
                className="crm-btn-secondary h-8 px-3 rounded-md text-[12px] inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            <ClientPortalView
              client={clientRecord}
              taxReturn={INITIAL_RETURNS.find(
                (r) => r.clientId === clientRecord.id
              )}
              documents={documents}
              messages={messages}
              invoices={INITIAL_PAYMENTS.filter(
                (p) => p.clientId === clientRecord.id
              )}
              welcomeNote={INITIAL_SETTINGS.portalWelcomeNote}
              onUpdateClientInfo={setClientRecord}
              onClientUploadDocument={(doc) =>
                setDocuments((prev) => [doc, ...prev])
              }
              onClientSendMessage={(body) =>
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `msg-${Date.now()}`,
                    clientId: clientRecord.id,
                    senderType: "client",
                    senderName: clientRecord.fullName,
                    senderRole: "Client",
                    body,
                    timestamp: "Just now",
                  },
                ])
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
