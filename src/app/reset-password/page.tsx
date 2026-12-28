"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { KeyRound } from "lucide-react";

// Lives outside /admin on purpose: the proxy redirects signed-in non-admins away
// from /admin, which would break the reset link.
export default function ResetPasswordPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [accountEmail, setAccountEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkRecoveryLink() {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");

      if (params.get("type") !== "recovery" || !access_token || !refresh_token) {
        setStatus("invalid");
        return;
      }

      // The PKCE browser client ignores these tokens, so set the session explicitly.
      const { data: { session }, error: linkError } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });
      if (!active) return;

      if (linkError || !session) {
        setStatus("invalid");
        return;
      }

      setAccountEmail(session.user.email ?? "");
      setStatus("ready");
    }

    checkRecoveryLink();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmation) {
      setError("De wachtwoorden komen niet overeen.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(
        error.code === "same_password"
          ? "Kies een ander wachtwoord dan je huidige."
          : error.message
      );
      setLoading(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  const inputClass =
    "w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400";

  return (
    <div className="min-h-screen bg-blue-50 dark:bg-slate-950 flex items-center justify-center px-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-800 w-full max-w-sm p-8">
        <div className="flex justify-center mb-6">
          <Image
            src="/images/zwolselopers.svg"
            alt="Zwolse Lopers"
            width={120}
            height={48}
            className="h-12 w-auto dark:hidden"
          />
          <Image
            src="/images/zwolseloperslight.svg"
            alt="Zwolse Lopers"
            width={120}
            height={48}
            className="hidden h-12 w-auto dark:block"
          />
        </div>

        <h1 className="text-xl font-bold text-gray-800 dark:text-slate-100 text-center mb-6">Nieuw wachtwoord instellen</h1>

        {status === "checking" && (
          <p className="text-sm text-gray-500 dark:text-slate-400 text-center">Link controleren...</p>
        )}

        {status === "invalid" && (
          <div className="space-y-4 text-center">
            <p className="text-sm text-red-500 dark:text-red-400">
              Deze link is ongeldig of verlopen. Vraag een nieuwe aan.
            </p>
            <Link href="/admin" className="text-sm font-semibold text-[#2454a3] dark:text-blue-300 hover:underline">
              Naar inloggen
            </Link>
          </div>
        )}

        {status === "ready" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-gray-500 dark:text-slate-400 text-center">Voor {accountEmail}</p>
            <div>
              <label htmlFor="new-password" className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">Nieuw wachtwoord</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">Herhaal wachtwoord</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmation}
                onChange={e => setConfirmation(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && <p className="text-sm text-red-500 dark:text-red-400 text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2454a3] hover:bg-[#1d4490] text-white font-bold rounded-xl transition disabled:opacity-60"
            >
              <KeyRound size={16} />
              {loading ? "Bezig..." : "Wachtwoord opslaan"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
