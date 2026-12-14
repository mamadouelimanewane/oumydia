import Link from 'next/link';
import type { CSSProperties } from 'react';
import ui from '../../directory.module.css';

const access = [
    {title:'Demandes locatives', description:'Candidatures et suivi des dossiers', href:'/rent/manager/applications'},
    {title:'Messagerie', description:'Échanges au sujet de vos locations', href:'/rent/manager/inbox'},
    {title:'Baux', description:'Consulter et gérer les contrats', href:'/rent/manager/leases'},
    {title:'Paiements', description:'Encaissements et loyers en retard', href:'/rent/manager/payments'},
    {title:'Mon portefeuille', description:'Vos annonces de location', href:'/rent/manager/listings'},
];
const tools = [
    {title:'Évaluer un loyer', description:'Utilisez le simulateur pour préparer votre annonce.',href:'/rent/price-my-rental'},
    {title:'Créer un bail numérique', description:'Accédez à la gestion des contrats.',href:'/rent/manager/leases'},
    {title:'Suivre les impayés', description:'Retrouvez les paiements de vos locations.',href:'/rent/manager/payments'},
];

export default function RentManagerPage() {
    return <>
        <header className={ui.hero} style={{'--photo':'url(/images/hero-dakar.png)'} as CSSProperties}><div className={ui.wrap}>
            <h1>Gérez et rentabilisez vos biens</h1><p>Retrouvez vos annonces, vos candidatures, vos baux et vos paiements locatifs.</p>
            <div className={ui.actions} style={{marginTop:16}}><Link href="/rent/manager/list" className="btn btn-primary">Publier votre location</Link><Link className="btn btn-primary" href="/rent/manager/listings">Mon portefeuille</Link></div>
        </div></header>
        <div className={ui.wrap+' '+ui.article}>
            <h2>Accès rapide</h2><div className={ui.grid}>{access.map(item=><Link className={ui.card+' '+ui.copy} key={item.href} href={item.href}>
                <strong>{item.title} →</strong><p>{item.description}</p>
            </Link>)}</div>
            <h2>Outils de gestion</h2><div className={ui.grid}>{tools.map(item=><Link className={ui.card+' '+ui.copy} key={item.title} href={item.href}>
                <strong>{item.title} →</strong><p>{item.description}</p>
            </Link>)}</div>
        </div>
    </>;
}