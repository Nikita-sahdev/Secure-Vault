"use client";

import React, { useState } from "react";
import { useVault } from "@/hooks/useVault";

export function UnlockVault() {
  const { state, unlockVault, dispatch } = useVault();
  const { isInitialized, isLoading, error } = state;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    dispatch({ type: "SET_ERROR", payload: null });

    if (!password) {
      setLocalError("Master password is required.");
      return;
    }

    if (!isInitialized) {
      if (password.length < 8) {
        setLocalError("Master password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setLocalError("Passwords do not match.");
        return;
      }
    }

    await unlockVault(password);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-bg-primary px-4 sm:px-6 lg:px-8">
      {/* Decorative cosmic background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[40%] -left-[30%] w-[80%] h-[80%] rounded-full bg-accent-blue/10 blur-[120px]" />
        <div className="absolute -bottom-[40%] -right-[30%] w-[80%] h-[80%] rounded-full bg-accent-cyan/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>

      <div className="w-full max-w-md z-10">
        <div className="glass-panel rounded-2xl p-8 sm:p-10 shadow-2xl border-border-light relative overflow-hidden">
          {/* Top glowing accent line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-blue" />

          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-bg-tertiary border border-border-light shadow-inner mb-4 relative group">
              <div className="absolute inset-0 bg-gradient-to-tr from-accent-blue/20 to-accent-cyan/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <svg
                className="w-8 h-8 text-accent-cyan transition-transform duration-300 group-hover:scale-110"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">
              {isInitialized ? "Decrypt Your Vault" : "Create Master Password"}
            </h1>
            <p className="mt-2 text-sm text-text-secondary max-w-xs mx-auto">
              {isInitialized
                ? "Enter your master password to unlock your encrypted secrets."
                : "This password is used to derive your AES-GCM encryption key. It is never stored."}
            </p>
          </div>

          {/* Error Announcements */}
          {(error || localError) && (
            <div
              className="mb-6 p-4 rounded-lg bg-accent-red/10 border border-accent-red/20 text-accent-red text-sm flex items-start gap-3"
              role="alert"
            >
              <svg
                className="w-5 h-5 shrink-0 mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span>{localError || error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="master-password"
                className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2"
              >
                Master Password
              </label>
              <div className="relative">
                <input
                  id="master-password"
                  name="master-password"
                  type={showPassword ? "text" : "password"}
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg px-4 py-3 pr-10 focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 text-sm"
                  placeholder="••••••••••••••••"
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary focus:outline-none focus:text-text-primary"
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password (only for setup) */}
            {!isInitialized && (
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2"
                >
                  Confirm Master Password
                </label>
                <input
                  id="confirm-password"
                  name="confirm-password"
                  type={showPassword ? "text" : "password"}
                  disabled={isLoading}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg px-4 py-3 focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 text-sm"
                  placeholder="••••••••••••••••"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center bg-accent-blue hover:bg-accent-blue/90 disabled:bg-accent-blue/50 text-white font-medium rounded-lg px-4 py-3 shadow-lg focus:outline-none focus:ring-2 focus:ring-accent-blue/40 text-sm relative group overflow-hidden cursor-pointer"
            >
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-accent-cyan/20 to-transparent transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.28 15"
                    />
                  </svg>
                  <span>{isInitialized ? "Decrypting..." : "Initializing..."}</span>
                </div>
              ) : (
                <span>{isInitialized ? "Unlock Vault" : "Create & Open Vault"}</span>
              )}
            </button>
          </form>

          {/* Security details footnote */}
          <div className="mt-8 pt-6 border-t border-border-light text-center">
            <div className="inline-flex items-center gap-1.5 text-xs text-text-muted">
              <svg className="w-4 h-4 text-accent-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>Zero-knowledge client-side encryption (AES-256-GCM)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default UnlockVault;
