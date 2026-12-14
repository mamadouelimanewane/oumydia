'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { normalizeSearch } from '@/lib/guide-directory';
import ui from '../../directory.module.css';

const topics = [
    {title:'Préparer le chantier', description:'Définir le programme, le budget et le calendrier.', href:'/guides/construction', position:{top:'70%',left:'53%'}},
    {title:'Suivre les travaux', description:'Consulter les étapes et les mises à jour de vos chantiers.', href:'/promoteur/chantiers', position:{top:'53%',left:'70%'}},
    {title:'Trouver un terrain', description:'Comparer les parcelles proposées à la vente.', href:'/terrain', position:{top:'74%',left:'82%'}},
];
export default function BuildersPage() {
    const [query,setQuery] = useState('');
    const results=topics.filter(item=>normalizeSearch(item.title+' '+item.description).includes(normalizeSearch(query)));
    return <>
        <header className={ui.hero} style={{'--photo':'url(/images/construction-noor.png)',position:'relative'} as CSSProperties}>
            <div className={ui.wrap}><h1>Construction et BTP au Sénégal</h1><p>Préparez votre projet et suivez les étapes du chantier.</p></div>
            {topics.map((item,i)=><a key={item.title} href={'#chantier-'+i} aria-label={item.title} className={ui.marker} style={item.position} onClick={()=>setQuery('')}>{i+1}</a>)}
        </header>
        <div className={ui.wrap+' '+ui.body}>
            <div className={ui.controls}><input type="search" aria-label="Rechercher une ressource de construction" placeholder="Rechercher un chantier, un terrain, une étape…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
            <div className={ui.grid}>{results.map(item=><article className={ui.card+' '+ui.copy} key={item.title} id={'chantier-'+topics.indexOf(item)}>
                <h2>{item.title}</h2><p>{item.description}</p><Link className="btn btn-primary" href={item.href}>Ouvrir</Link>
            </article>)}</div>
            {results.length===0 && <p role="status" className={ui.state}>Aucune ressource trouvée.</p>}
        </div>
    </>;
}