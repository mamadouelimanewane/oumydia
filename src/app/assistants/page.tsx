'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { assistants, type AssistantId } from '@/lib/immo-assistants';
import ui from '../directory.module.css';

type Listing = {id:string; title:string};
type Message = {role:'user' | 'assistant'; content:string; listings?: Listing[]};
const ids = Object.keys(assistants) as AssistantId[];

export default function AssistantsPage() {
    const [selected, setSelected] = useState<AssistantId>('research');
    const [history, setHistory] = useState<Partial<Record<AssistantId, Message[]>>>({});
    const [question, setQuestion] = useState('');
    const [busy, setBusy] = useState(false);
    const assistant = assistants[selected];
    const messages = history[selected] || [];

    async function ask(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || !question.trim()) return;
        const next: Message[] = [...messages, {role:'user', content:question.trim()}];
        setHistory(current => ({...current,[selected]:next}));
        setQuestion('');
        setBusy(true);
        let reply: string;
        let listings: Listing[] = [];
        try {
            const response = await fetch('/api/ai/chat', {
                method:'POST', headers:{'Content-Type':'application/json'},
                body: JSON.stringify({agent:selected,messages:next.slice(-12)}),
            });
            const result = await response.json();
            if (!response.ok || typeof result.message !== 'string') throw new Error('Assistant indisponible');
            reply = result.message;
            if (selected === 'research' && Array.isArray(result.data)) {
                listings = result.data.filter((item: Listing) => item &&
                    typeof item.id === 'string' && typeof item.title === 'string').slice(0, 3);
            }
        } catch {
            reply = 'L’assistant est momentanément indisponible. La ressource ci-dessous reste accessible.';
        }
        setHistory(current => ({...current,[selected]:[...next,{role:'assistant',content:reply,listings}]}));
        setBusy(false);
    }

    return <section className={ui.wrap + ' ' + ui.article}>
        <h1>Assistants IA Noor Immo</h1>
        <p>Choisissez un assistant selon votre projet immobilier au Sénégal.</p>
        <nav className={ui.tabs} aria-label="Choisir un assistant" style={{marginTop:16}}>
            {ids.map(id => <button key={id} type="button" aria-pressed={id===selected} disabled={busy}
                onClick={()=>{setSelected(id);setQuestion('');}}>{assistants[id].name}</button>)}
        </nav>
        <div className={ui.card + ' ' + ui.copy}>
            <h2>{assistant.name}</h2>
            <p>{assistant.description}</p>
            <div aria-live="polite">
                {messages.map((message,i)=><div key={i}><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',marginBlock:10}}>
                    <strong>{message.role==='user' ? 'Vous' : assistant.name}</strong><br/>{message.content}
                </p>
                    {!!message.listings?.length && <ul>{message.listings.map(listing =>
                        <li key={listing.id}><Link href={'/homes/' + encodeURIComponent(listing.id)}>{listing.title}</Link></li>)}</ul>}
                </div>)}
                {busy && <p role="status">Réponse en cours…</p>}
            </div>
            <button type="button" className="btn btn-outline" disabled={busy} onClick={()=>setQuestion(assistant.question)}>{assistant.question}</button>
            <form onSubmit={ask}>
                <label htmlFor="assistant-question">Votre question</label>
                <textarea id="assistant-question" maxLength={4000} rows={3} value={question} onChange={event=>setQuestion(event.target.value)}
                    style={{display:'block',width:'100%',marginBlock:8,padding:10,border:'1px solid var(--border)',borderRadius:8}} required/>
                <button className="btn btn-primary" disabled={busy || !question.trim()}>Envoyer</button>
            </form>
            <div className={ui.actions}><Link className="btn btn-outline" href={assistant.href}>{assistant.action}</Link>
                <Link href="/legal-assistant">Assistant juridique</Link></div>
        </div>
    </section>;
}
