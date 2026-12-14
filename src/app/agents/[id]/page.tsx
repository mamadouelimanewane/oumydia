import Link from 'next/link';
import { notFound } from 'next/navigation';
import { agents } from '@/lib/data';
import { loadPublicAgents } from '@/lib/public-agents';
import ui from '../../directory.module.css';

export const dynamic = 'force-dynamic';

export default async function AgentProfile({params}: {params:{id:string}}) {
    const example = agents.find(item => String(item.id) === params.id);
    const agent = example || (await loadPublicAgents(params.id))?.[0];
    if (!agent) notFound();
    return <article className={ui.wrap+' '+ui.article}>
        <Link href="/agents">← Tous les agents</Link>
        <div className={ui.card+' '+ui.profile}>
            <img className={ui.portrait} src={agent.image} alt=""/>
            <div><h1>{agent.name}</h1><p>{'agency' in agent && agent.agency ? agent.agency + ' · ' : ''}{agent.location}</p><p>{agent.specialties.join(' · ')}</p></div>
        </div>
        {example && <>
            <p className={ui.state}>Profil de démonstration. Les coordonnées et les avis sont illustratifs.</p>
            <h2>À propos</h2><p>{example.bio}</p><p>Langues parlées · {example.languages.join(', ')}</p>
            {example.reviewCount>0 && <p>★ {example.rating.toLocaleString('fr-FR')} ({example.reviewCount} avis)</p>}
        </>}
        {'propertyIds' in agent && <div className={ui.actions} style={{marginBlock:'16px'}}>
            {agent.phone && <a className="btn btn-outline" href={'tel:'+agent.phone.replace(/[^+\d]/g,'')}>Appeler</a>}
            <Link className="btn btn-primary" href={'/homes/'+agent.propertyIds[0]+'#contact'}>Contacter</Link>
        </div>}
        {example && <Link className="btn btn-primary" href="/contact">Contacter Noor Immo</Link>}
    </article>;
}
