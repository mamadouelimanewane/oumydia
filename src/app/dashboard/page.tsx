'use client';

import Link from 'next/link';
import { CheckCircle2, HardHat, Heart, Lock, Search, ShieldCheck, Smartphone } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import PropertyCard from '@/components/PropertyCard';
import { api } from '@/lib/api-client';
import { properties as staticProperties, rentalProperties as staticRentals } from '@/lib/data';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function ClientDossierTracker() {
    const searchParams = useSearchParams();
    const [refInput, setRefInput] = useState(searchParams.get('ref') || '');
    const [dossier, setDossier] = useState<any>(null);
    const [loadingDossier, setLoadingDossier] = useState(false);
    const [dossierError, setDossierError] = useState('');
    const [method, setMethod] = useState<'WAVE' | 'ORANGE_MONEY' | 'BANK_TRANSFER'>('WAVE');
    const [phone, setPhone] = useState('+221 77 000 00 00');
    const [receipt, setReceipt] = useState<any>(null);
    const [paying, setPaying] = useState(false);

    async function lookupDossier(reference: string) {
        const clean = reference.trim();
        if (!clean) return;
        setLoadingDossier(true);
        setDossierError('');
        setReceipt(null);
        try {
            const res = await fetch(`/api/programmes/reserve?ref=${encodeURIComponent(clean)}`);
            const data = await res.json();
            if (data.success) {
                setDossier(data.dossier);
            } else {
                setDossier(null);
                setDossierError(data.error || 'Dossier introuvable.');
            }
        } catch {
            setDossierError('Impossible de vérifier le dossier pour le moment.');
        } finally {
            setLoadingDossier(false);
        }
    }

    useEffect(() => {
        const initialRef = searchParams.get('ref');
        if (initialRef) {
            setRefInput(initialRef);
            lookupDossier(initialRef);
        }
    }, [searchParams]);

    async function handlePayEscrow(stageTitle: string, amount: number) {
        if (!dossier) return;
        setPaying(true);
        try {
            const res = await fetch('/api/programmes/escrow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reference: dossier.reference,
                    milestone: stageTitle,
                    method,
                    phone,
                    amount,
                }),
            });
            const data = await res.json();
            if (data.success) setReceipt(data.receipt);
            else setDossierError(data.error || 'Erreur paiement.');
        } finally {
            setPaying(false);
        }
    }

    return (
        <section
            aria-labelledby="escrow-tracker-heading"
            style={{
                marginTop: 32,
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 20,
                padding: 'clamp(16px, 3vw, 24px)',
                boxShadow: '0 8px 24px rgba(7, 30, 56, 0.06)',
            }}
        >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div>
                    <h2 id="escrow-tracker-heading" style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f2a4a', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ShieldCheck size={22} color="#eab308" aria-hidden="true" />
                        <span>Suivi Réservation, Séquestre &amp; Chantier</span>
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#475569' }}>
                        Saisissez votre référence (ex. <code>RES-2026-001</code> ou <code>RES-WEB-...</code>) pour suivre l&apos;avancement des travaux et payer vos paliers Wave / Orange Money.
                    </p>
                </div>
                <Link href="/programmes" className="btn btn-outline">Explorer les programmes</Link>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    lookupDossier(refInput);
                }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}
            >
                <div style={{ flex: '1 1 240px', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 12, border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                    <Search size={17} color="#0f2a4a" aria-hidden="true" />
                    <input
                        type="text"
                        aria-label="Référence de réservation"
                        placeholder="Référence dossier (ex. RES-2026-001)"
                        value={refInput}
                        onChange={(e) => setRefInput(e.target.value)}
                        style={{ width: '100%', border: 0, background: 'transparent', outline: 'none' }}
                    />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loadingDossier}>
                    {loadingDossier ? 'Recherche…' : 'Consulter mon dossier'}
                </button>
            </form>

            {dossierError && (
                <p role="alert" style={{ color: '#b91c1c', fontWeight: 700, fontSize: '0.86rem' }}>{dossierError}</p>
            )}

            {dossier && (
                <div style={{ display: 'grid', gap: 14 }}>
                    <div style={{ padding: 14, borderRadius: 14, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
                        <div>
                            <div style={{ fontWeight: 900, color: '#0f2a4a', fontSize: '1rem' }}>{dossier.projectName} ({dossier.reference})</div>
                            <div style={{ fontSize: '0.84rem', color: '#475569' }}>
                                {dossier.projectLocation} · Statut : <strong>{dossier.status}</strong> · Chantier : <strong>{dossier.progressPercent}%</strong>
                            </div>
                        </div>
                        <div style={{ fontWeight: 900, color: '#0f2a4a', fontSize: '1.05rem' }}>
                            {Number(dossier.amount || 0).toLocaleString('fr-FR')} FCFA
                        </div>
                    </div>

                    <div style={{ display: 'grid', gap: 8 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f2a4a', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Lock size={15} aria-hidden="true" /> Paliers Séquestre Digital
                        </div>
                        {dossier.escrowSchedule?.map((st: any) => (
                            <div key={st.stage} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#0f2a4a' }}>{st.stage} ({st.percent}%)</div>
                                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{st.amount.toLocaleString('fr-FR')} FCFA · {st.status}</div>
                                </div>
                                {st.status !== 'LOCKED' && (
                                    <button
                                        type="button"
                                        className="btn btn-outline"
                                        disabled={paying}
                                        onClick={() => handlePayEscrow(st.stage, st.amount)}
                                    >
                                        <Smartphone size={14} aria-hidden="true" /> Payer ({method})
                                    </button>
                                )}
                            </div>
                        ))}

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                            <select value={method} onChange={(e) => setMethod(e.target.value as any)} aria-label="Mode de paiement séquestre" style={{ padding: '7px 10px', borderRadius: 10, border: '1px solid #cbd5e1' }}>
                                <option value="WAVE">Wave Sénégal</option>
                                <option value="ORANGE_MONEY">Orange Money</option>
                                <option value="BANK_TRANSFER">Virement bancaire</option>
                            </select>
                            <input value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Téléphone Mobile Money" style={{ padding: '7px 10px', borderRadius: 10, border: '1px solid #cbd5e1' }} />
                        </div>
                    </div>

                    {receipt && (
                        <div style={{ padding: 14, borderRadius: 14, background: '#dcfce7', border: '1px solid #86efac', color: '#14532d', fontWeight: 700, fontSize: '0.86rem' }}>
                            <CheckCircle2 size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} aria-hidden="true" />
                            Quittance Séquestre : {receipt.receiptNumber} · {receipt.amount.toLocaleString('fr-FR')} FCFA déposés via {receipt.method}.
                        </div>
                    )}

                    {dossier.updates?.length > 0 && (
                        <div style={{ display: 'grid', gap: 8 }}>
                            <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f2a4a', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <HardHat size={15} aria-hidden="true" /> Preuves chantier publiées par le promoteur
                            </div>
                            {dossier.updates.map((u: any) => (
                                <div key={u.id} style={{ padding: 10, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{u.title} ({u.progressPercent}%)</div>
                                    {u.description && <div style={{ fontSize: '0.8rem', color: '#475569' }}>{u.description}</div>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default function DashboardPage() {
    const { user } = useAuth();
    const { favorites } = useFavorites();
    const [savedProperties, setSavedProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchFavorites = async () => {
            if (favorites.length === 0) {
                setSavedProperties([]);
                return;
            }

            setLoading(true);
            try {
                const response = await api.properties.getAll({ ids: favorites.join(',') } as any);
                if (response.success) {
                    setSavedProperties(response.properties);
                }
            } catch {
                const staticMatches = [...staticProperties, ...staticRentals].filter((item) => favorites.includes(item.id));
                setSavedProperties(staticMatches);
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
    }, [favorites]);

    return (
        <div className="container" style={{ padding: 'clamp(20px, 4vw, 40px) 16px' }}>
            <div className="workspace-banner">
                <div>
                    <h1>{user?.role === 'OWNER' ? 'Espace propriétaire' : 'Mon espace'}</h1>
                    <p>{user?.name ? 'Bonjour, ' + user.name : 'Retrouvez vos favoris, réservations et suivi séquestre chantier.'}</p>
                </div>
                {user?.role === 'OWNER' && (
                    <Link className="btn btn-primary" href="/rent/manager/list">Publier une location</Link>
                )}
            </div>
            <section aria-labelledby="favorites-title">
                <div className="metric-grid" style={{ maxWidth: '300px' }}>
                    <div className="metric-card" data-tone="purple">
                        <span className="metric-icon" aria-hidden="true"><Heart size={21} /></span>
                        <dl><dt>Biens enregistrés</dt><dd>{favorites.length}</dd></dl>
                    </div>
                </div>
                <h2 id="favorites-title" style={{ marginBottom: '16px' }}>Mes favoris</h2>

                {loading ? (
                    <p role="status">Chargement des favoris…</p>
                ) : savedProperties.length === 0 ? (
                    <div style={{ padding: '32px 16px', background: 'var(--muted)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                        <p>Vous n’avez pas encore enregistré de bien.</p>
                        <Link href="/search" className="btn btn-primary" style={{ marginTop: '16px' }}>
                            Rechercher un bien
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
                        {savedProperties.map((property) => (
                            <PropertyCard key={property.id} property={property} />
                        ))}
                    </div>
                )}
            </section>

            <Suspense fallback={null}>
                <ClientDossierTracker />
            </Suspense>
        </div>
    );
}
