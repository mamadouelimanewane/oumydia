'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    BarChart3,
    Bell,
    Building2,
    CalendarCheck2,
    CheckCircle2,
    FileSpreadsheet,
    FolderOpen,
    HardHat,
    HelpCircle,
    Home,
    LayoutDashboard,
    Menu,
    Settings,
    TrendingUp,
    UserCheck,
    Users,
    X,
} from 'lucide-react';
import { PromoteurProvider, usePromoteur } from '@/context/PromoteurContext';
import styles from './PromoteurLayout.module.css';

const NAV_ITEMS = [
    { href: '/promoteur', label: 'Tableau de bord', icon: LayoutDashboard, exact: true },
    { href: '/promoteur/projets', label: 'Mes projets immobiliers', icon: Building2 },
    { href: '/promoteur/biens', label: 'Mes biens / Lots', icon: Home },
    { href: '/promoteur/reservations', label: 'Réservations', icon: CalendarCheck2 },
    { href: '/promoteur/prospects', label: 'Clients et prospects', icon: Users },
    { href: '/promoteur/chantiers', label: 'Suivi des constructions', icon: HardHat },
    { href: '/promoteur/reparations', label: 'Coût des réparations', icon: FileSpreadsheet },
    { href: '/promoteur/commercialisation', label: 'Commercialisation', icon: TrendingUp },
    { href: '/promoteur/documents', label: 'Médias et documents', icon: FolderOpen },
    { href: '/promoteur/equipe', label: 'Équipe commerciale', icon: UserCheck },
    { href: '/promoteur/rapports', label: 'Statistiques et rapports', icon: BarChart3 },
    { href: '/promoteur/parametres', label: 'Paramètres', icon: Settings },
];

const HEADER_COPY: Record<string, { title: string; subtitle: string }> = {
    '/promoteur': {
        title: 'Espace Promoteur',
        subtitle: 'Gérez vos projets immobiliers, vos biens, vos réservations et le suivi des travaux.',
    },
    '/promoteur/projets': {
        title: 'Mes projets immobiliers',
        subtitle: 'Gérez vos programmes immobiliers et vos biens individuels.',
    },
    '/promoteur/projets/nouveau': {
        title: 'Nouveau projet immobilier',
        subtitle: 'Assistant de création guidé en 6 étapes — NOUR IMMO.',
    },
    '/promoteur/biens': {
        title: 'Mes biens / Lots',
        subtitle: 'Pilotez les surfaces, prix, disponibilités et fiches détaillées par lot.',
    },
    '/promoteur/reservations': {
        title: 'Gestion des réservations',
        subtitle: 'Validez ou refusez les demandes d’achat et de location en temps réel.',
    },
    '/promoteur/prospects': {
        title: 'Clients et prospects',
        subtitle: 'Suivez vos contacts commerciaux et convertissez vos opportunités.',
    },
    '/promoteur/chantiers': {
        title: 'Suivi des constructions',
        subtitle: 'Mettez à jour l’avancement des chantiers, photos et étapes clés.',
    },
    '/promoteur/commercialisation': {
        title: 'Commercialisation',
        subtitle: 'Performances de vente, taux d’écoulement et rythme mensuel.',
    },
    '/promoteur/documents': {
        title: 'Médias et documents',
        subtitle: 'Centralisez titres fonciers, permis de construire, plans et galeries.',
    },
    '/promoteur/equipe': {
        title: 'Équipe commerciale',
        subtitle: 'Gérez vos conseillers, objectifs et affectations aux projets.',
    },
    '/promoteur/rapports': {
        title: 'Statistiques et rapports',
        subtitle: 'Consultez vos indicateurs et exportez vos données commerciales.',
    },
    '/promoteur/parametres': {
        title: 'Paramètres & Vérification',
        subtitle: 'Identité juridique (RCCM / NINEA), conformité et préférences NOUR IMMO.',
    },
};

function NourLogo() {
    return (
        <svg width="42" height="30" viewBox="0 0 48 34" fill="none" aria-hidden="true">
            <path d="M4 18L24 4L44 18" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 20L24 11L36 20V30H12V20Z" fill="rgba(255,255,255,0.14)" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="20" y="21" width="8" height="9" rx="1.5" fill="#FBBF24" />
        </svg>
    );
}

