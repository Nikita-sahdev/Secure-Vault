"use client";

import React from "react";
import { Secret } from "@/types/vault";

interface SecretCardProps {
  secret: Secret;
  isActive: boolean;
  onClick: () => void;
}

export function SecretCard({ secret, isActive, onClick }: SecretCardProps) {
  // Get first letter of name for a placeholder avatar
  const initial = secret.name ? secret.name.trim().charAt(0).toUpperCase() : "?";

  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3.5 px-4 py-3 rounded-lg border transition-all duration-150 cursor-pointer ${
        isActive
          ? "bg-accent-blue/10 border-accent-blue/40 text-text-primary shadow-sm"
          : "bg-transparent border-transparent text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
      }`}
    >
      {/* Icon/Avatar */}
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 select-none ${
          isActive
            ? "bg-accent-blue text-white shadow-inner"
            : "bg-bg-tertiary text-accent-cyan border border-border-light"
        }`}
      >
        {initial}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold truncate leading-tight">
          {secret.name}
        </h3>
        <p className="text-xs text-text-muted truncate mt-0.5 font-mono">
          {secret.username}
        </p>
      </div>

      {/* Indicator */}
      {isActive && (
        <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan shrink-0 animate-pulse-soft" />
      )}
    </button>
  );
}
export default SecretCard;
