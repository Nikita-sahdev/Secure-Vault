"use client";

import React from "react";
import { useVault } from "@/hooks/useVault";
import { SecretCard } from "../SecretCard/SecretCard";
import { Secret } from "@/types/vault";

export function SecretList() {
  const { state, dispatch } = useVault();
  const { secrets, searchQuery, selectedSecret } = state;

  // Search logic happens ONLY in-memory on decrypted secrets
  const filteredSecrets = secrets.filter((secret) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    return (
      secret.name.toLowerCase().includes(query) ||
      secret.username.toLowerCase().includes(query) ||
      (secret.notes && secret.notes.toLowerCase().includes(query))
    );
  });

  const handleSelect = (secret: Secret) => {
    dispatch({ type: "SELECT_SECRET", payload: secret });
  };

  // 1. Vault is completely empty
  if (secrets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-bg-tertiary border border-border-light flex items-center justify-center mb-4 text-text-muted">
          <svg className="w-8 h-8 text-accent-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-text-primary">No secrets saved</h3>
        <p className="text-xs text-text-secondary mt-1.5 max-w-xs leading-relaxed">
          Create your first encrypted item to store it securely in this local vault.
        </p>
        <button
          onClick={() => dispatch({ type: "SET_FORM_OPEN", payload: true })}
          className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent-blue hover:bg-accent-blue/90 text-white rounded text-xs font-semibold shadow focus:outline-none cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Secret
        </button>
      </div>
    );
  }

  // 2. Search yielded no results
  if (filteredSecrets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="w-12 h-12 rounded-full bg-bg-tertiary border border-border-light flex items-center justify-center mb-3 text-text-muted">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 className="text-xs font-semibold text-text-primary">No search results</h3>
        <p className="text-xs text-text-secondary mt-1 max-w-xs">
          We couldn&apos;t find any secrets matching &ldquo;{searchQuery}&rdquo;.
        </p>
      </div>
    );
  }

  // 3. Render filtered items
  return (
    <div className="space-y-1.5 px-2 py-2">
      {filteredSecrets.map((secret) => (
        <SecretCard
          key={secret.id}
          secret={secret}
          isActive={selectedSecret?.id === secret.id}
          onClick={() => handleSelect(secret)}
        />
      ))}
    </div>
  );
}
export default SecretList;
