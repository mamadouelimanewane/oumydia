'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, MapPin, Search, ShieldCheck } from 'lucide-react';
import styles from './programmes.module.css';

interface ProgrammeSummary {
    id: string;
    name: string;
    description: string;
    category: string;
    subType?: string | null;
    location: string;
    city?: string | null;
    progressPercent: number;
    priceFrom: number;
    surfaceRange?: string | null;
    unitTypesSummary?: string | null;
    coverImage: string;
    verified: boolean;
    plots: Array<{ id: string; status: string }>;
    passport: { totalScore: number; passportCode: string };
    developer?: { legalName: string; verified: boolean };
}

export default function ProgrammesPage() {
    const [programmes, setProgrammes] = useState<ProgrammeSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [cityFilter, setCityFilter] = useState('ALL');

    useEffect(() => {
        fetch('/api/programmes')
            .then((r) => r.json())
            .then((data) => {
                if (data.success && Array.isArray(data.programmes)) {
                    setProgrammes(data.programmes);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return programmes.filter((p) => {
            if (cityFilter !== 'ALL' && !(p.location || p.city || '').toLowerCase().includes(cityFilter.toLowerCase())) {
                return false;
            }
            if (!q) return true;
            return [p.name, p.location, p.description, p.subType || ''].join(' ').toLowerCase().includes(q);
        });
    }, [programmes, query, cityFilter]);

    return (
        <div className={styles.page}>
            <header className={styles.banner}>
                <div className={styles.wrap}>
                    <span className={styles.eyebrow}>
                        <Building2 size={14} aria-hidden="true" />
                        <span>Programmes Neufs &amp; Plan des Lots Live</span>
                    </span>
                    <h1>
                        Réservez votre lot en direct sur <span className={styles.accent}>plan interactif</span>
                    </h1>
                    <p className={styles.lead}>
                        Programmes immobiliers et lotissements vérifiés au Sénégal avec Passeport Foncier NOOR,
                        suivi chantier photo/vidéo et séquestre par paliers.
                    </p>
                </div>
            </header>

            <main className={styles.wrap}>
                <div className={styles.searchBar}>
                    <div className={styles.searchInputWrap}>
                        <Search size={18} color="#0f2a4a" aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Rechercher un programme ou lotissement"
                            placeholder="Rechercher un programme, Almadies, Diamniadio, Saly..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <select
                        className={styles.input}
                        style={{ width: 'auto', minWidth: 160 }}
                        aria-label="Filtrer par ville"
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                    >
                        <option value="ALL">Toutes les zones</option>
                        <option value="Dakar">Dakar</option>
                        <option value="Almadies">Almadies / Ngor</option>
                        <option value="Tivaouane">Tivaouane Peulh</option>
                        <option value="Diamniadio">Diamniadio</option>
                    </select>
                </div>

                {loading ? (
                    <p style={{ marginTop: 28, color: '#475569' }}>Chargement des programmes vérifiés…</p>
                ) : (
                    <div className={styles.grid}>
                        {filtered.map((prog) => {
                            const availableCount = prog.plots.filter((pl) => pl.status === 'AVAILABLE').length;
                            return (
                                <article key={prog.id} className={styles.card}>
                                    <div className={styles.cardMedia}>
                                        <img src={prog.coverImage || '/images/guide-achat-villa.jpg'} alt={prog.name} />
                                        <span className={styles.trustChip}>
                                            <ShieldCheck size={13} aria-hidden="true" />
                                            <span>Passeport {prog.passport.totalScore}/100</span>
                                        </span>
                                    </div>
                                    <div className={styles.cardBody}>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#854d0e', background: '#fef3c7', padding: '3px 9px', borderRadius: 999 }}>
                                                    {prog.subType || 'Programme'}
                                                </span>
                                                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#15803d', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                                    <CheckCircle2 size={13} aria-hidden="true" />
                                                    <span>{availableCount} lot{availableCount > 1 ? 's' : ''} libre{availableCount > 1 ? 's' : ''}</span>
                                                </span>
                                            </div>
                                            <h2 className={styles.cardTitle}>{prog.name}</h2>
                                            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <MapPin size={14} aria-hidden="true" />
                                                <span>{prog.location}</span>
                                            </p>
                                        </div>

                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, color: '#0f2a4a', marginBottom: 5 }}>
                                                <span>Avancement chantier</span>
                                                <span>{prog.progressPercent} %</span>
                                            </div>
                                            <div className={styles.progressTrack}>
                                                <div className={styles.progressFill} style={{ width: `${prog.progressPercent}%` }} />
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid #f1f5f9' }}>
                                            <div>
                                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>À partir de</div>
                                                <div style={{ fontWeight: 900, color: '#0f2a4a', fontSize: '1rem' }}>
                                                    {prog.priceFrom.toLocaleString('fr-FR')} FCFA
                                                </div>
                                            </div>
                                            <Link href={`/programmes/${prog.id}`} className={styles.primaryBtn}>
                                                <span>Plan des lots</span>
                                                <ArrowRight size={15} aria-hidden="true" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
