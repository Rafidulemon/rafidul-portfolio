"use client";

/* eslint-disable @next/next/no-img-element */

import { FormEvent, KeyboardEvent, useState } from "react";
import Spinner from "@/app/components/display/Spinner";

const fieldCls =
  "w-full rounded-xl border border-slate-300/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 dark:border-white/[0.12] dark:bg-black/30 dark:text-white dark:hover:border-white/20 dark:focus:border-cyan-400";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        // Only ever redirect to a page inside the admin area.
        const next = new URLSearchParams(window.location.search).get("next") ?? "";
        window.location.href = /^\/admin(\/[\w\-/]*)?$/.test(next) ? next : "/admin";
        return;
      }
      setError(data.error || "Sign-in failed");
      if (res.status === 401) setPassword("");
    } catch {
      setError("Could not reach the server");
    }
    setLoading(false);
  };

  return (
    <main className="grid min-h-screen min-[1024px]:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-[#05070b] min-[1024px]:flex min-[1024px]:flex-col min-[1024px]:justify-between min-[1024px]:p-12">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-cyan-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-teal-500/10 blur-[140px]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </div>
        <a href="/" className="relative flex items-center gap-3 text-sm text-slate-300 hover:text-white">
          <span className="relative h-9 w-9">
            <span className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-cyan-400 to-teal-400" />
            <img src="/icon.png" alt="" className="relative h-full w-full rounded-full border-2 border-[#05070b] object-cover" />
          </span>
          ← Back to the portfolio
        </a>
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Portfolio control room</p>
          <h2 className="mt-3 max-w-md font-poppins text-4xl font-semibold leading-tight text-white">
            Content, leads and search,{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">in one place.</span>
          </h2>
          <ul className="mt-6 space-y-2 text-sm text-slate-400">
            <li>• Reply to hiring leads and interview transcripts</li>
            <li>• Edit projects, posts and what the AI knows about you</li>
            <li>• Tune how you show up on Google and in AI answers</li>
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">Private area · not indexed by search engines</p>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <img src="/icon.png" alt="" className="mb-5 h-11 w-11 rounded-full ring-2 ring-cyan-500/60 min-[1024px]:hidden" />
            <h1 className="font-poppins text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Welcome back. Use your admin username and password.</p>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                Username
              </label>
              <input
                id="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={onKey}
                  onKeyDown={onKey}
                  required
                  className={`${fieldCls} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-pressed={show}
                  aria-controls="password"
                  className="absolute inset-y-1 right-1 rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
              {caps && <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">Caps Lock is on.</p>}
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !username || !password}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-500/30 disabled:opacity-50 disabled:hover:brightness-100"
            >
              {loading ? (
                <>
                  <Spinner size="xs" mono label="Signing in" /> Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-6 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Sessions last 12 hours. After 5 failed attempts, sign-in from your network pauses for 15 minutes.
          </p>
        </div>
      </section>
    </main>
  );
}
