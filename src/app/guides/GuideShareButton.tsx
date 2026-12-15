'use client';
import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

interface ShareGuideProps {
    href?: string;
    title?: string;
    className?: string;
    compact?: boolean;
}

export default function ShareGuide({ href, title, className, compact = false }: ShareGuideProps) {
    const [status, setStatus] = useState<'copied' | 'fallback' | ''>('');
    const [fallbackUrl, setFallbackUrl] = useState('');

    async function share() {
        const url = href ? new URL(href, location.origin).href : location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: title || document.title, url });
                return;
            }
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url);
                setStatus('copied');
                setTimeout(() => setStatus(''), 2400);
                return;
            }
            setFallbackUrl(url);
            setStatus('fallback');
        } catch (error) {
            if (!(error instanceof DOMException && error.name === 'AbortError')) {
                setFallbackUrl(url);
                setStatus('fallback');
            }
        }
    }

    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
                type="button"
                className={className || 'btn btn-outline'}
                onClick={share}
                aria-label={title ? `Partager ${title}` : 'Partager ce guide'}
            >
                {status === 'copied' ? <Check size={compact ? 14 : 15} aria-hidden="true" /> : <Share2 size={compact ? 14 : 15} aria-hidden="true" />}
                <span>{status === 'copied' ? 'Lien copié' : 'Partager'}</span>
            </button>
            {status === 'fallback' && fallbackUrl && (
                <span role="status" style={{ fontSize: '0.78rem', color: '#475569', overflowWrap: 'anywhere' }}>
                    {fallbackUrl}
                </span>
            )}
        </span>
    );
}
