import Link from 'next/link';
import type { CSSProperties } from 'react';
import ui from '../directory.module.css';

const resources = [
    { title:'Vérification foncière', text:'Préparez les références du bien et faites contrôler les pièces par un professionnel habilité.', href:'/guides/foncier' },
    { title:'Visite à distance', text:'Choisissez un interlocuteur et organisez une visite du bien.', href:'/agents' },
    { title:'Financement et paiement', text:'Comparez les options de financement et préparez les questions à poser au notaire.', href:'/loans' },
    { title:'Suivi des travaux', text:'Consultez les ressources et les étapes d’un projet de construction.', href:'/pros/builders' },
];

export default function DiasporaPage() {
    return <>
        <header className={ui.hero} style={{'--photo':'url(/images/hero-dakar.png)'} as CSSProperties}><div className={ui.wrap}>
            <h1>Diaspora Secure</h1><p>Préparez votre investissement immobilier au Sénégal depuis votre pays de résidence.</p>
            <div className={ui.actions} style={{marginTop:16}}><Link className="btn btn-primary" href="/register">Créer mon compte</Link><Link className="btn btn-primary" href="#opportunites">Voir les opportunités</Link></div>
        </div></header>
        <div className={ui.wrap+' '+ui.article}>
            <h2>Préparez votre projet</h2>
            <div className={ui.grid}>{resources.map(item=><article key={item.title} className={ui.card+' '+ui.copy}>
                <h3>{item.title}</h3><p>{item.text}</p><Link href={item.href} className="btn btn-outline">Consulter</Link>
            </article>)}</div>
            <h2>Comment ça marche ?</h2>
            <ol><li>Définissez le budget et la zone recherchée.</li><li>Sélectionnez un bien et organisez une visite.</li><li>Faites vérifier les documents et convenez des modalités de paiement.</li><li>Préparez la signature et le suivi éventuel des travaux.</li></ol>
            <section id="opportunites" style={{scrollMarginTop:90}}>
                <h2>Nos opportunités d’investissement</h2>
                <div className={ui.actions}>
                    <Link className="btn btn-primary" href="/programmes">Programmes &amp; Plan des lots live</Link>
                    <Link className="btn btn-outline" href="/terrain">Explorer les terrains</Link>
                    <Link className="btn btn-outline" href="/market-trends">Détecteur prix m² &amp; Plus-value</Link>
                    <Link className="btn btn-outline" href="/dashboard">Suivi Séquestre &amp; Chantier</Link>
                </div>
            </section>
        </div>
    </>;
}