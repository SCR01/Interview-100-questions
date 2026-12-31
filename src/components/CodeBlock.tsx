import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { CodeExample } from '../types';

interface CodeBlockProps {
  example: CodeExample;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ example }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = example.code;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-[#E2DFD7] bg-[#F5F4F0]">
      <div className="flex items-center justify-between gap-3 border-b border-[#E6E3DC] bg-[#EEEDE7] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[#4B5563]">
          <span className="font-mono font-medium uppercase tracking-wider text-[#14171F]">
            {example.language}
          </span>
          {example.title && (
            <>
              <span aria-hidden="true" className="text-[#9CA3AF]">
                ·
              </span>
              <span className="truncate">{example.title}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded border border-[#D8D4CA] bg-white px-2 py-1 text-xs font-medium text-[#374151] transition-colors hover:border-[#1B3B6F] hover:text-[#1B3B6F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
          aria-label={copied ? 'Code copied' : 'Copy code example'}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
              <span className="text-[#14532D]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.6] text-[#14171F]">
        <code>{example.code}</code>
      </pre>
    </div>
  );
};
