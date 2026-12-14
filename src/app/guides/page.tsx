'use client';
import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import ShareGuide from '@/app/guides/GuideShareButton';
import { categories, guides, normalizeSearch } from '@/lib/guide-directory';
import ui from '../directory.module.css';

export default function GuidesPage() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<number | null>(null);
    const results = guides.filter(guide => (category === null || guide.category === category) &&
        normalizeSearch([guide.title, guide.description, categories[guide.category]].join(' ')).includes(normalizeSearch(query)));

    return <>
        <header className={ui.hero} style={{'--photo':'url(/images/hero-dakar.png)'} as CSSProperties}><div className={ui.wrap}>
            <h1>Guides de l’immobilier au Sénégal</h1><p>Des repères pour préparer un achat, une location, un investissement ou un chantier.</p>
        </div></header>
        <div className={ui.wrap + ' ' + ui.body}>
            <div className={ui.controls}><input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Rechercher un guide" placeholder="Guide, thème ou procédure…" /></div>
            <nav className={ui.tabs} aria-label="Catégories des guides">
                <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)}>Tous les guides</button>
                {categories.map((label,i) => <button key={label} type="button" aria-pressed={category === i} onClick={() => setCategory(i)}>{label}</button>)}
            </nav>
            <h2>{query || category !== null ? 'Résultats' : 'Guides à la une'}</h2>
            {results.length === 0 && <p className={ui.state} role="status">Aucun guide trouvé.</p>}
            <div className={ui.grid}>{results.map(guide => <article className={ui.card} key={guide.id}>
                <img className={ui.photo} src={guide.image} alt="" loading="lazy" />
                <div className={ui.copy}><p>{categories[guide.category]}</p><h3>{guide.title}</h3><p>{guide.description}</p>
                    <div className={ui.actions}><Link className="btn btn-primary" href={'/guides/'+guide.id}>Lire le guide</Link><ShareGuide href={'/guides/'+guide.id} title={guide.title}/></div>
                </div>
            </article>)}</div>
        </div>
    </>;
}