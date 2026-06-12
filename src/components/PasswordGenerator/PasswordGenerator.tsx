"use client";

import React, { useState, useEffect } from "react";

interface PasswordGeneratorProps {
  onUsePassword?: (password: string) => void;
}

export function PasswordGenerator({ onUsePassword }: PasswordGeneratorProps) {
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
    const numberChars = "0123456789";
    const symbolChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    let charSet = "";
    if (includeUppercase) charSet += uppercaseChars;
    if (includeLowercase) charSet += lowercaseChars;
    if (includeNumbers) charSet += numberChars;
    if (includeSymbols) charSet += symbolChars;

    if (!charSet) {
      setGeneratedPassword("");
      return;
    }

    const randomValues = new Uint32Array(length);
    window.crypto.getRandomValues(randomValues);

    let password = "";
    for (let i = 0; i < length; i++) {
      password += charSet[randomValues[i] % charSet.length];
    }

    setGeneratedPassword(password);
    setCopied(false);
  };

  // Generate on mount or options change
  useEffect(() => {
    generate();
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  const handleCopy = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  return (
    <div className="bg-bg-secondary border border-border-light rounded-lg p-4 space-y-4 shadow-sm">
      <div className="flex items-center justify-between gap-4 bg-bg-tertiary border border-border-light rounded px-3 py-2">
        <span className="font-mono text-sm break-all select-all text-accent-cyan tracking-wider font-semibold">
          {generatedPassword || "Select at least one option"}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!generatedPassword}
            className="p-1.5 rounded hover:bg-bg-secondary text-text-secondary hover:text-text-primary disabled:opacity-50 cursor-pointer"
            title="Copy to clipboard"
            aria-label="Copy generated password to clipboard"
          >
            {copied ? (
              <svg className="w-4 h-4 text-accent-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            )}
          </button>
          {onUsePassword && (
            <button
              type="button"
              onClick={() => onUsePassword(generatedPassword)}
              disabled={!generatedPassword}
              aria-label="Use this generated password"
              className="text-xs px-2.5 py-1 bg-accent-blue/20 hover:bg-accent-blue/30 text-accent-blue rounded font-medium disabled:opacity-50 cursor-pointer"
            >
              Use
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {/* Length Slider */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-text-secondary uppercase">
            <span>Length</span>
            <span className="font-mono text-accent-cyan text-sm">{length} chars</span>
          </div>
          <input
            type="range"
            id="generator-length"
            min="8"
            max="32"
            value={length}
            aria-label={`Password length: ${length} characters`}
            onChange={(e) => setLength(parseInt(e.target.value))}
            className="w-full h-1 bg-bg-tertiary border border-border-light rounded-lg appearance-none cursor-pointer accent-accent-blue"
          />
        </div>

        {/* Character Toggles */}
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2.5 text-xs text-text-secondary cursor-pointer select-none py-1 hover:text-text-primary">
            <input
              type="checkbox"
              checked={includeUppercase}
              onChange={(e) => setIncludeUppercase(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-bg-tertiary border-border-light text-accent-blue focus:ring-accent-blue/30 focus:ring-offset-bg-secondary"
            />
            <span>Uppercase (A-Z)</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs text-text-secondary cursor-pointer select-none py-1 hover:text-text-primary">
            <input
              type="checkbox"
              checked={includeLowercase}
              onChange={(e) => setIncludeLowercase(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-bg-tertiary border-border-light text-accent-blue focus:ring-accent-blue/30 focus:ring-offset-bg-secondary"
            />
            <span>Lowercase (a-z)</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs text-text-secondary cursor-pointer select-none py-1 hover:text-text-primary">
            <input
              type="checkbox"
              checked={includeNumbers}
              onChange={(e) => setIncludeNumbers(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-bg-tertiary border-border-light text-accent-blue focus:ring-accent-blue/30 focus:ring-offset-bg-secondary"
            />
            <span>Numbers (0-9)</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs text-text-secondary cursor-pointer select-none py-1 hover:text-text-primary">
            <input
              type="checkbox"
              checked={includeSymbols}
              onChange={(e) => setIncludeSymbols(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-bg-tertiary border-border-light text-accent-blue focus:ring-accent-blue/30 focus:ring-offset-bg-secondary"
            />
            <span>Symbols (&*#...)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
export default PasswordGenerator;
