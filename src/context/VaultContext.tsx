"use client";

import React, { createContext, useReducer, useEffect, useRef, useState } from "react";
import { Secret, VaultState, VaultAction, EncryptedVaultData } from "@/types/vault";
import * as cryptoService from "@/services/crypto";
import * as storageService from "@/services/storage";

// Initial state
const initialState: VaultState = {
  isLocked: true,
  isInitialized: false,
  secrets: [],
  searchQuery: "",
  selectedSecret: null,
  isFormOpen: false,
  error: null,
  isLoading: false,
};

// Reducer function
function vaultReducer(state: VaultState, action: VaultAction): VaultState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_INITIALIZED":
      return { ...state, isInitialized: action.payload };
    case "UNLOCK_SUCCESS":
      return {
        ...state,
        isLocked: false,
        secrets: action.payload.secrets,
        error: null,
        isLoading: false,
      };
    case "LOCK":
      return {
        ...state,
        isLocked: true,
        secrets: [],
        selectedSecret: null,
        isFormOpen: false,
        error: null,
      };
    case "SET_ERROR":
      return { ...state, error: action.payload, isLoading: false };
    case "SET_SECRETS":
      return { ...state, secrets: action.payload };
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload };
    case "SELECT_SECRET":
      return { ...state, selectedSecret: action.payload };
    case "SET_FORM_OPEN":
      return { ...state, isFormOpen: action.payload };
    default:
      return state;
  }
}

// Define Context ContextType
interface VaultContextType {
  state: VaultState;
  dispatch: React.Dispatch<VaultAction>;
  unlockVault: (masterPassword: string) => Promise<boolean>;
  lockVault: () => void;
  addSecret: (secret: Omit<Secret, "id">) => Promise<boolean>;
  deleteSecret: (id: string) => Promise<boolean>;
}

export const VaultContext = createContext<VaultContextType | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(vaultReducer, initialState);
  
  // Store derived CryptoKey purely in memory (ref is not reactive, but persists across re-renders securely)
  const derivedKeyRef = useRef<CryptoKey | null>(null);

  // Check initialization status on mount.
  // Also purge any stale project-specific localStorage keys from old dev iterations.
  useEffect(() => {
    storageService.cleanupStaleEntries();
    dispatch({ type: "SET_INITIALIZED", payload: storageService.hasVault() });
  }, []);

  // Action: Unlock or Create the Vault
  const unlockVault = async (masterPassword: string): Promise<boolean> => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });

    try {
      if (!storageService.hasVault()) {
        // Vault does not exist -> Create new vault flow
        const salt = cryptoService.generateRandomSalt();
        const derivedKey = await cryptoService.deriveKey(masterPassword, salt.buffer as ArrayBuffer);
        
        // Initial secrets is empty array
        const initialSecrets: Secret[] = [];
        const encrypted = await cryptoService.encryptData(
          JSON.stringify(initialSecrets),
          derivedKey
        );

        // Construct full storage model
        const vaultData: EncryptedVaultData = {
          salt: cryptoService.bufferToBase64(salt.buffer),
          iv: encrypted.iv,
          ciphertext: encrypted.ciphertext,
        };

        // Save encrypted payload to local storage
        storageService.saveVault(vaultData);
        
        // Store key in-memory
        derivedKeyRef.current = derivedKey;
        
        dispatch({ type: "UNLOCK_SUCCESS", payload: { secrets: initialSecrets } });
        dispatch({ type: "SET_INITIALIZED", payload: true });
        return true;
      } else {
        // Vault exists -> Unlock flow
        const vaultData = storageService.loadVault();
        if (!vaultData) {
          throw new Error("Corrupted local storage vault data.");
        }

        const saltBuffer = cryptoService.base64ToBuffer(vaultData.salt);
        const derivedKey = await cryptoService.deriveKey(masterPassword, saltBuffer);

        try {
          // Attempt decryption
          const decryptedPlaintext = await cryptoService.decryptData(
            {
              iv: vaultData.iv,
              ciphertext: vaultData.ciphertext,
            },
            derivedKey
          );

          const secrets: Secret[] = JSON.parse(decryptedPlaintext);
          
          // Store key in-memory
          derivedKeyRef.current = derivedKey;
          
          dispatch({ type: "UNLOCK_SUCCESS", payload: { secrets } });
          return true;
        } catch (decryptError) {
          // Decrypt throws when password is wrong or IV/ciphertext is corrupted
          throw new Error("Incorrect master password. Please try again.");
        }
      }
    } catch (error: any) {
      dispatch({ type: "SET_ERROR", payload: error.message || "An unexpected error occurred." });
      return false;
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  // Action: Lock Vault
  const lockVault = () => {
    // Clear key in memory
    derivedKeyRef.current = null;
    dispatch({ type: "LOCK" });
  };

  // Action: Add Secret
  const addSecret = async (secretInput: Omit<Secret, "id">): Promise<boolean> => {
    const derivedKey = derivedKeyRef.current;
    if (!derivedKey) {
      dispatch({ type: "SET_ERROR", payload: "Vault is locked. Cannot add secret." });
      return false;
    }

    try {
      const newSecret: Secret = {
        ...secretInput,
        id: window.crypto.randomUUID(),
      };

      const updatedSecrets = [...state.secrets, newSecret];
      
      // Load current vault metadata to preserve the salt
      const vaultData = storageService.loadVault();
      if (!vaultData) {
        throw new Error("Vault storage not found.");
      }

      // Encrypt updated secrets
      const encrypted = await cryptoService.encryptData(
        JSON.stringify(updatedSecrets),
        derivedKey
      );

      // Save back to local storage preserving salt
      storageService.saveVault({
        salt: vaultData.salt,
        iv: encrypted.iv,
        ciphertext: encrypted.ciphertext,
      });

      dispatch({ type: "SET_SECRETS", payload: updatedSecrets });
      dispatch({ type: "SELECT_SECRET", payload: newSecret }); // Autofocus the new secret
      return true;
    } catch (error: any) {
      dispatch({ type: "SET_ERROR", payload: error.message || "Failed to save secret." });
      return false;
    }
  };

  // Action: Delete Secret
  const deleteSecret = async (id: string): Promise<boolean> => {
    const derivedKey = derivedKeyRef.current;
    if (!derivedKey) {
      dispatch({ type: "SET_ERROR", payload: "Vault is locked. Cannot delete secret." });
      return false;
    }

    try {
      const updatedSecrets = state.secrets.filter((secret) => secret.id !== id);

      const vaultData = storageService.loadVault();
      if (!vaultData) {
        throw new Error("Vault storage not found.");
      }

      // Encrypt updated secrets
      const encrypted = await cryptoService.encryptData(
        JSON.stringify(updatedSecrets),
        derivedKey
      );

      // Save back to local storage
      storageService.saveVault({
        salt: vaultData.salt,
        iv: encrypted.iv,
        ciphertext: encrypted.ciphertext,
      });

      dispatch({ type: "SET_SECRETS", payload: updatedSecrets });

      // If deleted secret is currently open, close details pane
      if (state.selectedSecret?.id === id) {
        dispatch({ type: "SELECT_SECRET", payload: null });
      }

      return true;
    } catch (error: any) {
      dispatch({ type: "SET_ERROR", payload: error.message || "Failed to delete secret." });
      return false;
    }
  };

  return (
    <VaultContext.Provider
      value={{
        state,
        dispatch,
        unlockVault,
        lockVault,
        addSecret,
        deleteSecret,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}
