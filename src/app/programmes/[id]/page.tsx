'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    Camera,
    CheckCircle2,
    HardHat,
    Lock,
    MapPin,
    ShieldCheck,
    Smartphone,
} from 'lucide-react';
import { calculateSenegalNotaryFees } from '@/lib/noor-intelligence';
import QrPassportMatrix from '@/components/noor/QrPassportMatrix';
import styles from '../programmes.module.css';

interface PublicPlot {
    id: string;
    plotNumber: string;
    building: string;
    floor: string;
    unitType: string;
    surfaceArea: number;
    price: number;
    status: string;
    features: string[];
}

interface ProgrammeDetail {
    id: string;
    name: string;
    description: string;
    location: string;
    city?: string;
    progressPercent: number;
    priceFrom: number;
    coverImage: string;
    developer?: { legalName: string; verified: boolean; rccm?: string; ninea?: string };
    plots: PublicPlot[];
    stages: Array<{ id: string; name: string; status: string; progressPercent: number }>;
    updates: Array<{ id: string; title: string; description?: string; progressPercent: number; createdAt: string; photos: string[] }>;
    passport: { totalScore: number; grade: string; passportCode: string; tenureLabel: string };
}

export default function ProgrammeDetailPage({ params }: { params: { id: string } }) {
    const [programme, setProgramme] = useState<ProgrammeDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedPlotId, setSelectedPlotId] = useState<string>('');
    const [clientName, setClientName] = useState('');
    const [clientEmail, setClientEmail] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'WAVE' | 'ORANGE_MONEY' | 'BANK_TRANSFER'>('WAVE');
    const [coInvestorsCount, setCoInvestorsCount] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [reservationResult, setReservationResult] = useState<any>(null);
    const [escrowReceipt, setEscrowReceipt] = useState<any>(null);
    const [payingEscrow, setPayingEscrow] = useState(false);

    useEffect(() => {
        fetch(`/api/programmes?id=${encodeURIComponent(params.id)}`)
            .then((r) => r.json())
            .then((data) => {
                const found: ProgrammeDetail | undefined = data.programmes?.[0];
                if (found) {
                    setProgramme(found);
                    const firstAvail = found.plots.find((pl) => pl.status === 'AVAILABLE') || found.plots[0];
                    if (firstAvail) setSelectedPlotId(firstAvail.id);
                }
            })
            .finally(() => setLoading(false));
    }, [params.id]);

    const selectedPlot = useMemo(
        () => programme?.plots.find((pl) => pl.id === selectedPlotId) || programme?.plots[0] || null,
        [programme, selectedPlotId],
    );

    const closingFees = useMemo(
        () => calculateSenegalNotaryFees(selectedPlot?.price || programme?.priceFrom || 0, true),
        [selectedPlot, programme],
    );

    async function handleReserve(e: React.FormEvent) {
        e.preventDefault();
        if (!programme) return;
        setErrorMsg('');
        setSubmitting(true);
        try {
            const res = await fetch('/api/programmes/reserve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    projectId: programme.id,
                    plotId: selectedPlot?.id,
                    clientName,
                    clientEmail,
                    clientPhone,
                    operationType: 'SALE',
                    amount: selectedPlot?.price || programme.priceFrom,
                    paymentMethod,
                    coInvestorsCount,
                }),
            });
            const data = await res.json();
            if (!data.success) {
                setErrorMsg(data.error || 'Impossible de finaliser la réservation.');
            } else {
                setReservationResult(data.reservation);
            }
        } catch {
            setErrorMsg('Erreur réseau lors de la réservation.');
        } finally {
            setSubmitting(false);
        }
    }

    async function handleEscrowDeposit() {
        if (!reservationResult) return;
        setPayingEscrow(true);
        setErrorMsg('');
        try {
            const res = await fetch('/api/programmes/escrow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reference: reservationResult.reference,
                    milestone: 'Acompte Réservation Séquestre (10%)',
                    method: paymentMethod,
                    phone: clientPhone || '+221770000000',
                    amount: reservationResult.depositAmount,
                }),
            });
            const data = await res.json();
            if (data.success) {
                setEscrowReceipt(data.receipt);
            } else {
                setErrorMsg(data.error || 'Erreur paiement séquestre.');
            }
        } finally {
            setPayingEscrow(false);
        }
    }

    if (loading) {
        return (
            <div className={styles.page} style={{ paddingTop: 40 }}>
                <div className={styles.wrap}>Chargement du plan interactif…</div>
            </div>
        );
    }

    if (!programme) {
        return (
            <div className={styles.page} style={{ paddingTop: 40 }}>
                <div className={styles.wrap}>
                    <p>Programme introuvable.</p>
                    <Link href="/programmes" className={styles.primaryBtn}>Retour aux programmes</Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <header className={styles.banner}>
                <div className={styles.wrap}>
                    <Link href="/programmes" style={{ color: '#f4c44e', textDecoration: 'none', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                        <ArrowLeft size={16} aria-hidden="true" />
                        <span>Tous les programmes</span>
                    </Link>
                    <h1>{programme.name}</h1>
                    <p className={styles.lead}>
                        <MapPin size={15} style={{ verticalAlign: '-2px', marginRight: 5 }} aria-hidden="true" />
                        {programme.location} · Promoteur : <strong>{programme.developer?.legalName || 'Certifié NOOR IMMO'}</strong>
                        {' · '}Avancement travaux : <strong>{programme.progressPercent}%</strong>
                    </p>
                </div>
            </header>

            <main className={styles.wrap}>
                <div className={styles.detailLayout}>
                    {/* LEFT: INTERACTIVE MASTERPLAN + CONSTRUCTION LOG */}
                    <div style={{ display: 'grid', gap: 20 }}>
                        <section className={styles.box} aria-labelledby="masterplan-heading">
                            <h2 id="masterplan-heading" style={{ margin: '0 0 10px', fontSize: '1.2rem', fontWeight: 800, color: '#0f2a4a' }}>
                                Plan des Lots &amp; Disponibilités en Temps Réel
                            </h2>
                            <div className={styles.legend}>
                                <span className={styles.legendItem}><span className={styles.dotAvail} /> Disponible (cliquable)</span>
                                <span className={styles.legendItem}><span className={styles.dotRes} /> Option / Réservé</span>
                                <span className={styles.legendItem}><span className={styles.dotSold} /> Vendu</span>
                            </div>

                            {programme.plots.length === 0 ? (
                                <p style={{ color: '#475569' }}>Les lots de ce programme seront publiés prochainement.</p>
                            ) : (
                                <div className={styles.lotMapGrid}>
                                    {programme.plots.map((lot) => {
                                        const isAvail = lot.status === 'AVAILABLE';
                                        const isSelected = selectedPlot?.id === lot.id;
                                        return (
                                            <button
                                                key={lot.id}
                                                type="button"
                                                disabled={!isAvail}
                                                onClick={() => isAvail && setSelectedPlotId(lot.id)}
                                                className={`${styles.lotTile} ${
                                                    isAvail
                                                        ? styles.lotTileAvail
                                                        : lot.status === 'RESERVED'
                                                            ? styles.lotTileRes
                                                            : styles.lotTileSold
                                                } ${isSelected ? styles.lotTileSelected : ''}`}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <strong style={{ color: '#0f2a4a', fontSize: '0.96rem' }}>Lot {lot.plotNumber}</strong>
                                                    <span style={{ fontSize: '0.68rem', fontWeight: 800, color: isAvail ? '#15803d' : '#64748b' }}>
                                                        {isAvail ? 'LIBRE' : lot.status === 'RESERVED' ? 'RÉSERVÉ' : 'VENDU'}
                                                    </span>
                                                </div>
                                                <span style={{ fontSize: '0.76rem', color: '#475569' }}>
                                                    {lot.unitType} · {lot.surfaceArea} m²
                                                </span>
                                                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                                                    {lot.building} · {lot.floor}
                                                </span>
                                                <strong style={{ fontSize: '0.8rem', color: '#0f2a4a', marginTop: 2 }}>
                                                    {(lot.price / 1_000_000).toFixed(1)} M FCFA
                                                </strong>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* PASSPORT SUMMARY */}
                        <section className={styles.box} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#166534', fontWeight: 800, fontSize: '0.86rem' }}>
                                    <ShieldCheck size={17} aria-hidden="true" />
                                    <span>Passeport Foncier Vérifié · {programme.passport.totalScore}/100</span>
                                </div>
                                <p style={{ margin: '6px 0 10px', fontSize: '0.86rem', color: '#475569' }}>
                                    {programme.passport.tenureLabel} · RCCM &amp; Permis audités par NOOR IMMO.
                                </p>
                                <Link href={`/passeport/${programme.id}?title=${encodeURIComponent(programme.name)}&city=${encodeURIComponent(programme.location)}`} className={styles.primaryBtn}>
                                    Ouvrir le Certificat Foncier
                                </Link>
                            </div>
                            <QrPassportMatrix value={programme.passport.passportCode} size={86} />
                        </section>

                        {/* CONSTRUCTION STAGES */}
                        <section className={styles.box}>
                            <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 800, color: '#0f2a4a', display: 'flex', alignItems: 'center', gap: 7 }}>
                                <HardHat size={18} color="#eab308" aria-hidden="true" />
                                <span>Suivi Chantier &amp; Libération du Séquestre</span>
                            </h3>
                            <div style={{ display: 'grid', gap: 8 }}>
                                {programme.stages.map((st) => (
                                    <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f2a4a' }}>{st.name}</span>
                                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: st.status === 'COMPLETED' ? '#166534' : '#854d0e' }}>
                                            {st.progressPercent} % · {st.status === 'COMPLETED' ? 'Validé' : st.status === 'IN_PROGRESS' ? 'En cours' : 'À venir'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            {programme.updates.length > 0 && (
                                <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Camera size={14} aria-hidden="true" /> Dernières preuves photo publiées par le promoteur
                                    </div>
                                    {programme.updates.slice(0, 2).map((u) => (
                                        <div key={u.id} style={{ padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                            <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#0f2a4a' }}>{u.title} ({u.progressPercent} %)</div>
                                            {u.description && <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#475569' }}>{u.description}</p>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* RIGHT: RESERVATION 48H + WAVE/ORANGE MONEY ESCROW */}
                    <aside className={styles.box} aria-labelledby="reserve-heading">
                        <h2 id="reserve-heading" style={{ margin: '0 0 6px', fontSize: '1.18rem', fontWeight: 800, color: '#0f2a4a' }}>
                            {selectedPlot ? `Bloquer le Lot ${selectedPlot.plotNumber} (Option 48 h)` : 'Réserver sur ce programme'}
                        </h2>
                        {selectedPlot && (
                            <p style={{ margin: '0 0 14px', fontSize: '0.86rem', color: '#475569' }}>
                                {selectedPlot.unitType} · {selectedPlot.surfaceArea} m² · {selectedPlot.building} ({selectedPlot.floor})
                            </p>
                        )}

                        <div style={{ padding: 12, borderRadius: 14, background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 4 }}>
                                <span>Prix promoteur</span>
                                <strong>{closingFees.netPrice.toLocaleString('fr-FR')} FCFA</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 4 }}>
                                <span>Frais notariés &amp; DGID estimés (VEFA)</span>
                                <span>+{closingFees.totalClosingFees.toLocaleString('fr-FR')} FCFA</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 900, color: '#0f2a4a', paddingTop: 6, borderTop: '1px solid #e2e8f0' }}>
                                <span>Total Clé en Main</span>
                                <span>{closingFees.totalAllInPrice.toLocaleString('fr-FR')} FCFA</span>
                            </div>
                        </div>

                        {reservationResult ? (
                            <div style={{ display: 'grid', gap: 12 }}>
                                <div style={{ padding: 14, borderRadius: 14, background: '#dcfce7', border: '1px solid #86efac', color: '#14532d' }}>
                                    <div style={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <CheckCircle2 size={18} aria-hidden="true" />
                                        <span>Option enregistrée : {reservationResult.reference}</span>
                                    </div>
                                    <p style={{ margin: '6px 0 0', fontSize: '0.82rem' }}>
                                        Votre demande est transmise au promoteur dans son Espace Promoteur. Acompte séquestre suggéré (10 %) :
                                        <strong> {reservationResult.depositAmount.toLocaleString('fr-FR')} FCFA</strong>.
                                    </p>
                                </div>

                                <div style={{ padding: 12, borderRadius: 14, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                    <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#0f2a4a', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Lock size={15} aria-hidden="true" /> Échéancier Séquestre Protégé
                                    </div>
                                    {reservationResult.escrowSchedule?.map((step: any) => (
                                        <div key={step.stage} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '5px 0', borderBottom: '1px solid #eef2f7' }}>
                                            <span>{step.stage} ({step.percent}%)</span>
                                            <strong>{step.amount.toLocaleString('fr-FR')} FCFA</strong>
                                        </div>
                                    ))}
                                </div>

                                {!escrowReceipt ? (
                                    <button
                                        type="button"
                                        className={styles.goldBtn}
                                        disabled={payingEscrow}
                                        onClick={handleEscrowDeposit}
                                    >
                                        <Smartphone size={17} aria-hidden="true" />
                                        <span>{payingEscrow ? 'Validation séquestre…' : `Déposer l’acompte (${paymentMethod})`}</span>
                                    </button>
                                ) : (
                                    <div style={{ padding: 14, borderRadius: 14, background: '#fffbeb', border: '1px solid #f4c44e', color: '#071e38' }}>
                                        <div style={{ fontWeight: 900 }}>Quittance Séquestre : {escrowReceipt.receiptNumber}</div>
                                        <div style={{ fontSize: '0.8rem', marginTop: 4 }}>
                                            {escrowReceipt.amount.toLocaleString('fr-FR')} FCFA sécurisés via {escrowReceipt.method} · {escrowReceipt.escrowAccount}
                                        </div>
                                    </div>
                                )}

                                <Link
                                    href={`/dashboard?ref=${encodeURIComponent(reservationResult.reference)}`}
                                    className={styles.primaryBtn}
                                >
                                    Suivre mon dossier &amp; chantier dans Mon Espace
                                </Link>
                            </div>
                        ) : (
                            <form className={styles.formGrid} onSubmit={handleReserve}>
                                <input
                                    className={styles.input}
                                    placeholder="Nom et prénom complet"
                                    required
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                />
                                <input
                                    className={styles.input}
                                    type="email"
                                    placeholder="Adresse e-mail"
                                    required
                                    value={clientEmail}
                                    onChange={(e) => setClientEmail(e.target.value)}
                                />
                                <input
                                    className={styles.input}
                                    placeholder="Téléphone (Wave / WhatsApp : +221...)"
                                    required
                                    value={clientPhone}
                                    onChange={(e) => setClientPhone(e.target.value)}
                                />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                    <select
                                        className={styles.input}
                                        aria-label="Moyen de séquestre"
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                                    >
                                        <option value="WAVE">Wave Sénégal</option>
                                        <option value="ORANGE_MONEY">Orange Money</option>
                                        <option value="BANK_TRANSFER">Virement Séquestre</option>
                                    </select>
                                    <select
                                        className={styles.input}
                                        aria-label="Nombre de co-acquéreurs"
                                        value={coInvestorsCount}
                                        onChange={(e) => setCoInvestorsCount(Number(e.target.value))}
                                    >
                                        <option value={1}>Achat individuel</option>
                                        <option value={2}>Co-achat (2 parts)</option>
                                        <option value={3}>Co-achat (3 parts)</option>
                                        <option value={4}>Co-achat Diaspora (4)</option>
                                    </select>
                                </div>

                                {errorMsg && (
                                    <p role="alert" style={{ margin: 0, color: '#b91c1c', fontSize: '0.84rem', fontWeight: 700 }}>
                                        {errorMsg}
                                    </p>
                                )}

                                <button type="submit" className={styles.goldBtn} disabled={submitting}>
                                    <Lock size={16} aria-hidden="true" />
                                    <span>{submitting ? 'Enregistrement…' : 'Bloquer ce lot 48 h'}</span>
                                </button>
                            </form>
                        )}
                    </aside>
                </div>
            </main>
        </div>
    );
}
