'use client';

import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import PropertyCard from '@/components/PropertyCard';
import { api } from '@/lib/api-client';
import { properties } from '@/lib/data';
import { normalizeSearch } from '@/lib/guide-directory';
import ui from '../directory.module.css';
import hero from './terrain.module.css';

type Land = React.ComponentProps<typeof PropertyCard>['property'] & {features?: string[]; description?: string};
const categories = [
    { label:'Tous les terrains', pattern:null },
    { label:'Terrains résidentiels', pattern:/residentiel|habitation|lotissement/ },
    { label:'Terrains commerciaux', pattern:/commercial|commerce|bureau/ },
    { label:'Terrains agricoles', pattern:/agricole|agriculture|maraichage|ferme/ },
];
const initialFilters = { query:'', city:'', surface:'', price:'' };

export default function TerrainPage() {
    const [filters, setFilters] = useState(initialFilters);
    const [applied, setApplied] = useState(initialFilters);
    const [category, setCategory] = useState(0);
    const [items, setItems] = useState<Land[] | null>(null);
    const [error, setError] = useState(false);
    useEffect(() => {
        let current = true;
        const load = async () => {
            setItems(null);
            setError(false);
            try {
                const results: Land[] = [];
                let page = 1;
                let pages = 1;
                do {
                    const response = await api.properties.getAll({
                        page, limit: 48, type:'LAND', transactionType:'SALE',
                        search:applied.query.trim() || undefined, city:applied.city.trim() || undefined,
                        minSurface:applied.surface ? Number(applied.surface) : undefined,
                        maxPrice:applied.price ? Number(applied.price) : undefined,
                    });
                    if (!current) return;
                    if (!response.success) throw new Error('Catalogue indisponible');
                    results.push(...response.properties);
                    pages = response.pagination.pages;
                    page++;
                } while (page <= pages);
                if (current) setItems(results);
            } catch {
                if (current) setError(true);
            }
        };
        void load();
        return () => { current = false; };
    }, [applied]);
    const exampleLands: Land[] | null = error ? properties.filter(item => item.type === 'Terrain'
        && normalizeSearch([item.address, item.city, item.description].join(' ')).includes(normalizeSearch(applied.query))
        && normalizeSearch(item.city).includes(normalizeSearch(applied.city))
        && (!applied.surface || item.sqft >= Number(applied.surface))
        && (!applied.price || item.price <= Number(applied.price))) : null;
    const visible = (error ? exampleLands : items)?.filter(item => categories[category].pattern?.test(
        normalizeSearch([item.title, item.description, ...(item.features || [])].join(' '))
    ) ?? true);
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setApplied({...filters});
    }
    return <>
        <header className={ui.hero + " " + hero.banner} style={{'--photo':'url(/images/terrain-noor.png)'} as CSSProperties}><div className={ui.wrap}>
            <div className={hero.plot} aria-hidden="true"><span className={hero.pin}/></div>
            <h1>Trouvez le terrain idéal pour <span className={hero.accent}>votre projet.</span></h1><p>Comparez les prix, les superficies et les informations foncières fournies dans chaque annonce.</p>
        </div></header>
        <div className={ui.wrap+' '+ui.body}>
            <form className={ui.controls} onSubmit={submit}>
                <input type="search" aria-label="Adresse, ville ou quartier" placeholder="Adresse, ville, quartier…" value={filters.query} onChange={e => setFilters({...filters,query:e.target.value})}/>
                <input aria-label="Filtrer par ville" placeholder="Ville" value={filters.city} onChange={e => setFilters({...filters,city:e.target.value})}/>
                <input type="number" min="0" aria-label="Superficie minimale en mètres carrés" placeholder="Surface min. (m²)" value={filters.surface} onChange={e => setFilters({...filters,surface:e.target.value})}/>
                <input type="number" min="0" aria-label="Prix maximal en FCFA" placeholder="Prix max. (FCFA)" value={filters.price} onChange={e => setFilters({...filters,price:e.target.value})}/>
                <button className="btn btn-primary">Rechercher un terrain</button>
            </form>
            <nav className={ui.tabs} aria-label="Types de terrains">{categories.map(({label},i) => <button key={label} type="button" aria-pressed={category===i} onClick={() => setCategory(i)}>{label}</button>)}</nav>
            <h2>{category || Object.values(applied).some(Boolean) ? 'Résultats' : 'Terrains à la une'}</h2>
            {error && <p className={ui.state} role="status">Catalogue temporairement indisponible. Les biens affichés sont des exemples. <button className="btn btn-outline" onClick={() => setApplied({...applied})}>Réessayer</button></p>}
            {!visible ? <p className={ui.state} role="status">Chargement des terrains…</p>
                : visible.length===0 ? <p className={ui.state} role="status">Aucun terrain trouvé.</p>
                : <div className={ui.grid}>{visible.map(item => <PropertyCard key={item.id} property={item}/>)}</div>}
        </div>
    </>;
}