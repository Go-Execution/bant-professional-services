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
    <div className="bg-[#F8F7F4] py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {!isAuthenticated ? (
          <>
            {/* Header */}
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto shadow-sm">
                <Lock className="w-6 h-6 text-slate-900" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">
                Client Portal
              </h1>
              <p className="text-base sm:text-lg text-slate-700 max-w-lg mx-auto">
                Provide your tax information, upload W-2s and documents, follow
                the 5-step progress of your return, and message our office.
              </p>
            </div>

            <div className="max-w-md mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 text-center">
                Client Sign In
              </h2>

              <form
                onSubmit={handleLogin}
                className="space-y-4 text-sm sm:text-base"
              >
                <div>
                  <label className="block text-slate-800 font-semibold mb-1.5">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 font-semibold mb-1.5">
                    Portal Passcode
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-800"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full btn-caramel py-3.5 rounded-xl text-base font-bold flex items-center justify-center gap-2"
                >
                  <span>Sign In to Client Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-2 space-y-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAuthenticated(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F8F7F4] hover:bg-amber-50 border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
                >
                  Preview Interactive Client Portal Demo
                </button>

                <Link
                  href="/admin"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-caramel-light" />
                  <span>Open Office &amp; Admin Workspace</span>
                </Link>
              </div>

              <p className="text-xs sm:text-sm text-center text-slate-600 pt-2 border-t border-slate-100">
                Need portal access?{" "}
                <Link
                  href="/booking"
                  className="text-slate-900 font-bold underline"
                >
                  Book a consultation
                </Link>{" "}
                or email{" "}
                <a
                  href="mailto:info@bntprofessional.com"
                  className="text-slate-900 font-bold underline"
                >
                  info@bntprofessional.com
                </a>
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/admin"
                className="text-xs font-bold text-slate-700 hover:text-slate-950 inline-flex items-center gap-1.5 bg-white px-3.5 py-2 rounded-xl border border-slate-200"
              >
                <ShieldCheck className="w-4 h-4 text-caramel-dark" />
                <span>Switch to Admin / Staff Workspace</span>
              </Link>

              <button
                type="button"
                onClick={() => setIsAuthenticated(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5"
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
