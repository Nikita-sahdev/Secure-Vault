# Secure Vault — Encrypted Password Manager

A production-quality, frontend-only secure password manager built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS v4**.

This application stores passwords and credentials using zero-knowledge client-side encryption. Credentials are encrypted in-memory before being saved to the browser's `localStorage`. No server connection is ever made, and the master password is never stored or transmitted anywhere.

---

## Setup & Running Locally

Ensure you have [Node.js](https://nodejs.org/) installed (v18.x or newer recommended).

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run the Development Server:**
   ```bash
   npm run dev
   ```

3. **Open the Application:**
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

4. **Production Build:**
   ```bash
   npm run build
   ```

---

## How Encryption Works

The application uses the browser-native **Web Crypto API** (`window.crypto.subtle`) for all cryptographic operations. No third-party crypto libraries are used.

```
[Master Password] + [16-byte Cryptographic Salt]
       ↓
   [PBKDF2 Key Derivation (100,000 Iterations + SHA-256)]
       ↓
   [256-bit AES-GCM Key]
       ↓
   [AES-GCM Encryption / Decryption with 12-byte random IV]
```

### 1. Key Derivation (PBKDF2)
- When initializing or unlocking the vault, the master password is raw-imported and derived into a 256-bit AES key.
- Key derivation utilizes **PBKDF2** with **100,000 iterations**, a cryptographically secure **16-byte random salt**, and the **SHA-256** hash function.
- The derived `CryptoKey` has its `extractable` parameter set to `false`. This prevents the key from being exported from the JavaScript environment.

### 2. Encryption (AES-256-GCM)
- Every time a secret is added, deleted, or updated, the entire list of secrets is stringified to JSON.
- A cryptographically secure random **12-byte Initialization Vector (IV)** is generated using `window.crypto.getRandomValues`.
- The JSON string is encrypted using **AES-256-GCM** with the derived key and IV.
- The resulting payload is saved to `localStorage` under the key `encryptedVault` as a JSON object containing:
  ```json
  {
    "salt": "base64-encoded...",
    "iv": "base64-encoded...",
    "ciphertext": "base64-encoded..."
  }
  ```

---

## Architectural Decisions

1. **State Isolation:**
   - **UI & Vault State:** Managed via React Context and `useReducer`. No business logic (encryption, decryption, persistence) lives inside UI components.
   - **Key Isolation:** The derived `CryptoKey` is kept strictly in-memory within a React Ref (`useRef`) inside the `VaultProvider`. It is never stored in `localStorage` or `sessionStorage`. On page refresh, the application context is destroyed, returning the vault to its locked state.

2. **Hydration Guards:**
   - Since Next.js uses server-side rendering, `localStorage` and `SubtleCrypto` are unavailable during the initial compile/render on the server.
   - We implement a React hydration guard in `page.tsx` that delays rendering until the client-side `useEffect` triggers, preventing SSR hydration mismatches.

3. **No External Dependencies:**
   - Icons are styled using inline SVG components to minimize footprint.
   - Cryptography is powered entirely by the standard browser `window.crypto` API.

---

## Security Assumptions

- **Secure Execution Context:** It is assumed the browser executing this code is secure, free of malicious extensions (which could read DOM states or intercept keystrokes), and that the operating system has not been compromised.
- **Physical Device Security:** Since persistence relies on `localStorage`, anyone with physical access to the device (or an unencrypted backup of the profile folder) can copy the `encryptedVault` payload. Security rests entirely on the complexity of the Master Password.

---

## Limitations of Frontend-Only Vaults

- **No Backups/Syncing:** Deleting browser history/cookies, resetting the browser, or disk corruption will lead to permanent loss of data unless manual backups are taken.
- **Local Attack Surface:** Unlike secure native vaults (which use system keychains like Keychain Services or DPAPI), `localStorage` is stored in plaintext files on disk. Although the vault contents are encrypted, it is vulnerable to cross-site scripting (XSS) if a rogue script gets executed in the same origin.
- **No Multi-Factor Authentication (MFA):** Without a backend server to coordinate second-factor verification, MFA cannot be securely enforced.
