"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      router.push("/app/overview");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#F7F8FA]">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#0B3A8D]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-[#B1121A]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md px-4 flex flex-col items-center">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-[#0B3A8D] font-heading font-bold text-xl tracking-tight">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="14" fill="#0B3A8D" />
              <path d="M16 8c0 0-6 4-6 9a6 6 0 0012 0c0-5-6-9-6-9z" fill="#B1121A" />
              <path d="M16 12c0 0-3 2.5-3 5a3 3 0 006 0c0-2.5-3-5-3-5z" fill="white" />
            </svg>
            Rakta · Blood‑Link
          </div>
          <p className="mt-2 text-sm text-slate-500">District blood supply intelligence</p>
        </div>

        <form onSubmit={handleLogin} className="w-full bg-white p-8 rounded-2xl shadow-md border border-slate-100 flex flex-col items-center">
          <h2 className="text-xl font-bold font-heading text-slate-900 mb-6">Sign In</h2>
          
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full mb-4 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3A8D]"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full mb-6 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3A8D]"
            required
          />

          <button
            type="submit"
            className="w-full bg-[#0B3A8D] hover:bg-[#09307a] text-white px-4 py-2 rounded-full font-medium transition-colors"
          >
            Continue to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
