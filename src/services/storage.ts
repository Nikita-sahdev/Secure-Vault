import { EncryptedVaultData } from "@/types/vault";

const STORAGE_KEY = "encryptedVault";

// All localStorage keys that this project is permitted to write.
// Anything not in this list is considered stale and will be removed on cleanup.
const ALLOWED_KEYS: ReadonlySet<string> = new Set([STORAGE_KEY]);

/**
 * Checks if an encrypted vault exists in localStorage.
 */
export function hasVault(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

/**
 * Loads the encrypted vault data from localStorage.
 */
export function loadVault(): EncryptedVaultData | null {
  if (typeof window === "undefined") return null;
  const rawData = localStorage.getItem(STORAGE_KEY);
  if (!rawData) return null;

  try {
    return JSON.parse(rawData) as EncryptedVaultData;
  } catch (error) {
    console.error("Failed to parse vault from storage:", error);
    return null;
  }
}

/**
 * Saves the encrypted vault data to localStorage.
 */
export function saveVault(data: EncryptedVaultData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Clears the vault data from localStorage (Factory reset).
 */
export function clearVault(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Removes any project-specific localStorage keys that are not part of the
 * allowed set. This guards against stale entries left by old development
 * versions. Third-party or browser-extension keys are NOT touched because
 * this only removes keys that were previously used by this application.
 *
 * Known stale keys (from earlier development iterations):
 *   - "vault" (old key name)
 *   - "vaultData" (old key name)
 *   - "masterPassword" (must never be persisted)
 *   - "derivedKey" (must never be persisted)
 */
export function cleanupStaleEntries(): void {
  if (typeof window === "undefined") return;

  // Explicitly named stale keys from past development iterations of this project.
  const staleKeys = ["vault", "vaultData", "masterPassword", "derivedKey", "secrets"];

  for (const key of staleKeys) {
    if (!ALLOWED_KEYS.has(key) && localStorage.getItem(key) !== null) {
      localStorage.removeItem(key);
    }
  }
}
