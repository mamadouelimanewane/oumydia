'use client';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { agents } from '@/lib/data';
import type { PublicAgent } from '@/lib/public-agents';
import { normalizeSearch } from '@/lib/guide-directory';
import ui from '../directory.module.css';

const categories = [
    {label:'Tous les agents', matches: null},
    {label:'Vente', matches:/vente|achat|villa|appartement|terrain|residentiel|maison/},
    {label:'Location', matches:/location|gestion locative/},
    {label:'Investissement', matches:/investissement|promot|local commercial/},
    {label:'Biens de prestige', matches:/prestige|luxe|haut de gamme/},
];

export default function AgentDirectory({publicAgents}: {publicAgents: PublicAgent[] | null}) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState(0);
    const entries = publicAgents?.length ? publicAgents : agents;
    const results = entries.filter(agent => {
        const text = normalizeSearch([agent.name, agent.location, "agency" in agent ? agent.agency : "", ...agent.specialties].join(' '));
        const specialties = normalizeSearch(agent.specialties.join(' '));
        return text.includes(normalizeSearch(query)) && (categories[category].matches?.test(specialties) ?? true);
    });
    return <>
        <header className={ui.hero} style={{'--photo':'url(/images/advertise/agent_broker_door.png)'} as CSSProperties}><div className={ui.wrap}>
            <h1>Trouvez un agent immobilier qualifié au Sénégal</h1><p>Explorez les profils par zone et spécialité pour votre projet immobilier.</p>
        <Link className="btn btn-primary" href="/legal-assistant" style={{marginTop:16}}>Ouvrir l’assistant IA</Link></div></header>
        <div className={ui.wrap+' '+ui.body}>
            <div className={ui.controls}><input type="search" aria-label="Ville, quartier ou nom de l’agent" placeholder="Ville, quartier ou nom de l’agent…" value={query} onChange={e => setQuery(e.target.value)}/></div>
            <nav className={ui.tabs} aria-label="Spécialités">{categories.map(({label},i) => <button key={label} type="button" aria-pressed={category===i} onClick={() => setCategory(i)}>{label}</button>)}</nav>
            <h2>{query || category ? 'Résultats' : 'Agents à la une'}</h2>
            {!publicAgents?.length && <p className={ui.state}>Annuaire de démonstration. Les profils et avis sont illustratifs.</p>}
            {results.length===0 && <p className={ui.state} role="status">Aucun agent trouvé.</p>}
            <div className={ui.grid}>{results.map(agent => <article className={ui.card+' '+ui.profile} key={agent.id}>
                <img className={ui.portrait} src={agent.image} alt="" loading="lazy"/>
                <div className={ui.copy}>
                    <h3><Link href={'/agents/'+agent.id}>{agent.name}</Link></h3><p>{"agency" in agent && <>{agent.agency}<br/></>}{agent.location}</p>
                    <div className={ui.actions}>{agent.specialties.map(item => <span className={ui.chip} key={item}>{item}</span>)}</div>
                    {"reviewCount" in agent && agent.reviewCount>0 && <p>★ {agent.rating.toLocaleString('fr-FR')} ({agent.reviewCount} avis)</p>}
                    <div className={ui.actions}><Link className="btn btn-outline" href={'/agents/'+agent.id}>Voir le profil</Link>
                        {"propertyIds" in agent && <>
                            {agent.phone && <a className="btn btn-outline" href={'tel:'+agent.phone.replace(/[^+\d]/g,'')}>Appeler</a>}
                            <Link className="btn btn-primary" href={'/homes/'+agent.propertyIds[0]+'#contact'}>Contacter</Link>
                        </>}
                    </div>
                </div>
            </article>)}</div>
        </div>
    </>;
}