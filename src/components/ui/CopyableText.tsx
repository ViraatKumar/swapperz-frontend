import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react'; // Assuming you have lucide-react installed

interface CopyableTextProps {
    value: string | number | boolean | object | null | undefined;
    label?: string;
    className?: string;
}

export default function CopyableText({ value, label, className = "" }: CopyableTextProps) {
    console.log("value = " + value)
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!value) return;

        const textToCopy = typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);

        try {
            await navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            // Reset the "Check" icon back to "Copy" icon after 2 seconds
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy!", err);
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className={`group flex items-center gap-2 text-sm transition-all duration-200 outline-none ${className}`}
            title="Click to copy"
        >
            <div className="flex flex-col items-start min-w-0">
                {label && (
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">
                        {label}
                    </span>
                )}
                <span className={`truncate max-w-full ${copied ? 'text-blue-400' : 'text-zinc-200 group-hover:text-zinc-50'}`}>
                    {typeof value === 'object' ? 'Object Data' : String(value)}
                </span>
            </div>

            <div className="flex-shrink-0">
                {copied ? (
                    <Check size={14} className="text-green-400" />
                ) : (
                    <Copy size={14} className="text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
            </div>
        </button>
    );
}