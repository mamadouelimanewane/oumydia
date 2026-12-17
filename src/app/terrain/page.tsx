'use client';

import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import Link from 'next/link';
import {
    Building2,
    Check,
    CheckCircle2,
    ChevronDown,
    Coins,
    Heart,
    Home,
    Layers,
    MapPin,
    Search,
    SlidersHorizontal,
    Sprout,
    Star,
} from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { api } from '@/lib/api-client';
import { properties } from '@/lib/data';
import { normalizeSearch } from '@/lib/guide-directory';
import ui from '../directory.module.css';
import hero from './terrain.module.css';

interface LandItem {
    id: string;
    title?: string;
    address?: string;
    city?: string;
    neighborhood?: string;
    imageUrl?: string;
    images?: string[];
    price?: number;
    surface?: number;
    sqft?: number;
    type?: string;
    verified?: boolean;
    featured?: boolean;
    features?: string[];
    description?: string;
}

const CATEGORIES = [
    { label: 'Tous les terrains', pattern: null },
    {
        label: 'Terrains résidentiels',
        pattern: /residentiel|habitation|lotissement|construction|villa|maison|cite|quartier/i,
    },
    {
        label: 'Terrains commerciaux',
        pattern: /commercial|commerce|bureau|entrepot|showroom|axe principal|investissement/i,
    },
    {
        label: 'Terrains agricoles',
        pattern: /agricole|agriculture|maraichage|ferme|verger|agrobusiness|niayes|hectare/i,
    },
];

const LOCATION_OPTIONS = ['', 'Dakar', 'Almadies', 'Diamniadio', 'Thiès', 'Rufisque', 'Saly'];

const SURFACE_OPTIONS = [
    { label: 'Superficie', value: '' },
    { label: '≥ 150 m²', value: '150' },
    { label: '≥ 300 m²', value: '300' },
    { label: '≥ 500 m²', value: '500' },
    { label: '≥ 1 000 m²', value: '1000' },
    { label: '≥ 2 500 m²', value: '2500' },
];

const PRICE_OPTIONS = [
    { label: 'Prix', value: '' },
    { label: '≤ 15 M FCFA', value: '15000000' },
    { label: '≤ 35 M FCFA', value: '35000000' },
    { label: '≤ 65 M FCFA', value: '65000000' },
    { label: '≤ 100 M FCFA', value: '100000000' },
];

const initialFilters = { query: '', city: '', surface: '', price: '', showAll: false };

