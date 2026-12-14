'use client';

import React from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    Award,
    Building2,
    CalendarCheck2,
    CheckCircle2,
    HardHat,
    Home,
    Layers,
    MapPin,
    Plus,
    ShieldCheck,
    User,
    Users,
} from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

function formatFCFA(amount: number) {
    return `${amount.toLocaleString('fr-FR')} FCFA`;
}

export default function PromoteurDashboardPage() {
    const { profile, projects, plots, reservations, stages, prospects } = usePromoteur();

    const activeProjects = projects.filter((p) => p.status === 'ACTIVE' || p.status === 'APPROVED').length;
    const totalUnits = plots.length > 0 ? plots.length : projects.reduce((s, p) => s + p.totalPlots, 0);
    const availableUnits = projects.reduce((s, p) => s + p.availablePlots, 0);
    const reservedUnits = projects.reduce((s, p) => s + p.reservedPlots, 0);
    // Règle : une demande en attente n'est pas considérée comme une vente
    const soldUnits = projects.reduce((s, p) => s + p.soldPlots, 0);
    const pendingRes = reservations.filter((r) => r.status === 'PENDING');
    const reservationsBadgeCount = pendingRes.length + reservations.filter((r) => r.status === 'ACCEPTED').length;

    const totalPortfolio = Math.max(1, soldUnits + reservedUnits + availableUnits);
    const soldPct = Math.round((soldUnits / totalPortfolio) * 100);
    const reservedPct = Math.round((reservedUnits / totalPortfolio) * 100);
    const availablePct = Math.max(0, 100 - soldPct - reservedPct);
    const commRate = Math.round(((soldUnits + reservedUnits) / totalPortfolio) * 100);

    // Donut SVG geometry
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const soldLen = (soldPct / 100) * circumference;
    const reservedLen = (reservedPct / 100) * circumference;

    // Construction stages for primary active project
    const primaryProject = projects.find((p) => p.status === 'ACTIVE') || projects[0];
    const primaryStages = stages.filter((s) => s.projectId === primaryProject?.id);

    const kpis = [
        {
            label: 'Projets actifs',
            href: '/promoteur/projets',
            value: activeProjects,
            bg: '#f5f3ff',
            iconBg: '#ede9fe',
            iconColor: '#6d28d9',
            icon: Building2,
        },
        {
            label: 'Biens publiés',
            href: '/promoteur/biens',
            value: totalUnits,
            bg: '#eff6ff',
            iconBg: '#dbeafe',
            iconColor: '#2563eb',
            icon: Home,
        },
        {
            label: 'Biens disponibles',
            href: '/promoteur/biens',
            value: availableUnits,
            bg: '#ecfdf5',
            iconBg: '#d1fae5',
            iconColor: '#16a34a',
            icon: Layers,
        },
        {
            label: 'Réservations',
            href: '/promoteur/reservations',
            value: reservationsBadgeCount,
            bg: '#fffbeb',
            iconBg: '#fef3c7',
            iconColor: '#d97706',
            icon: CalendarCheck2,
        },
        {
            label: 'Ventes réalisées',
            href: '/promoteur/rapports',
            value: soldUnits,
            bg: '#f5f3ff',
            iconBg: '#e9d5ff',
            iconColor: '#7c3aed',
            icon: Award,
        },
        {
            label: 'Prospects',
            href: '/promoteur/prospects',
            value: prospects.length,
            bg: '#f0f9ff',
            iconBg: '#e0f2fe',
            iconColor: '#0284c7',
            icon: Users,
        },
    ];

    const sales = reservations.filter(item => item.operationType === 'SALE' && item.status === 'COMPLETED');
    const now = new Date();
    const salesCurvePoints = Array.from({ length: 6 }, (_, index) => {
        const from = new Date(now.getFullYear(), now.getMonth() + index - 5, 1);
        const until = new Date(from.getFullYear(), from.getMonth() + 1, 1);
        return { month: from.toLocaleDateString('fr-FR', { month: 'short' }), val: sales.filter(item => {
            const date = item.decidedAt ? new Date(item.decidedAt) : null;
            return date && date >= from && date < until;
        }).length };
    });
    const maxSales = Math.max(1, ...salesCurvePoints.map(point => point.val));
    const pointY = (value: number) => 112 - value / maxSales * 87;
    const salesPath = salesCurvePoints.map((point, index) =>
        (index ? 'L ' : 'M ') + (40 + index * 52) + ' ' + pointY(point.val)).join(' ');
    const salesTotal = sales.reduce((total, item) => total + item.amount, 0);
    return (
        <div className={ui.pageStack}>
            {/* Bandeau bienvenue */}
            <section className={ui.welcomeBanner}>
                <div className={ui.welcomeText}>
                    <h2 className={ui.welcomeTitle}>
                        Bienvenue, <span>{profile.representativeName}</span>
                    </h2>
                    <p className={ui.welcomeSub}>
                        Gérer vos projets et vos travaux.
                    </p>
                </div>
                <img
                    src={projects[0]?.coverImage || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=900'}
                    alt=""
                    className={ui.welcomeImg}
                />
            </section>

                {/* Actions rapides */}
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Actions rapides</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <Link href="/promoteur/projets/nouveau" className={ui.btnViolet} style={{ padding: '14px 10px' }}>
                            <Plus size={16} /> Créer un projet
                        </Link>
                        <Link
                            href="/promoteur/biens?new=1"
                            className={ui.btnSoftViolet}
                            style={{ padding: '14px 10px', background: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' }}
                        >
                            <Home size={16} /> Ajouter un bien
                        </Link>
                        <Link
                            href="/promoteur/chantiers"
                            className={ui.btnSoftViolet}
                            style={{ padding: '14px 10px', background: '#fffbeb', borderColor: '#fde68a', color: '#b45309' }}
                        >
                            <HardHat size={16} /> Mettre à jour les travaux
                        </Link>
                        <Link href="/promoteur/reservations" className={ui.btnSoftViolet} style={{ padding: '14px 10px' }}>
                            <CalendarCheck2 size={16} /> Gérer les réservations
                        </Link>
                    </div>
                </div>
            {/* 6 KPIs */}
            <section className={ui.kpiGrid6} aria-label="Indicateurs clés">
                {kpis.map(({ label, value, href, bg, iconBg, iconColor, icon: Icon }) => (
                    <Link href={href} key={label} className={ui.kpiCard} style={{ background: bg }}>
                        <div className={ui.kpiIcon} style={{ background: iconBg, color: iconColor }}>
                            <Icon size={21} />
                        </div>
                        <div>
                            <div className={ui.kpiLabel}>{label}</div>
                            <div className={ui.kpiValueRow}>
                                <span className={ui.kpiValue}>{value}</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </section>

            {/* Commercialisation + Évolution + Actions rapides */}
            <section className={ui.grid3}>
                {/* Donut Taux de commercialisation */}
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Taux de commercialisation</h3><span>Ventes finalisées · {formatFCFA(salesTotal)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative', width: 132, height: 132, flexShrink: 0 }}>
                            <svg width="132" height="132" viewBox="0 0 132 132">
                                <circle cx="66" cy="66" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="14" />
                                <circle
                                    cx="66"
                                    cy="66"
                                    r={radius}
                                    fill="none"
                                    stroke="#7c3aed"
                                    strokeWidth="14"
                                    strokeDasharray={`${soldLen} ${circumference}`}
                                    transform="rotate(-90 66 66)"
                                />
                                <circle
                                    cx="66"
                                    cy="66"
                                    r={radius}
                                    fill="none"
                                    stroke="#f59e0b"
                                    strokeWidth="14"
                                    strokeDasharray={`${reservedLen} ${circumference}`}
                                    strokeDashoffset={-soldLen}
                                    transform="rotate(-90 66 66)"
                                />
                            </svg>
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    textAlign: 'center',
                                }}
                            >
                                <span style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>{commRate} %</span>
                                <span style={{ fontSize: 10.5, color: '#64748b', lineHeight: 1.15 }}>
                                    des biens<br />commercialisés
                                </span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#7c3aed' }} />
                                <span>
                                    Vendus : <strong>{soldUnits}</strong> ({soldPct} %)
                                </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#f59e0b' }} />
                                <span>
                                    Réservés : <strong>{reservedUnits}</strong> ({reservedPct} %)
                                </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#cbd5e1' }} />
                                <span>
                                    Disponibles : <strong>{availableUnits}</strong> ({availablePct} %)
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Courbe Évolution des ventes */}
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Évolution des ventes</h3>
                    </div>
                    <svg viewBox="0 0 320 140" style={{ width: '100%', height: 140 }} aria-label="Courbe des ventes">
                        <defs>
                            <linearGradient id="nourArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.32" />
                                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
                            </linearGradient>
                        </defs>
                        {[20, 50, 80, 110].map((y) => (
                            <line key={y} x1="32" y1={y} x2="305" y2={y} stroke="#eef2f7" strokeWidth="1" />
                        ))}
                        <path
                            d={salesPath + " L 300 112 L 40 112 Z"}
                            fill="url(#nourArea)"
                        />
                        <path
                            d={salesPath}
                            fill="none"
                            stroke="#6d28d9"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                        {salesCurvePoints.map((pt, i) => {
                            const x = 40 + i * 52;
                            const y = pointY(pt.val);
                            return (
                                <g key={pt.month}>
                                    <circle cx={x} cy={y} r="4.5" fill="#6d28d9" stroke="#ffffff" strokeWidth="2" />
                                    <text x={x} y="130" textAnchor="middle" fontSize="11" fill="#64748b">
                                        {pt.month}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>
                </div>

            </section>

            {/* Mes projets récents + Dernières demandes de réservation */}
            <section className={ui.grid2}>
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Mes projets récents</h3>
                        <Link href="/promoteur/projets" className={ui.linkMore}>
                            Voir tous les projets <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
                        {projects.slice(0, 2).map((proj) => (
                            <Link
                                key={proj.id}
                                href={`/promoteur/projets/${proj.id}`}
                                style={{
                                    border: '1px solid #e6ebf4',
                                    borderRadius: 14,
                                    overflow: 'hidden',
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    background: '#ffffff',
                                }}
                            >
                                <div style={{ position: 'relative', height: 118 }}>
                                    <img
                                        src={proj.coverImage}
                                        alt={proj.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <span
                                        className={`${ui.badge} ${proj.status === 'ACTIVE' ? ui.badgeGreen : ui.badgeBlue}`}
                                        style={{ position: 'absolute', top: 8, right: 8 }}
                                    >
                                        {proj.progressPercent < 100 && proj.category === 'PROGRAM'
                                            ? 'En construction'
                                            : 'Commercialisation'}
                                    </span>
                                </div>
                                <div style={{ padding: 12 }}>
                                    <div style={{ fontWeight: 800, fontSize: 14.5 }}>{proj.name}</div>
                                    <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                        <MapPin size={12} /> {proj.location}
                                    </div>
                                    <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                                        <span className={`${ui.badge} ${proj.category === 'PROGRAM' ? ui.badgeViolet : ui.badgeBlue}`}>
                                            {proj.category === 'PROGRAM' ? 'Programme immobilier' : 'Bien individuel'}
                                        </span>
                                        <span style={{ fontWeight: 700 }}>{proj.progressPercent} %</span>
                                    </div>
                                    <div className={ui.progressTrack} style={{ marginTop: 6 }}>
                                        <div className={ui.progressFill} style={{ width: `${proj.progressPercent}%` }} />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Dernières demandes de réservation</h3>
                        <Link href="/promoteur/reservations" className={ui.linkMore}>
                            Voir tout <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {reservations.slice(0, 4).map((res) => (
                            <Link
                                key={res.id}
                                href="/promoteur/reservations"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 10,
                                    padding: '10px 12px',
                                    borderRadius: 12,
                                    background: '#f8fafc',
                                    textDecoration: 'none',
                                    color: 'inherit',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                                    <div
                                        style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: 9,
                                            background: '#ffffff',
                                            border: '1px solid #e2e8f0',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#475569',
                                        }}
                                    >
                                        <User size={15} />
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{res.clientName}</div>
                                        <div style={{ fontSize: 12, color: '#64748b' }}>
                                            {res.projectName} — {res.unitLabel} ({formatFCFA(res.amount)})
                                        </div>
                                    </div>
                                </div>
                                <span
                                    className={`${ui.badge} ${
                                        res.status === 'PENDING'
                                            ? ui.badgeAmber
                                            : res.status === 'ACCEPTED' || res.status === 'COMPLETED'
                                            ? ui.badgeGreen
                                            : ui.badgeRed
                                    }`}
                                >
                                    {res.status === 'PENDING'
                                        ? 'En attente'
                                        : res.status === 'ACCEPTED'
                                        ? 'Validée'
                                        : res.status === 'COMPLETED'
                                        ? 'Vendue'
                                        : 'Refusée'}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Suivi des constructions + Vérification et conformité */}
            <section className={ui.grid2}>
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Suivi des constructions — {primaryProject?.name}</h3>
                        <Link href="/promoteur/chantiers" className={ui.linkMore}>
                            Voir tous les suivis <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, primaryStages.length)}, 1fr)`, gap: 8, marginTop: 8 }}>
                        {primaryStages.map((st) => {
                            const done = st.status === 'COMPLETED';
                            const current = st.status === 'IN_PROGRESS';
                            return (
                                <div key={st.id} style={{ textAlign: 'center' }}>
                                    <div
                                        style={{
                                            width: 28,
                                            height: 28,
                                            margin: '0 auto 6px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            background: done ? '#16a34a' : current ? '#ffffff' : '#f1f5f9',
                                            border: current ? '4px solid #6d28d9' : done ? 'none' : '2px solid #cbd5e1',
                                            color: '#ffffff',
                                            fontSize: 12,
                                            fontWeight: 800,
                                        }}
                                    >
                                        {done ? '✓' : ''}
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{st.name}</div>
                                    <div style={{ fontSize: 11.5, color: current ? '#6d28d9' : '#64748b', fontWeight: current ? 700 : 500 }}>
                                        {done ? 'Terminé' : current ? `${st.progressPercent} %` : 'À venir'}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>
                            <ShieldCheck size={18} color="#16a34a" /> Vérification et conformité
                        </h3>
                        <span className={`${ui.badge} ${profile.verified ? ui.badgeGreen : ui.badgeAmber}`}>
                            <CheckCircle2 size={12} /> {profile.verified ? 'Promoteur vérifié' : 'Vérification en cours'}
                        </span>
                    </div>
                    <div className={ui.grid2} style={{ gap: 12 }}>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Vérification du promoteur</div>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                                <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={14} color="#16a34a" /> Registre de commerce ({profile.rccm})
                                </li>
                                <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={14} color="#16a34a" /> NINEA ({profile.ninea})
                                </li>
                                <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={14} color="#16a34a" /> Pièce d’identité du représentant
                                </li>
                            </ul>
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Vérification des projets</div>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                                <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={14} color="#16a34a" /> Titre foncier / Autorisation du domaine
                                </li>
                                <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={14} color="#16a34a" /> Permis de construire
                                </li>
                                <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <CheckCircle2 size={14} color="#16a34a" /> Plans et documents techniques
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
