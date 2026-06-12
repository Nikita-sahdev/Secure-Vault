"use client";

import React, { useState, useEffect, useRef } from "react";
import { useVault } from "@/hooks/useVault";
import { PasswordGenerator } from "../PasswordGenerator/PasswordGenerator";

export function SecretForm() {
  const { state, addSecret, dispatch } = useVault();
  const { isFormOpen, isLoading } = state;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [passwordGenerated, setPasswordGenerated] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFormOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFormOpen]);

  // Trap focus within the modal for accessibility
  useEffect(() => {
    if (isFormOpen && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex="0"]'
      );
      if (focusableElements.length > 0) {
        (focusableElements[0] as HTMLElement).focus();
      }
    }
  }, [isFormOpen]);

  if (!isFormOpen) return null;

  const handleClose = () => {
    setName("");
    setUsername("");
    setPassword("");
    setNotes("");
    setShowPassword(false);
    setShowGenerator(false);
    setLocalError(null);
    setPasswordGenerated(false);
    dispatch({ type: "SET_FORM_OPEN", payload: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Validate inputs
    if (!name.trim()) {
      setLocalError("Secret Name is required.");
      return;
    }
    if (!username.trim()) {
      setLocalError("Username/Email is required.");
      return;
    }
    if (!password.trim()) {
      setLocalError("Password is required.");
      return;
    }

    const success = await addSecret({
      name: name.trim(),
      username: username.trim(),
      password: password.trim(),
      notes: notes.trim() || undefined,
    });

    if (success) {
      handleClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Dialog */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="w-full max-w-lg bg-bg-secondary border border-border-light rounded-xl shadow-2xl z-10 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border-light flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-bold text-text-primary">
            Add New Secret
          </h2>
          <button
            onClick={handleClose}
            className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-tertiary focus:outline-none cursor-pointer"
            aria-label="Close dialog"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 overflow-y-auto space-y-4 flex-1">
          {localError && (
            <div className="p-3 rounded-lg bg-accent-red/10 border border-accent-red/20 text-accent-red text-sm flex gap-2">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{localError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="secret-name" className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1">
                Name / Title <span className="text-accent-red">*</span>
              </label>
              <input
                id="secret-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg px-3.5 py-2 focus:outline-none focus:border-accent-blue text-sm"
                placeholder="e.g. Personal Google Account"
                required
              />
            </div>

            {/* Username */}
            <div>
              <label htmlFor="secret-username" className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1">
                Username / Email <span className="text-accent-red">*</span>
              </label>
              <input
                id="secret-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg px-3.5 py-2 focus:outline-none focus:border-accent-blue text-sm"
                placeholder="e.g. user@gmail.com"
                required
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="secret-password" className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Password <span className="text-accent-red">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowGenerator(!showGenerator)}
                  className="text-xs font-medium text-accent-cyan hover:underline cursor-pointer"
                >
                  {showGenerator ? "Hide Generator" : "Generate Password"}
                </button>
              </div>

              <div className="relative">
                <input
                  id="secret-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    // Clear success hint if user manually edits the field
                    if (passwordGenerated) setPasswordGenerated(false);
                  }}
                  className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg px-3.5 py-2 pr-10 focus:outline-none focus:border-accent-blue text-sm"
                  placeholder="Enter secret password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary focus:outline-none cursor-pointer"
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
              </div>
            </div>

            {/* Password generated success hint */}
            {passwordGenerated && (
              <p className="flex items-center gap-1.5 text-xs text-accent-green mt-1.5 animate-in fade-in duration-200" role="status">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Strong password generated
              </p>
            )}

            {/* Collapsible Password Generator */}
            {showGenerator && (
              <div className="animate-in slide-in-from-top-3 duration-200">
                <PasswordGenerator onUsePassword={(pass) => {
                  setPassword(pass);
                  setShowPassword(true);
                  setPasswordGenerated(true);
                  // Auto-clear the success hint after 4 s
                  setTimeout(() => setPasswordGenerated(false), 4000);
                }} />
              </div>
            )}

            {/* Notes */}
            <div>
              <label htmlFor="secret-notes" className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1">
                Notes (Optional)
              </label>
              <textarea
                id="secret-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full bg-bg-tertiary text-text-primary placeholder-text-muted border border-border-light rounded-lg px-3.5 py-2.5 focus:outline-none focus:border-accent-blue text-sm resize-none"
                placeholder="Add notes, security questions, or secondary links here..."
              />
            </div>

            {/* Actions Footer inside Content to scroll if needed */}
            <div className="pt-4 border-t border-border-light flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="px-4 py-2 border border-border-light hover:bg-bg-tertiary rounded-lg text-text-secondary hover:text-text-primary text-sm font-medium focus:outline-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 rounded-lg text-white text-sm font-medium focus:outline-none cursor-pointer shadow-md"
              >
                {isLoading ? "Saving..." : "Save Secret"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default SecretForm;
