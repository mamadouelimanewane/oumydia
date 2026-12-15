'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    BookOpen,
    Building2,
    CheckCircle2,
    Clock,
    Coins,
    FileText,
    Home,
    KeyRound,
    MapPinned,
    RotateCcw,
    Scale,
    Search,
    ShieldCheck,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import ShareGuide from '@/app/guides/GuideShareButton';
import { categories, guides, normalizeSearch } from '@/lib/guide-directory';
import styles from './guides.module.css';

const CATEGORY_ICONS = [
    Home,        // 0: Achat
    KeyRound,    // 1: Location
    Coins,       // 2: Investissement
    FileText,    // 3: Procédures et démarches
    Scale,       // 4: Droit immobilier
    MapPinned,   // 5: Foncier et terrain
    Building2,   // 6: Construction et BTP
    ShieldCheck, // 7: Conseils pratiques
];

type DurationFilter = 'all' | 'short' | 'deep';

export default function GuidesPage() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<number | null>(null);
    const [duration, setDuration] = useState<DurationFilter>('all');
    const [showFilters, setShowFilters] = useState(false);

    const hasActiveFilter = query.trim().length > 0 || category !== null || duration !== 'all';

    const results = useMemo(() => {
        const needle = normalizeSearch(query);
        return guides.filter((guide) => {
            if (category !== null && guide.category !== category) return false;
            if (duration === 'short' && guide.minutes > 10) return false;
            if (duration === 'deep' && guide.minutes <= 10) return false;
            if (!needle) return true;

            const haystack = normalizeSearch(
                [guide.title, guide.description, guide.legalRef, categories[guide.category]].join(' '),
            );
            return haystack.includes(needle);
        });
    }, [query, category, duration]);

    const resetFilters = () => {
        setQuery('');
        setCategory(null);
        setDuration('all');
    };

    return (
        <div className={styles.page}>
            <header
                className={styles.banner}
                style={{ '--photo': 'url(/images/hero-dakar.png)' } as CSSProperties}
            >
                <div className={`${styles.wrap} ${styles.bannerGrid}`}>
                    <div className={styles.heroCopy}>
                        <span className={styles.eyebrow}>
                            <BookOpen size={13} aria-hidden="true" />
                            <span>Guides immobiliers</span>
                        </span>

                        <h1>
                            Guides de l’immobilier au <span className={styles.accent}>Sénégal</span>
                        </h1>

                        <p className={styles.lead}>
                            Tout ce que vous devez savoir pour acheter, vendre, louer ou investir en toute sérénité.
                        </p>

                        <div className={styles.legalHeadline}>
                            <CheckCircle2 size={15} aria-hidden="true" />
                            <span>Conformes à la législation sénégalaise</span>
                        </div>

                        <ul className={styles.legalPills} aria-label="Références juridiques">
                            <li>
                                <CheckCircle2 size={12} aria-hidden="true" />
                                <span>OHADA</span>
                            </li>
                            <li>
                                <CheckCircle2 size={12} aria-hidden="true" />
                                <span>UEMOA</span>
                            </li>
                            <li>
                                <CheckCircle2 size={12} aria-hidden="true" />
                                <span>Code Civil</span>
                            </li>
                        </ul>
                    </div>

                    <div className={styles.booksStage} aria-hidden="true">
                        <div className={styles.bookStack}>
                            <div className={styles.flagPole}>
                                <span className={styles.pole} />
                                <div className={styles.flag}>
                                    <span className={styles.flagGreen} />
                                    <span className={styles.flagYellow}>★</span>
                                    <span className={styles.flagRed} />
                                </div>
                            </div>
                            <div className={`${styles.bookSpine} ${styles.bookCream}`}>Droit immobilier</div>
                            <div className={`${styles.bookSpine} ${styles.bookGold}`}>Achat &amp; Vente</div>
                            <div className={`${styles.bookSpine} ${styles.bookBlue}`}>Location</div>
                            <div className={`${styles.bookSpine} ${styles.bookNavy}`}>Investissement</div>
                        </div>
                    </div>
                </div>
            </header>

            <main className={`${styles.wrap} ${styles.body}`}>
                <form
                    className={styles.panel}
                    role="search"
                    aria-label="Rechercher dans les guides immobiliers"
                    onSubmit={(e) => e.preventDefault()}
                >
                    <div className={styles.searchRow}>
                        <label className={styles.inputWrap}>
                            <Search size={18} className={styles.searchIcon} aria-hidden="true" />
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                aria-label="Rechercher un guide, un thème ou une procédure"
                                placeholder="Rechercher un guide, thème ou procédure..."
                                className={styles.searchInput}
                            />
                            {query && (
                                <button
                                    type="button"
                                    className={styles.clearBtn}
                                    onClick={() => setQuery('')}
                                    aria-label="Effacer la recherche"
                                >
                                    <X size={13} aria-hidden="true" />
                                </button>
                            )}
                        </label>

                        <button
                            type="button"
                            className={styles.filterToggle}
                            onClick={() => setShowFilters((prev) => !prev)}
                            aria-expanded={showFilters}
                            aria-label="Filtrer par durée ou réinitialiser"
                        >
                            <SlidersHorizontal size={18} aria-hidden="true" />
                        </button>
                    </div>

                    {showFilters && (
                        <div className={styles.filterDrawer}>
                            <div className={styles.durationGroup} role="group" aria-label="Durée de lecture">
                                <button
                                    type="button"
                                    className={styles.durationChip}
                                    aria-pressed={duration === 'all'}
                                    onClick={() => setDuration('all')}
                                >
                                    Toutes durées
                                </button>
                                <button
                                    type="button"
                                    className={styles.durationChip}
                                    aria-pressed={duration === 'short'}
                                    onClick={() => setDuration('short')}
                                >
                                    Lecture rapide (&le; 10 min)
                                </button>
                                <button
                                    type="button"
                                    className={styles.durationChip}
                                    aria-pressed={duration === 'deep'}
                                    onClick={() => setDuration('deep')}
                                >
                                    Dossiers complets (&gt; 10 min)
                                </button>
                            </div>

                            {hasActiveFilter && (
                                <button type="button" className={styles.resetChip} onClick={resetFilters}>
                                    <RotateCcw size={13} aria-hidden="true" />
                                    <span>Réinitialiser</span>
                                </button>
                            )}
                        </div>
                    )}
                </form>

                <section className={styles.section} aria-labelledby="themes-heading">
                    <div className={styles.sectionHead}>
                        <h2 id="themes-heading" className={styles.sectionTitle}>
                            Nos guides par thématique
                        </h2>
                        {category !== null && (
                            <button
                                type="button"
                                className={styles.seeAll}
                                onClick={() => setCategory(null)}
                            >
                                Tous les guides <ArrowRight size={14} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <nav className={styles.themeGrid} aria-label="Catégories des guides">
                        {categories.map((label, i) => {
                            const Icon = CATEGORY_ICONS[i] || BookOpen;
                            const active = category === i;
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    className={styles.themeBtn}
                                    aria-pressed={active}
                                    onClick={() => setCategory(active ? null : i)}
                                >
                                    <span className={styles.themeIconBox}>
                                        <Icon size={24} strokeWidth={1.85} aria-hidden="true" />
                                    </span>
                                    <span className={styles.themeLabel}>{label}</span>
                                </button>
                            );
                        })}
                    </nav>
                </section>

                <section className={styles.section} aria-labelledby="featured-heading">
                    <div className={styles.sectionHead}>
                        <h2 id="featured-heading" className={styles.sectionTitle}>
                            {hasActiveFilter ? 'Guides correspondants' : 'Guides à la une'}
                        </h2>
                        <button
                            type="button"
                            className={styles.seeAll}
                            onClick={resetFilters}
                        >
                            <span>Voir tout</span>
                            <ArrowRight size={14} aria-hidden="true" />
                        </button>
                    </div>

                    {hasActiveFilter && (
                        <div className={styles.activeBar} role="status">
                            <span>
                                <strong>{results.length}</strong> guide{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
                                {category !== null ? ` · ${categories[category]}` : ''}
                            </span>
                            <button type="button" className={styles.resetChip} onClick={resetFilters}>
                                <RotateCcw size={12} aria-hidden="true" />
                                <span>Tout afficher</span>
                            </button>
                        </div>
                    )}

                    {results.length === 0 ? (
                        <div className={styles.emptyState} role="status">
                            <h3>Aucun guide trouvé</h3>
                            <p>Essayez un autre mot-clé (« titre foncier », « bail », « notaire ») ou réinitialisez les filtres.</p>
                            <button type="button" className={styles.resetChip} onClick={resetFilters}>
                                <RotateCcw size={13} aria-hidden="true" />
                                <span>Voir tous les guides</span>
                            </button>
                        </div>
                    ) : (
                        <div className={styles.cardsGrid}>
                            {results.map((guide) => (
                                <article className={styles.guideCard} key={guide.id}>
                                    <div className={styles.mediaBox}>
                                        <img src={guide.image} alt={guide.title} loading="lazy" />
                                    </div>
                                    <div className={styles.cardBody}>
                                        <div>
                                            <div className={styles.cardMeta}>
                                                <span className={styles.catBadge}>{categories[guide.category]}</span>
                                                <span className={styles.readBadge}>
                                                    <Clock size={12} aria-hidden="true" />
                                                    <span>{guide.readTime}</span>
                                                </span>
                                            </div>
                                            <h3 className={styles.cardTitle}>{guide.title}</h3>
                                            <p className={styles.cardDesc}>{guide.description}</p>
                                        </div>

                                        <div className={styles.cardActions}>
                                            <Link className={styles.readLink} href={`/guides/${guide.id}`}>
                                                <span>Lire le guide</span>
                                                <ArrowRight size={14} aria-hidden="true" />
                                            </Link>
                                            <ShareGuide
                                                href={`/guides/${guide.id}`}
                                                title={guide.title}
                                                className={styles.shareBtn}
                                                compact
                                            />
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
