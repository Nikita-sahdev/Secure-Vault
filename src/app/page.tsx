"use client";

import React, { useState, useEffect } from "react";
import { useVault } from "@/hooks/useVault";
import { UnlockVault } from "@/components/UnlockVault/UnlockVault";
import { Dashboard } from "@/components/Dashboard/Dashboard";

export default function Home() {
  const { state } = useVault();
  const { isLocked } = state;
  const [mounted, setMounted] = useState(false);

  // Hydration guard to ensure localStorage and subtle crypto operations run only on client
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="min-h-screen bg-bg-primary flex flex-col items-center justify-center">
        <svg
          className="animate-spin h-8 w-8 text-accent-cyan"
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
      </main>
    );
  }

  return isLocked ? <UnlockVault /> : <Dashboard />;
}
