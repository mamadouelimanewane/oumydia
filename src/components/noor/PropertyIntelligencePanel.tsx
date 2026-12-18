'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    BadgeCheck,
    Calculator,
    CheckCircle2,
    Landmark,
    ShieldCheck,
    TrendingUp,
    Users,
} from 'lucide-react';
import QrPassportMatrix from './QrPassportMatrix';
import {
    SENEGAL_BANK_RATES,
    analyzeListingPrice,
    buildFoncierePassport,
    calculateMonthlyMortgage,
    calculateSenegalNotaryFees,
} from '@/lib/noor-intelligence';
import styles from './noor.module.css';

interface PropertyIntelligencePanelProps {
    property: {
        id: string;
        title: string;
        price: number;
        surface?: number | null;
        city?: string | null;
        address?: string | null;
        neighborhood?: string | null;
        type?: string | null;
        transactionType?: string | null;
        verified?: boolean;
        features?: string[];
    };
}

export default function PropertyIntelligencePanel({ property }: PropertyIntelligencePanelProps) {
    const isRent = property.transactionType === 'RENT';
    const isLand = property.type === 'LAND' || property.type === 'Terrain';
    const locationStr = [property.neighborhood, property.address, property.city].filter(Boolean).join(', ');

    const passport = useMemo(
        () =>
            buildFoncierePassport({
                id: property.id,
                verified: property.verified,
                features: property.features,
                title: property.title,
                city: property.city || 'Dakar',
            }),
        [property],
    );

    const deal = useMemo(
        () =>
            analyzeListingPrice({
                price: property.price,
                surface: property.surface,
                isLand,
                locationText: locationStr,
            }),
        [property.price, property.surface, isLand, locationStr],
    );

    const [vefaRegime, setVefaRegime] = useState(false);
    const [downPercent, setDownPercent] = useState(20);
    const [years, setYears] = useState(15);
    const [selectedBank, setSelectedBank] = useState(0);
    const [coInvestors, setCoInvestors] = useState(1);

    const allIn = useMemo(() => calculateSenegalNotaryFees(property.price, vefaRegime), [property.price, vefaRegime]);
    const bank = SENEGAL_BANK_RATES[selectedBank] || SENEGAL_BANK_RATES[0];
    const downAmount = Math.round((allIn.totalAllInPrice * downPercent) / 100);
    const financed = Math.max(0, allIn.totalAllInPrice - downAmount);
    const monthlyPayment = calculateMonthlyMortgage(financed, bank.rate, years);

    return (
        <div className={styles.cardStack}>
            {/* 1. PASSEPORT FONCIER & QR VERIFIE */}
            <section className={styles.panel} aria-labelledby="passport-heading">
                <div className={styles.panelHeader}>
                    <h2 id="passport-heading" className={styles.panelTitle}>
                        <ShieldCheck size={22} color="#0f2a4a" aria-hidden="true" />
                        <span>Passeport Foncier Vérifié NOOR</span>
                    </h2>
                    <span className={`${styles.scoreBadge} ${passport.totalScore >= 85 ? styles.scoreBadgeGood : ''}`}>
                        <BadgeCheck size={16} aria-hidden="true" />
                        <span>Indice de confiance : {passport.totalScore}/100 ({passport.grade})</span>
                    </span>
                </div>

                <div className={styles.passportGrid}>
                    <div className={styles.pillars}>
                        {passport.pillars.map((pillar) => (
                            <div className={styles.pillarRow} key={pillar.label}>
                                <div className={styles.pillarTop}>
                                    <span>{pillar.label}</span>
                                    <span>{pillar.score}/{pillar.max} pts</span>
                                </div>
                                <div className={styles.pillarBar}>
                                    <div className={styles.pillarFill} style={{ width: `${Math.round((pillar.score / pillar.max) * 100)}%` }} />
                                </div>
                                <p className={styles.pillarDetail}>{pillar.detail}</p>
                            </div>
                        ))}
                    </div>

                    <div className={styles.qrBox}>
                        <QrPassportMatrix value={passport.passportCode} />
                        <span className={styles.qrCode}>{passport.passportCode}</span>
                        <Link
                            href={`/passeport/${encodeURIComponent(property.id)}?score=${passport.totalScore}&title=${encodeURIComponent(property.title)}&city=${encodeURIComponent(property.city || 'Dakar')}&tenure=${encodeURIComponent(passport.tenureLabel)}`}
                            className={styles.linkBtn}
                        >
                            <span>Certificat QR</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* 2. PRIX AU M2 LIVE & INDICE PLUS-VALUE 5 ANS */}
            {!isRent && (
                <section className={styles.panel} aria-labelledby="deal-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="deal-heading" className={styles.panelTitle}>
                            <TrendingUp size={21} color="#0f2a4a" aria-hidden="true" />
                            <span>Analyse Prix du m² &amp; Potentiel 5 ans ({deal.benchmark.zone})</span>
                        </h2>
                        <span className={`${styles.scoreBadge} ${deal.verdict === 'BONNE_AFFAIRE' ? styles.scoreBadgeGood : ''}`}>
                            {deal.verdictLabel}
                        </span>
                    </div>

                    <div className={styles.dealGrid}>
                        <div className={styles.statTile}>
                            <div className={styles.statLabel}>Prix affiché / m²</div>
                            <div className={styles.statValue}>{deal.pricePerSqm.toLocaleString('fr-FR')} FCFA</div>
                        </div>
                        <div className={styles.statTile}>
                            <div className={styles.statLabel}>Moyenne {deal.benchmark.zone}</div>
                            <div className={styles.statValue}>{deal.marketAvgPerSqm.toLocaleString('fr-FR')} FCFA</div>
                        </div>
                        <div className={styles.statTile}>
                            <div className={styles.statLabel}>Plus-value projetée 5 ans</div>
                            <div className={styles.statValue} style={{ color: '#15803d' }}>+{deal.benchmark.appreciation5yPercent} %</div>
                        </div>
                    </div>

                    <p style={{ margin: '0 0 6px', fontSize: '0.85rem', color: '#475569' }}>
                        {deal.benchmark.highlight}
                    </p>
                    <div className={styles.infraList}>
                        {deal.benchmark.infrastructure.map((infra) => (
                            <span className={styles.infraChip} key={infra}>
                                <CheckCircle2 size={12} style={{ marginRight: 4, verticalAlign: '-2px' }} aria-hidden="true" />
                                {infra}
                            </span>
                        ))}
                    </div>
                </section>
            )}

            {/* 3. SIMULATEUR VRAI COUT CLE EN MAIN + BANQUES UEMOA + CO-INVESTISSEMENT */}
            {!isRent && (
                <section className={styles.panel} aria-labelledby="allin-heading">
                    <div className={styles.panelHeader}>
                        <h2 id="allin-heading" className={styles.panelTitle}>
                            <Calculator size={21} color="#0f2a4a" aria-hidden="true" />
                            <span>Vrai Coût Clé en Main &amp; Co-Investissement Diaspora</span>
                        </h2>
                        <button
                            type="button"
                            className={styles.chipBtn}
                            aria-pressed={vefaRegime}
                            onClick={() => setVefaRegime((v) => !v)}
                        >
                            {vefaRegime ? 'Régime Programme Neuf / VEFA actif' : 'Activer régime promoteur (frais réduits)'}
                        </button>
                    </div>

                    <div className={styles.calcGrid}>
                        <div>
                            <div className={styles.feeRow}>
                                <span>Prix net vendeur</span>
                                <strong>{allIn.netPrice.toLocaleString('fr-FR')} FCFA</strong>
                            </div>
                            <div className={styles.feeRow}>
                                <span>Droits d&apos;enregistrement DGID ({vefaRegime ? '1,5 %' : '5 %'})</span>
                                <span>{allIn.registrationTax.toLocaleString('fr-FR')} FCFA</span>
                            </div>
                            <div className={styles.feeRow}>
                                <span>Conservation foncière (1 %)</span>
                                <span>{allIn.conservationFee.toLocaleString('fr-FR')} FCFA</span>
                            </div>
                            <div className={styles.feeRow}>
                                <span>Émoluments notariés + TVA 18 %</span>
                                <span>{(allIn.notaryFeesHT + allIn.notaryVAT).toLocaleString('fr-FR')} FCFA</span>
                            </div>
                            <div className={styles.feeRow}>
                                <span>Timbres &amp; état des droits réels</span>
                                <span>{allIn.stampAndMisc.toLocaleString('fr-FR')} FCFA</span>
                            </div>
                            <div className={styles.feeTotal}>
                                <span>Total Clé en Main (+{allIn.closingPercent} %)</span>
                                <span>{allIn.totalAllInPrice.toLocaleString('fr-FR')} FCFA</span>
                            </div>
                        </div>

                        <div className={styles.controlBox}>
                            <label className={styles.label}>
                                <span><Landmark size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} aria-hidden="true" />Banque UEMOA</span>
                                <span>{bank.rate} % / an</span>
                            </label>
                            <select
                                className={styles.select}
                                aria-label="Banque partenaire UEMOA"
                                value={selectedBank}
                                onChange={(e) => setSelectedBank(Number(e.target.value))}
                            >
                                {SENEGAL_BANK_RATES.map((b, i) => (
                                    <option key={b.bank} value={i}>
                                        {b.bank} — {b.rate}% ({b.badge})
                                    </option>
                                ))}
                            </select>

                            <div>
                                <div className={styles.label}>
                                    <span>Apport personnel ({downPercent} %)</span>
                                    <span>{downAmount.toLocaleString('fr-FR')} FCFA</span>
                                </div>
                                <input
                                    type="range"
                                    min={10}
                                    max={60}
                                    step={5}
                                    value={downPercent}
                                    onChange={(e) => setDownPercent(Number(e.target.value))}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div>
                                <div className={styles.label}>
                                    <span>Durée du crédit ({years} ans)</span>
                                    <span>{monthlyPayment.toLocaleString('fr-FR')} FCFA / mois</span>
                                </div>
                                <input
                                    type="range"
                                    min={5}
                                    max={bank.maxYears}
                                    step={1}
                                    value={years}
                                    onChange={(e) => setYears(Number(e.target.value))}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div>
                                <div className={styles.label} style={{ marginBottom: 6 }}>
                                    <span><Users size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} aria-hidden="true" />Co-investissement Famille / Diaspora</span>
                                    <span>{coInvestors} part{coInvestors > 1 ? 's' : ''}</span>
                                </div>
                                <div className={styles.toggleRow}>
                                    {[1, 2, 3, 4, 5].map((n) => (
                                        <button
                                            key={n}
                                            type="button"
                                            className={styles.chipBtn}
                                            aria-pressed={coInvestors === n}
                                            onClick={() => setCoInvestors(n)}
                                        >
                                            {n === 1 ? 'Seul (100%)' : `${n} co-acquéreurs`}
                                        </button>
                                    ))}
                                </div>
                                {coInvestors > 1 && (
                                    <p style={{ margin: '8px 0 0', fontSize: '0.8rem', fontWeight: 700, color: '#0f2a4a' }}>
                                        Quote-part / personne : {Math.round(downAmount / coInvestors).toLocaleString('fr-FR')} FCFA d&apos;apport
                                        et {Math.round(monthlyPayment / coInvestors).toLocaleString('fr-FR')} FCFA / mois.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