function PromoteurShell({ pathname, children }: { pathname: string; children: React.ReactNode }) {
    const { profile, reservations, isDemoMode } = usePromoteur();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    const pendingReservations = reservations.filter((r) => r.status === 'PENDING');
    const isProjectDetail = pathname.startsWith('/promoteur/projets/') && pathname !== '/promoteur/projets/nouveau';

    const copy = HEADER_COPY[pathname] || {
        title: 'Espace Promoteur',
        subtitle: 'Gestion immobilière professionnelle NOUR IMMO.',
    };

    const initials = profile.legalName
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

    const sidebarContent = (
        <div className={styles.sidebarInner}>
            <div className={styles.brandBlock}>
                <Link href="/" className={styles.logoRow} onClick={() => setMobileOpen(false)}>
                    <NourLogo />
                    <span className={styles.logoTitle}>NOUR IMMO</span>
                    <span className={styles.logoTag}>L&apos;écosystème immobilier</span>
                </Link>
                <div className={styles.spacePill}>Espace Promoteur</div>
            </div>

            <nav className={styles.nav} aria-label="Navigation Espace Promoteur">
                {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
                    const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                    const badge = href === '/promoteur/reservations' && pendingReservations.length > 0
                        ? pendingReservations.length
                        : undefined;
                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                        >
                            <Icon size={17} aria-hidden="true" />
                            <span>{label}</span>
                            {badge !== undefined && <span className={styles.navBadge}>{badge}</span>}
                        </Link>
                    );
                })}
            </nav>

            <Link href="/help" className={styles.helpCard} onClick={() => setMobileOpen(false)}>
                <HelpCircle size={22} color="#a78bfa" aria-hidden="true" />
                <div>
                    <div className={styles.helpTitle}>Centre d&apos;aide</div>
                    <div className={styles.helpSub}>Besoin d&apos;assistance ?</div>
                </div>
            </Link>
        </div>
    );

    return (
        <div className={styles.shell}>
            <aside className={styles.sidebar}>{sidebarContent}</aside>

            {mobileOpen && (
                <div className={styles.mobileDrawerBackdrop} onClick={() => setMobileOpen(false)}>
                    <div className={styles.mobileDrawerPanel} onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            className={styles.drawerClose}
                            onClick={() => setMobileOpen(false)}
                            aria-label="Fermer le menu"
                        >
                            <X size={18} />
                        </button>
                        {sidebarContent}
                    </div>
                </div>
            )}

            <div className={styles.mainColumn}>
                <header className={styles.topbar}>
                    <div className={styles.topbarLeft}>
                        <button
                            type="button"
                            className={styles.mobileMenuBtn}
                            onClick={() => setMobileOpen(true)}
                            aria-label="Ouvrir le menu"
                        >
                            <Menu size={20} />
                        </button>

                        {isProjectDetail ? (
                            <div className={styles.breadcrumb}>
                                <Link href="/promoteur/projets" className={styles.backBtn} aria-label="Retour aux projets">
                                    <ArrowLeft size={16} />
                                </Link>
                                <Link href="/promoteur/projets">Mes projets immobiliers</Link>
                                <span>&gt;</span>
                                <strong>Détail du projet</strong>
                            </div>
                        ) : (
                            <div>
                                <h1 className={styles.topbarTitle}>{copy.title}</h1>
                                <p className={styles.topbarSub}>{copy.subtitle}</p>
                            </div>
                        )}
                    </div>

                    <div className={styles.topbarRight}>
                        {isDemoMode && (
                            <span className={styles.demoPill} title="Aperçu interactif avec données de démonstration">
                                Aperçu NOUR IMMO
                            </span>
                        )}

                        <Link href="/" className={styles.backBtn} title="Retour au portail public">
                            <FileSpreadsheet size={16} style={{ display: 'none' }} />
                            <Home size={16} />
                        </Link>

                        <button
                            type="button"
                            className={styles.bellBtn}
                            onClick={() => setNotifOpen((v) => !v)}
                            aria-label="Notifications"
                        >
                            <Bell size={18} />
                            {pendingReservations.length > 0 && (
                                <span className={styles.bellCount}>{pendingReservations.length}</span>
                            )}
                        </button>

                        {notifOpen && (
                            <div className={styles.notifPopover}>
                                <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>
                                    Notifications ({pendingReservations.length})
                                </div>
                                {pendingReservations.length === 0 ? (
                                    <div style={{ fontSize: 12.5, color: '#64748b' }}>Aucune demande en attente.</div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        {pendingReservations.slice(0, 4).map((r) => (
                                            <Link
                                                key={r.id}
                                                href="/promoteur/reservations"
                                                onClick={() => setNotifOpen(false)}
                                                style={{
                                                    padding: 8,
                                                    borderRadius: 10,
                                                    background: '#f8fafc',
                                                    textDecoration: 'none',
                                                    color: '#0f172a',
                                                    fontSize: 12.5,
                                                }}
                                            >
                                                <strong>{r.clientName}</strong> — {r.projectName} ({r.unitLabel})
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <Link href="/promoteur/parametres" className={styles.companyChip} style={{ textDecoration: 'none' }}>
                            <div className={styles.companyAvatar}>{initials}</div>
                            <div className={styles.companyMeta}>
                                <div className={styles.companyName}>{profile.legalName}</div>
                                <div className={styles.verifiedTag}>
                                    <CheckCircle2 size={12} />
                                    {profile.verified ? 'Compte vérifié' : 'Vérification requise'}
                                </div>
                            </div>
                        </Link>
                    </div>
                </header>

                <main className={styles.content}>{children}</main>
            </div>
        </div>
    );
}

export default function PromoteurLayout({ pathname, children }: { pathname: string; children: React.ReactNode }) {
    return (
        <PromoteurProvider>
            <PromoteurShell pathname={pathname}>{children}</PromoteurShell>
        </PromoteurProvider>
    );
}
