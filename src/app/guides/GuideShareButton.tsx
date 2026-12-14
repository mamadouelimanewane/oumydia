'use client';
import { useState } from 'react';

export default function ShareGuide({ href, title }: {href?: string; title?: string}) {
    const [status, setStatus] = useState('');
    async function share() {
        const url = href ? new URL(href, location.origin).href : location.href;
        try {
            if (navigator.share) await navigator.share({ title: title || document.title, url });
            else { await navigator.clipboard.writeText(url); setStatus('Lien copié'); }
        } catch (error) {
            if (!(error instanceof DOMException && error.name === 'AbortError')) setStatus(url);
        }
    }
    return <><button type="button" className="btn btn-outline" onClick={share}>Partager</button>{status && <p role="status" style={{overflowWrap:'anywhere'}}>{status}</p>}</>;
}