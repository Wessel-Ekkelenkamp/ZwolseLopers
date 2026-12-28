"use client";

import React, { useState } from "react";
import { sendPasswordResetEmail, supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LogIn, Mail, UserPlus } from "lucide-react";

export default function AdminLoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(
        error.code === "email_not_confirmed"
          ? "Bevestig eerst je e-mailadres via de link in je e-mail."
          : "Ongeldige inloggegevens."
      );
      setLoading(false);
      return;
    }

    router.refresh();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    // A database trigger (handle_new_user) creates the profile from this username.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });

    setLoading(false);
    if (error) {
      // The profile trigger fails on a duplicate username; Supabase only reports a database error.
      setError(
        error.message.includes("Database error")
          ? "Account aanmaken is mislukt. Mogelijk is deze gebruikersnaam al in gebruik; probeer een andere."
          : error.message
      );
      return;
    }

    if (data.session) {
      router.refresh();
      return;
    }

    setMessage("Account aangemaakt! Bevestig je e-mailadres via de link in je e-mail, daarna kun je inloggen.");
    setMode("login");
    setPassword("");
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { error } = await sendPasswordResetEmail(email);

    if (error) {
      console.error("Password reset email failed:", error.code, error.message);
      setError(
        error.code === "over_email_send_rate_limit"
          ? "Er zijn te veel e-mails verstuurd. Probeer het later opnieuw."
          : "De e-mail kon niet worden verstuurd. Probeer het later opnieuw."
      );
    } else {
      // Supabase also reports success for unknown addresses, so don't claim the account exists.
      setMessage("Als dit e-mailadres bij ons bekend is, ontvang je een link om je wachtwoord te resetten.");
    }
    setLoading(false);
  }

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

        <h1 className="text-xl font-bold text-gray-800 dark:text-slate-100 text-center mb-1">
          {mode === "login" ? "Admin inloggen" : mode === "register" ? "Account aanmaken" : "Wachtwoord vergeten"}
        </h1>
        <p className="text-sm text-gray-400 dark:text-slate-400 text-center mb-6">Alleen voor beheerders</p>

        {mode === "login" ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">E-mailadres</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="admin@voorbeeld.nl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">Wachtwoord</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 dark:text-red-400 text-center">{error}</p>
            )}
            {message && (
              <p className="text-sm text-green-600 dark:text-green-400 text-center">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2454a3] hover:bg-[#1d4490] text-white font-bold rounded-xl transition disabled:opacity-60"
            >
              <LogIn size={16} />
              {loading ? "Bezig..." : "Inloggen"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setError(null);
                setMessage(null);
              }}
              className="w-full text-center text-xs text-gray-500 dark:text-slate-400 hover:text-[#2454a3] dark:hover:text-blue-300"
            >
              Wachtwoord vergeten?
            </button>
          </form>
        ) : mode === "register" ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="register-username" className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">Gebruikersnaam</label>
              <input
                id="register-username"
                required
                type="text"
                maxLength={16}
                pattern="[a-zA-Z0-9_]{3,16}"
                title="3 tot 16 tekens: letters, cijfers of _"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label htmlFor="register-email" className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">E-mailadres</label>
              <input
                id="register-email"
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label htmlFor="register-password" className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">Wachtwoord</label>
              <input
                id="register-password"
                required
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 dark:text-red-400 text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2454a3] hover:bg-[#1d4490] text-white font-bold rounded-xl transition disabled:opacity-60"
            >
              <UserPlus size={16} />
              {loading ? "Bezig..." : "Account aanmaken"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-semibold text-gray-600 dark:text-slate-300 mb-1">E-mailadres</label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-gray-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="admin@voorbeeld.nl"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 dark:text-red-400 text-center">{error}</p>
            )}
            {message && (
              <p className="text-sm text-green-600 dark:text-green-400 text-center">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2454a3] hover:bg-[#1d4490] text-white font-bold rounded-xl transition disabled:opacity-60"
            >
              <Mail size={16} />
              {loading ? "Bezig..." : "Resetlink versturen"}
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
            setMessage(null);
          }}
          className="w-full text-center text-xs text-gray-500 dark:text-slate-400 hover:text-[#2454a3] dark:hover:text-blue-300 mt-4"
        >
          {mode === "login" ? "Nog geen account? Registreer je hier" : "Terug naar inloggen"}
        </button>
      </div>
    </div>
  );
}
