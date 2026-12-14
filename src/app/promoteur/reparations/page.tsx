'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import ui from '@/components/promoteur/promoteur.module.css';

const labels = { OPEN: 'Nouvelle', IN_PROGRESS: 'En cours', COMPLETED: 'Terminée' };
type Status = keyof typeof labels;
type Repair = { id:string; title:string; notes?:string; project:{name:string}; status:Status; estimatedCost:number; actualCost:number|null };
type Project = { id:string; name:string };

async function request(method = 'GET', data?: object) {
    const token = localStorage.getItem('token');
    const response = await fetch('/api/promoteur/repairs', {
        method,
        headers: { 'Content-Type':'application/json', ...(token ? { Authorization:'Bearer ' + token } : {}) },
        body: data ? JSON.stringify(data) : undefined,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Action indisponible.');
    return result;
}

export default function RepairsPage() {
    const [projects,setProjects] = useState<Project[]>([]);
    const [repairs,setRepairs] = useState<Repair[]>([]);
    const [filter,setFilter] = useState<Status | 'ALL'>('ALL');
    const [message,setMessage] = useState('');
    const [ready,setReady] = useState(false);
    const [busy,setBusy] = useState(false);
    useEffect(() => {
        let active = true;
        request().then(result => {
            if (!active) return;
            setProjects(result.projects);
            setRepairs(result.repairs);
            setReady(true);
        }).catch(error => { if (active) setMessage(error.message); });
        return () => { active = false; };
    }, []);

    async function create(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form=event.currentTarget;
        const fields = new FormData(form);
        setBusy(true);
        setMessage('');
        try {
            const {repair} = await request('POST',{projectId:fields.get('projectId'),title:fields.get('title'),notes:fields.get('notes'),estimatedCost:Number(fields.get('estimatedCost'))});
            setRepairs(current=>[repair,...current]);
            form.reset();
            setMessage('Demande enregistrée.');
        } catch(error) { setMessage((error as Error).message); }
        finally { setBusy(false); }
    }

    async function update(event: FormEvent<HTMLFormElement>, id: string) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const status = fields.get('status') as Status;
        const cost = fields.get('actualCost');
        const actualCost = cost === '' ? null : Number(cost);
        setBusy(true);
        setMessage('');
        try {
            await request('PATCH',{id,status,actualCost});
            setRepairs(current=>current.map(item=>item.id===id ? {...item,status,actualCost} : item));
            setMessage('Demande mise à jour.');
        } catch(error) { setMessage((error as Error).message); }
        finally { setBusy(false); }
    }

    const visible = repairs.filter(item=>filter==='ALL' || item.status===filter);
    const money = (cost:number) => cost.toLocaleString('fr-FR') + ' FCFA';
    return <div className={ui.pageStack}>
        <h1>Coût des réparations</h1>
        {message && <p role="status">{message}</p>}
        {!ready && !message && <p role="status">Chargement des demandes…</p>}
        {!ready && message && <Link className={ui.btnOutline} href="/login">Connexion</Link>}
        {ready && <>
            {projects.length ? <form className={ui.card} onSubmit={create}>
                <h2>Nouvelle demande</h2>
                <div className={ui.grid2}>
                    <label>Projet<select name="projectId" className={ui.select} required defaultValue=""><option value="" disabled>Choisir un projet</option>{projects.map(project=><option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
                    <label>Réparation<input name="title" className={ui.input} required minLength={3} maxLength={160}/></label>
                    <label>Coût estimé (FCFA)<input name="estimatedCost" className={ui.input} type="number" min={0} max={2147483647} step={1} required/></label>
                    <label>Notes<input name="notes" className={ui.input} maxLength={1000}/></label>
                </div>
                <button className={ui.btnViolet} disabled={busy}>Créer la demande</button>
            </form> : <p>Ajoutez un projet actif pour créer une demande.</p>}
            <label>État de la demande<select className={ui.select} value={filter} onChange={e=>setFilter(e.target.value as Status | 'ALL')}>
                <option value="ALL">Tous les états</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
            </select></label>
            {!visible.length && <p>Aucune demande pour cet état.</p>}
            {visible.map(item=><article key={item.id} className={ui.card}>
                <h2>{item.title}</h2><p>{item.project.name} · Estimation {money(item.estimatedCost)}</p>{item.notes && <p>{item.notes}</p>}
                <form className={ui.grid2} onSubmit={event=>update(event,item.id)}>
                    <label>État<select className={ui.select} name="status" defaultValue={item.status}>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
                    <label>Coût final (FCFA)<input className={ui.input} name="actualCost" type="number" min={0} max={2147483647} step={1} defaultValue={item.actualCost ?? ''}/></label>
                    <button className={ui.btnOutline} disabled={busy}>Enregistrer</button>
                </form>
            </article>)}
        </>}
    </div>;
}
