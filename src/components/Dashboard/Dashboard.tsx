"use client";

import React, { useState } from "react";
import { useVault } from "@/hooks/useVault";
import { SecretList } from "../SecretList/SecretList";
import { SecretForm } from "../SecretForm/SecretForm";

export function Dashboard() {
  const { state, lockVault, deleteSecret, dispatch } = useVault();
  const { secrets, selectedSecret, searchQuery } = state;

  const [showPassword, setShowPassword] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [copiedUsername, setCopiedUsername] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleCopy = async (text: string, type: "username" | "password") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "username") {
        setCopiedUsername(true);
        setTimeout(() => setCopiedUsername(false), 5000); // Clear state after 5 seconds
      } else {
        setCopiedPassword(true);
        setTimeout(() => setCopiedPassword(false), 5000); // Clear state after 5 seconds
      }
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  const handleDelete = async (id: string) => {
    const success = await deleteSecret(id);
    if (success) {
      setConfirmDelete(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-bg-primary overflow-hidden">
      {/* Header */}
      <header className="h-16 shrink-0 border-b border-border-light bg-bg-secondary px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center text-accent-cyan">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-text-primary flex items-center gap-2">
              Secure Vault
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent-green/15 text-accent-green border border-accent-green/20">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse-soft" />
                Unlocked
              </span>
            </h1>
          </div>
        </div>

        <button
          onClick={lockVault}
          className="flex items-center gap-2 px-3 py-1.5 bg-bg-tertiary hover:bg-bg-tertiary/80 border border-border-light rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary focus:outline-none cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Lock Vault
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Left Side: Sidebar */}
        <aside className="w-full md:w-80 shrink-0 border-r border-border-light bg-bg-secondary flex flex-col min-h-0">
          {/* Controls: Search and Add */}
          <div className="p-4 border-b border-border-light space-y-3 shrink-0">
            <button
              onClick={() => dispatch({ type: "SET_FORM_OPEN", payload: true })}
              className="w-full flex items-center justify-center gap-2 bg-accent-blue hover:bg-accent-blue/90 text-white font-semibold rounded-lg px-4 py-2.5 shadow-md focus:outline-none text-xs cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Add New Secret
            </button>

            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search decrypted secrets..."
                value={searchQuery}
                onChange={(e) => dispatch({ type: "SET_SEARCH_QUERY", payload: e.target.value })}
                className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30"
              />
              <svg
                className="absolute left-3 top-2.5 w-4 h-4 text-text-muted"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* List scroll view */}
          <div className="flex-1 overflow-y-auto">
            <SecretList />
          </div>
        </aside>

        {/* Right Side: Details Panel */}
        <main className={`flex-1 flex flex-col min-h-0 bg-bg-primary absolute inset-0 md:relative z-20 md:z-auto transition-transform duration-200 ${
          selectedSecret ? "translate-x-0" : "translate-x-full md:translate-x-0"
        }`}>
          {selectedSecret ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Details Header (with back button for mobile) */}
              <div className="px-6 py-4 border-b border-border-light flex items-center justify-between bg-bg-secondary/40 shrink-0">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => dispatch({ type: "SELECT_SECRET", payload: null })}
                    className="md:hidden p-1.5 rounded bg-bg-tertiary border border-border-light text-text-secondary hover:text-text-primary focus:outline-none cursor-pointer"
                    aria-label="Back to list"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <div>
                    <h2 className="text-base font-bold text-text-primary">{selectedSecret.name}</h2>
                    <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">Secret Details</p>
                  </div>
                </div>

                <div className="relative">
                  {confirmDelete ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-3 duration-150">
                      <button
                        onClick={() => setConfirmDelete(false)}
                        className="px-2 py-1 border border-border-light rounded text-xs text-text-secondary hover:text-text-primary focus:outline-none cursor-pointer font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDelete(selectedSecret.id)}
                        className="px-2.5 py-1 bg-accent-red hover:bg-accent-red/90 text-white rounded text-xs focus:outline-none cursor-pointer font-medium"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(true)}
                      className="p-1.5 text-text-muted hover:text-accent-red hover:bg-accent-red/10 rounded border border-transparent hover:border-accent-red/20 focus:outline-none cursor-pointer"
                      title="Delete Secret"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Details Form Grid */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Username Row */}
                <div className="glass-card rounded-lg p-4 space-y-2 relative group">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-text-muted select-none">
                    Username / Email
                  </span>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-text-primary font-mono select-all break-all">
                      {selectedSecret.username}
                    </span>
                    <button
                      onClick={() => handleCopy(selectedSecret.username, "username")}
                      className="p-1.5 rounded hover:bg-bg-tertiary text-text-secondary hover:text-text-primary focus:outline-none cursor-pointer"
                      title="Copy Username"
                    >
                      {copiedUsername ? (
                        <span className="text-xs text-accent-green font-semibold">Copied!</span>
                      ) : (
                        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Password Row */}
                <div className="glass-card rounded-lg p-4 space-y-2 relative group">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-text-muted select-none">
                    Password
                  </span>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-mono tracking-wider font-semibold break-all text-text-primary">
                      {showPassword ? selectedSecret.password : "••••••••••••••••"}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Hide/Show Toggle */}
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="p-1.5 rounded hover:bg-bg-tertiary text-text-secondary hover:text-text-primary focus:outline-none cursor-pointer"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>

                      {/* Copy Password */}
                      <button
                        onClick={() => handleCopy(selectedSecret.password, "password")}
                        className="p-1.5 rounded hover:bg-bg-tertiary text-text-secondary hover:text-text-primary focus:outline-none cursor-pointer"
                        title="Copy Password"
                      >
                        {copiedPassword ? (
                          <span className="text-xs text-accent-green font-semibold">Copied!</span>
                        ) : (
                          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Notes Row */}
                <div className="glass-card rounded-lg p-4 space-y-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-text-muted select-none">
                    Notes
                  </span>
                  <div className="text-sm text-text-secondary whitespace-pre-wrap font-sans leading-relaxed">
                    {selectedSecret.notes ? selectedSecret.notes : (
                      <span className="text-text-muted italic select-none">No notes added.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Empty State (no selection)
            <div className="hidden md:flex flex-col items-center justify-center h-full p-6 text-center select-none">
              <div className="w-20 h-20 rounded-2xl bg-bg-secondary border border-border-light flex items-center justify-center text-text-muted mb-4 shadow-inner">
                <svg className="w-10 h-10 text-accent-blue animate-pulse-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-text-primary">No Item Selected</h3>
              <p className="text-xs text-text-secondary max-w-xs mt-1.5 leading-relaxed">
                Select an item from the vault list on the left to view its decrypted details, password, and notes.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Secret Form Modal */}
      <SecretForm />
    </div>
  );
}
export default Dashboard;
