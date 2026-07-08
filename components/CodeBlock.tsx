'use client';

import { useState } from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export default function CodeBlock({
  code,
  language = 'text',
  showLineNumbers = true,
  className = '',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error('Failed to copy');
    }
  };

  const lines = code.split('\n');

  return (
    <div className={`relative group ${className}`}>
      {/* 语言标签和复制按钮 */}
      <div className="flex items-center justify-between px-4 py-2 bg-dark-800 rounded-t-lg border-b border-dark-700">
        <span className="text-xs text-dark-400 uppercase">{language}</span>
        <button
          onClick={handleCopy}
          className="text-xs text-dark-400 hover:text-dark-200 transition-colors"
        >
          {copied ? '✓ 已复制' : '复制'}
        </button>
      </div>

      {/* 代码内容 */}
      <pre className="code-block rounded-t-none overflow-x-auto">
        <code>
          {showLineNumbers ? (
            lines.map((line, index) => (
              <div key={index} className="flex">
                <span className="inline-block w-8 text-right mr-4 text-dark-600 select-none">
                  {index + 1}
                </span>
                <span className="flex-1">{line || ' '}</span>
              </div>
            ))
          ) : (
            code
          )}
        </code>
      </pre>
    </div>
  );
}