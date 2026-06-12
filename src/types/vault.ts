export interface Secret {
  id: string;
  name: string;
  username: string;
  password: string;
  notes?: string;
}

export interface EncryptedVaultData {
  salt: string;      // Base64 encoded salt
  iv: string;        // Base64 encoded IV
  ciphertext: string; // Base64 encoded encrypted string
}

export interface VaultState {
  isLocked: boolean;
  isInitialized: boolean; // true if a vault exists in localStorage
  secrets: Secret[];      // Decrypted secrets in memory
  searchQuery: string;
  selectedSecret: Secret | null; // Currently selected secret for details pane
  isFormOpen: boolean;    // "Add Secret" modal visibility
  error: string | null;   // Error message for UI
  isLoading: boolean;
}

export type VaultAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_INITIALIZED"; payload: boolean }
  | { type: "UNLOCK_SUCCESS"; payload: { secrets: Secret[] } }
  | { type: "LOCK" }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_SECRETS"; payload: Secret[] }
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "SELECT_SECRET"; payload: Secret | null }
  | { type: "SET_FORM_OPEN"; payload: boolean };