function LandCard({ item }: { item: LandItem }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const favorite = isFavorite(item.id);
    const image = item.imageUrl || item.images?.[0] || '/property-placeholder.svg';
    const surface = item.surface ?? item.sqft;
    const location = [item.neighborhood || item.address, item.city]
        .filter(Boolean)
        .filter((v, idx, arr) => arr.indexOf(v) === idx)
        .slice(0, 2)
        .join(', ');
    const displayTitle = surface
        ? `Terrain de ${surface.toLocaleString('fr-FR')} m²`
        : item.title || 'Terrain à vendre';

    const rawFeatures = item.features || [];
    const landBadges: { label: string; style: 'green' | 'amber' | 'blue' }[] = [];

    for (const f of rawFeatures) {
        const norm = f.trim().toLowerCase();
        if (/titre foncier/i.test(norm) && !landBadges.some((b) => b.label === 'Titre Foncier')) {
            landBadges.push({ label: 'Titre Foncier', style: 'green' });
        } else if (/tf en cours|délibération|bail/i.test(norm)) {
            landBadges.push({ label: f.trim(), style: 'amber' });
        } else if (/viabilis/i.test(norm) && !landBadges.some((b) => b.label === 'Viabilisé')) {
            landBadges.push({ label: 'Viabilisé', style: 'blue' });
        }
    }

    return (
        <article className={hero.landCard}>
            <Link href={`/homes/${item.id}`} className={hero.landLink}>
                <div className={hero.landMedia}>
                    <img src={image} alt={displayTitle} loading="lazy" />
                    {item.featured ? (
                        <span className={hero.badgePremium}>
                            <Star size={12} fill="currentColor" aria-hidden="true" /> Premium
                        </span>
                    ) : item.verified ? (
                        <span className={hero.badgeVerified}>
                            <Check size={12} aria-hidden="true" /> Vérifié
                        </span>
                    ) : null}
                </div>
                <div className={hero.landBody}>
                    {location && (
                        <p className={hero.landLocation}>
                            <MapPin size={13} aria-hidden="true" /> {location}
                        </p>
                    )}
                    <p className={hero.landTitle}>{displayTitle}</p>
                    {item.price != null && (
                        <p className={hero.landPrice}>{item.price.toLocaleString('fr-FR')} FCFA</p>
                    )}
                    {landBadges.length > 0 && (
                        <div className={hero.landTags}>
                            {landBadges.map((b) => (
                                <span
                                    key={b.label}
                                    className={
                                        b.style === 'green'
                                            ? hero.tagGreen
                                            : b.style === 'amber'
                                            ? hero.tagAmber
                                            : hero.tagBlue
                                    }
                                >
                                    {b.label}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </Link>
            <button
                className={hero.favBtn}
                type="button"
                aria-pressed={favorite}
                aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                onClick={() => toggleFavorite(item.id)}
            >
                <Heart size={18} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
        </article>
    );
}

export default function TerrainPage() {
    const [filters, setFilters] = useState(initialFilters);
    const [applied, setApplied] = useState(initialFilters);
    const [advanced, setAdvanced] = useState(false);
    const [category, setCategory] = useState(0);
    const [items, setItems] = useState<LandItem[] | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let current = true;
        const load = async () => {
            setItems(null);
            setError(false);
            try {
                const results: LandItem[] = [];
                let page = 1;
                let pages = 1;
                do {
                    const response = await api.properties.getAll({
                        page,
                        limit: 48,
                        type: 'LAND',
                        transactionType: 'SALE',
                        search: applied.query.trim() || undefined,
                        city: applied.city.trim() || undefined,
                        minSurface: applied.surface ? Number(applied.surface) : undefined,
                        maxPrice: applied.price ? Number(applied.price) : undefined,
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
        return () => {
            current = false;
        };
    }, [applied]);

    const fallbackLands: LandItem[] | null = error
        ? properties
              .filter((item) => item.type === 'Terrain')
              .map((p) => ({
                  id: p.id,
                  title: p.address,
                  address: p.address,
                  city: p.city,
                  price: p.price,
                  surface: p.sqft,
                  sqft: p.sqft,
                  type: p.type,
                  imageUrl: p.imageUrl,
                  features: p.features,
                  description: p.description,
                  featured: p.id === '21' || p.id === '22',
                  verified: true,
              }))
              .filter(
                  (item) =>
                      normalizeSearch([item.address, item.city, item.description].join(' ')).includes(
                          normalizeSearch(applied.query)
                      ) &&
                      normalizeSearch([item.city, item.address].join(' ')).includes(
                          normalizeSearch(applied.city)
                      ) &&
                      (!applied.surface || (item.surface || 0) >= Number(applied.surface)) &&
                      (!applied.price || (item.price || 0) <= Number(applied.price))
              )
        : null;

    const sourceList = error ? fallbackLands : items;
    const visible = sourceList?.filter(
        (item) =>
            CATEGORIES[category].pattern?.test(
                normalizeSearch([item.title, item.description, item.address, ...(item.features || [])].join(' '))
            ) ?? true
    );

    const categoryIcons = [MapPin, Home, Building2, Sprout];
    const hasFilters = category !== 0 || Boolean(applied.query || applied.city || applied.surface || applied.price);
    const displayed = visible;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setApplied({ ...filters });
    }

    function applyQuickFilter(key: 'city' | 'surface' | 'price', value: string) {
        const next = { ...filters, [key]: value };
        setFilters(next);
        setApplied(next);
    }

    return (
        <>
            <header
                className={`${ui.hero} ${hero.banner}`}
                style={{ '--photo': 'url(/images/terrain-noor.png)' } as CSSProperties}
            >
                <div className={ui.wrap}>
                    <div className={hero.plot} aria-hidden="true">
                        <span className={hero.pin} />
                    </div>
                    <span className={hero.eyebrow}>
                        <Layers size={15} /> Terrains au Sénégal
                    </span>
                    <h1 className={hero.headline}>
                        Trouvez le terrain idéal pour <span className={hero.accent}>votre projet</span>.
                    </h1>
                    <ul className={hero.trust}>
                        {['Terrains viabilisés', 'Titres sécurisés', 'Partout au Sénégal'].map((label) => (
                            <li key={label}>
                                <CheckCircle2 size={17} />
                                {label}
                            </li>
                        ))}
                    </ul>
                </div>
            </header>

            <div className={`${ui.wrap} ${ui.body}`}>
                <form className={hero.panel} onSubmit={submit}>
                    <div className={hero.search}>
                        <Search size={21} />
                        <input
                            type="search"
                            aria-label="Adresse, ville ou quartier"
                            placeholder="Adresse, ville, quartier..."
                            value={filters.query}
                            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                        />
                        <button
                            type="button"
                            className={hero.toggle}
                            aria-label="Filtres avancés"
                            aria-expanded={advanced}
                            onClick={() => setAdvanced((v) => !v)}
                        >
                            <SlidersHorizontal size={20} />
                        </button>
                    </div>

                    <div className={hero.filtersRow}>
                        <div className={hero.filterPill}>
                            <MapPin size={15} aria-hidden="true" />
                            <select
                                aria-label="Localisation"
                                value={LOCATION_OPTIONS.includes(filters.city) ? filters.city : ''}
                                onChange={(e) => applyQuickFilter('city', e.target.value)}
                            >
                                <option value="">Localisation</option>
                                {LOCATION_OPTIONS.filter(Boolean).map((loc) => (
                                    <option key={loc} value={loc}>
                                        {loc}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={13} className={hero.pillChevron} aria-hidden="true" />
                        </div>

                        <div className={hero.filterPill}>
                            <Layers size={15} aria-hidden="true" />
                            <select
                                aria-label="Superficie"
                                value={SURFACE_OPTIONS.some((o) => o.value === filters.surface) ? filters.surface : ''}
                                onChange={(e) => applyQuickFilter('surface', e.target.value)}
                            >
                                {SURFACE_OPTIONS.map((opt) => (
                                    <option key={opt.label} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={13} className={hero.pillChevron} aria-hidden="true" />
                        </div>

                        <div className={hero.filterPill}>
                            <Coins size={15} aria-hidden="true" />
                            <select
                                aria-label="Prix"
                                value={PRICE_OPTIONS.some((o) => o.value === filters.price) ? filters.price : ''}
                                onChange={(e) => applyQuickFilter('price', e.target.value)}
                            >
                                {PRICE_OPTIONS.map((opt) => (
                                    <option key={opt.label} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={13} className={hero.pillChevron} aria-hidden="true" />
                        </div>
                    </div>

                    <div className={hero.advancedInputs} hidden={!advanced}>
                        <label>
                            Ville / Zone précise
                            <input
                                aria-label="Filtrer par ville précise"
                                placeholder="Ex. : Almadies, Mbour..."
                                value={filters.city}
                                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                            />
                        </label>
                        <label>
                            Superficie min. (m²)
                            <input
                                type="number"
                                min="0"
                                aria-label="Superficie minimale en m²"
                                placeholder="Ex. : 500"
                                value={filters.surface}
                                onChange={(e) => setFilters({ ...filters, surface: e.target.value })}
                            />
                        </label>
                        <label>
                            Prix max. (FCFA)
                            <input
                                type="number"
                                min="0"
                                aria-label="Prix maximal en FCFA"
                                placeholder="Ex. : 50000000"
                                value={filters.price}
                                onChange={(e) => setFilters({ ...filters, price: e.target.value })}
                            />
                        </label>
                    </div>

                    <button type="submit" className={hero.submit}>
                        <Search size={19} /> Rechercher un terrain
                    </button>
                </form>

                <nav className={hero.categories} aria-label="Types de terrains">
                    {CATEGORIES.map(({ label }, i) => {
                        const Icon = categoryIcons[i];
                        return (
                            <button
                                key={label}
                                type="button"
                                aria-pressed={category === i}
                                onClick={() => setCategory(i)}
                            >
                                <Icon size={23} aria-hidden="true" />
                                <span>{label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className={hero.heading}>
                    <h2>{hasFilters ? 'Résultats' : 'Terrains à la une'}</h2>
                    {hasFilters ? (
                        <button
                            type="button"
                            className={hero.seeAllBtn}
                            onClick={() => {
                                setCategory(0);
                                setFilters(initialFilters);
                                setApplied(initialFilters);
                            }}
                        >
                            Réinitialiser →
                        </button>
                    ) : (
                        <Link href="/search?type=LAND" className={hero.seeAllBtn}>
                            Voir tout →
                        </Link>
                    )}
                </div>

                {error && (
                    <p className={ui.state} role="status">
                        Catalogue en ligne temporairement indisponible · Affichage d&apos;exemples de présentation.{' '}
                        <button className="btn btn-outline" onClick={() => setApplied({ ...applied })}>
                            Réessayer
                        </button>
                    </p>
                )}

                {!visible ? (
                    <p className={ui.state} role="status">
                        Chargement des terrains…
                    </p>
                ) : displayed?.length === 0 ? (
                    <p className={ui.state} role="status">
                        Aucun terrain trouvé pour ces critères.
                    </p>
                ) : (
                    <div className={hero.cards}>
                        {displayed?.map((item) => (
                            <LandCard key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
