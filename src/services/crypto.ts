import { EncryptedVaultData } from "@/types/vault";

// Helper to convert an ArrayBuffer to a Base64 string
export function bufferToBase64(buffer: ArrayBufferLike): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Helper to convert a Base64 string to an ArrayBuffer
export function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// Generate a cryptographically secure 16-byte random salt
export function generateRandomSalt(): Uint8Array {
  return window.crypto.getRandomValues(new Uint8Array(16));
}

/**
 * Derives a cryptographic key from a master password using PBKDF2.
 * Salt is standard 16 bytes. Iterations: 100,000. Hash: SHA-256.
 * Derived Key: AES-GCM, 256 bits.
 */
export async function deriveKey(masterPassword: string, salt: ArrayBuffer): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const rawPassword = encoder.encode(masterPassword);

  // Import password as raw key material for derivation
  const baseKey = await window.crypto.subtle.importKey(
    "raw",
    rawPassword,
    "PBKDF2",
    false,
    ["deriveBits", "deriveKey"]
  );

  // Derive the actual AES-GCM key
  return await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false, // key is non-extractable (cannot be exported from memory)
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts a plaintext string (JSON serialized secrets list) using an AES-GCM CryptoKey.
 * A new 12-byte random IV is generated for each encryption operation.
 */
export async function encryptData(plaintext: string, key: CryptoKey): Promise<{ iv: string; ciphertext: string }> {
  const encoder = new TextEncoder();
  const encodedPlaintext = encoder.encode(plaintext);

  // Generate random 12-byte IV for AES-GCM
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    encodedPlaintext
  );

  return {
    iv: bufferToBase64(iv.buffer),
    ciphertext: bufferToBase64(encryptedBuffer),
  };
}

/**
 * Decrypts a ciphertext Base64 string back into a plaintext string using an AES-GCM CryptoKey and IV.
 */
export async function decryptData(encryptedVaultData: Omit<EncryptedVaultData, "salt">, key: CryptoKey): Promise<string> {
  const ivBuffer = base64ToBuffer(encryptedVaultData.iv);
  const ciphertextBuffer = base64ToBuffer(encryptedVaultData.ciphertext);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: ivBuffer,
    },
    key,
    ciphertextBuffer
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}
