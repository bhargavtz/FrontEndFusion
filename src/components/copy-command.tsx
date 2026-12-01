"use client";

import { useState } from "react";

export function CopyCommand({
  text,
  label = "Copy install",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="pg__btn" onClick={copy}>
      {copied ? "Copied" : label}
    </button>
  );
}
