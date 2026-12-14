'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    Archive,
    Building2,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Copy,
    Filter,
    Home,
    Layers,
    MapPin,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    TrendingUp,
} from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

function getStatusDisplay(proj: any) {
    if (proj.status === 'COMPLETED' || proj.soldPlots >= proj.totalPlots) {
        return { label: 'Vendu', cls: ui.badgeRed };
    }
    if (proj.status === 'PLANNING') {
        return { label: 'En préparation', cls: ui.badgeBlue };
    }
    if (proj.status === 'APPROVED') {
        return { label: 'Livraison prochaine', cls: ui.badgeGreen };
    }
    if (proj.progressPercent >= 75) {
        return { label: 'Commercialisation', cls: ui.badgeGreen };
    }
    return { label: 'En construction', cls: ui.badgeGreen };
}

export default function MesProjetsPage() {
    const { projects, duplicateProject, archiveProject } = usePromoteur();
    const [tab, setTab] = useState<'ALL' | 'PROGRAM' | 'INDIVIDUAL'>('ALL');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [cityFilter, setCityFilter] = useState('ALL');
    const [availabilityOnly, setAvailabilityOnly] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const programsCount = projects.filter((p) => p.category === 'PROGRAM').length;
    const individualCount = projects.filter((p) => p.category === 'INDIVIDUAL').length;

    const cities = useMemo(
        () => Array.from(new Set(projects.map((p) => p.city).filter(Boolean))),
        [projects]
    );

    const filtered = useMemo(() => {
        return projects.filter((p) => {
            if (tab !== 'ALL' && p.category !== tab) return false;
            if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
            if (cityFilter !== 'ALL' && p.city !== cityFilter) return false;
            if (availabilityOnly && p.availablePlots <= 0) return false;
            if (search) {
                const q = search.toLowerCase();
                if (!p.name.toLowerCase().includes(q) && !p.location.toLowerCase().includes(q)) return false;
            }
            return true;
        });
    }, [projects, tab, statusFilter, cityFilter, availabilityOnly, search]);

    return (
        <div className={ui.pageStack}>
            {/* Action Créer un projet */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className={ui.searchInputWrap} style={{ maxWidth: 260 }}>
                            <Search size={16} className={ui.searchIcon} />
                            <input
                                type="search"
                                className={`${ui.input} ${ui.searchInput}`}
                                placeholder="Rechercher un projet..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                <Link href="/promoteur/projets/nouveau" className={ui.btnViolet}>
                    <Plus size={17} /> Créer un projet
                </Link>
            </div>

            {/* 2 grandes cartes types de création */}
            <div className={ui.grid2}>
                <Link
                    href="/promoteur/projets/nouveau?category=PROGRAM"
                    className={ui.card}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 14,
                        textDecoration: 'none',
                        color: 'inherit',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                            style={{
                                width: 52,
                                height: 52,
                                borderRadius: 14,
                                background: '#ede9fe',
                                color: '#6d28d9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Building2 size={26} />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 16 }}>Programme immobilier</div>
                            <div style={{ fontSize: 13, color: '#64748b' }}>
                                Résidence, lotissement, complexe, etc.
                            </div>
                        </div>
                    </div>
                    <ChevronRight size={20} color="#64748b" />
                </Link>

                <Link
                    href="/promoteur/projets/nouveau?category=INDIVIDUAL"
                    className={ui.card}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 14,
                        textDecoration: 'none',
                        color: 'inherit',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                            style={{
                                width: 52,
                                height: 52,
                                borderRadius: 14,
                                background: '#fef3c7',
                                color: '#d97706',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Home size={26} />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 16 }}>Bien individuel</div>
                            <div style={{ fontSize: 13, color: '#64748b' }}>
                                Villa, appartement, terrain, local commercial, etc.
                            </div>
                        </div>
                    </div>
                    <ChevronRight size={20} color="#64748b" />
                </Link>
            </div>

            {/* Barre onglets + recherche + filtres */}
            <div className={ui.card} style={{ padding: '14px 16px' }}>
                <div className={ui.toolbar}>
                    <div className={ui.tabStrip}>
                        <button
                            type="button"
                            className={`${ui.tabBtn} ${tab === 'ALL' ? ui.tabBtnActive : ''}`}
                            onClick={() => setTab('ALL')}
                        >
                            Tous les projets ({projects.length})
                        </button>
                        <button
                            type="button"
                            className={`${ui.tabBtn} ${tab === 'PROGRAM' ? ui.tabBtnActive : ''}`}
                            onClick={() => setTab('PROGRAM')}
                        >
                            Programmes ({programsCount})
                        </button>
                        <button
                            type="button"
                            className={`${ui.tabBtn} ${tab === 'INDIVIDUAL' ? ui.tabBtnActive : ''}`}
                            onClick={() => setTab('INDIVIDUAL')}
                        >
                            Biens individuels ({individualCount})
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', flex: '1 1 360px', justifyContent: 'flex-end' }}>


                        <select
                            className={ui.select}
                            style={{ width: 'auto', minWidth: 130 }}
                            value={cityFilter}
                            onChange={(e) => setCityFilter(e.target.value)}
                            aria-label="Filtrer par localisation"
                        >
                            <option value="ALL">Toutes villes</option>
                            {cities.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>

                        <select
                            className={ui.select}
                            style={{ width: 'auto', minWidth: 140 }}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filtrer par statut"
                        >
                            <option value="ALL">Tous statuts</option>
                            <option value="ACTIVE">En cours / Actif</option>
                            <option value="PLANNING">En préparation</option>
                            <option value="APPROVED">Livraison prochaine</option>
                            <option value="COMPLETED">Vendu / Livré</option>
                        </select>

                        <button
                            type="button"
                            className={availabilityOnly ? ui.btnViolet : ui.btnOutline}
                            onClick={() => setAvailabilityOnly((v) => !v)}
                        >
                            <Filter size={14} /> Disponibles
                        </button>
                    </div>
                </div>
            </div>

            {/* Grille 3 colonnes des cartes projets */}
            <div className={ui.grid3}>
                {filtered.map((proj) => {
                    const statusBadge = getStatusDisplay(proj);
                    return (
                        <article
                            key={proj.id}
                            className={ui.card}
                            style={{ padding: 0, overflow: 'visible', display: 'flex', flexDirection: 'column' }}
                        >
                            <Link
                                href={`/promoteur/projets/${proj.id}`}
                                style={{ position: 'relative', height: 162, display: 'block', overflow: 'hidden', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}
                            >
                                <img
                                    src={proj.coverImage}
                                    alt={proj.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <span
                                    className={`${ui.badge} ${statusBadge.cls}`}
                                    style={{ position: 'absolute', top: 10, right: 10 }}
                                >
                                    {statusBadge.label}
                                </span>
                            </Link>

                            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                                <div>
                                    <Link
                                        href={`/promoteur/projets/${proj.id}`}
                                        style={{ fontSize: 16.5, fontWeight: 800, color: '#0f172a', textDecoration: 'none' }}
                                    >
                                        {proj.name}
                                    </Link>
                                    <div style={{ fontSize: 12.5, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                                        <MapPin size={13} /> {proj.location}
                                    </div>
                                </div>

                                <div>
                                    <span className={`${ui.badge} ${proj.category === 'PROGRAM' ? ui.badgeViolet : ui.badgeBlue}`}>
                                        {proj.category === 'PROGRAM' ? 'Programme immobilier' : 'Bien individuel'}
                                    </span>
                                </div>

                                <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Layers size={14} color="#64748b" />
                                    {proj.totalPlots} {proj.subType.toLowerCase().includes('lot') ? 'parcelles' : 'lots / biens'}
                                </div>

                                {proj.category === 'PROGRAM' && proj.progressPercent > 0 && proj.progressPercent < 100 ? (
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
                                            <span style={{ color: '#475569' }}>Avancement des travaux</span>
                                            <strong>{proj.progressPercent} %</strong>
                                        </div>
                                        <div className={ui.progressTrack}>
                                            <div className={ui.progressFill} style={{ width: `${proj.progressPercent}%` }} />
                                        </div>
                                    </div>
                                ) : proj.availablePlots > 0 ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: '#15803d', fontWeight: 700 }}>
                                        <CheckCircle2 size={14} /> Disponibilités : {proj.availablePlots} / {proj.totalPlots}
                                    </div>
                                ) : proj.status === 'COMPLETED' ? (
                                    <div style={{ fontSize: 12.5, color: '#dc2626', fontWeight: 700 }}>
                                        ● Vendu ({proj.soldPlots}/{proj.totalPlots})
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: '#475569' }}>
                                        <Calendar size={14} /> Livraison prévue : {proj.deliveryDate || '2027'}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8, position: 'relative' }}>
                                    <Link href={`/promoteur/projets/${proj.id}`} className={ui.btnSoftViolet} style={{ flex: 1, padding: '8px 10px' }}>
                                        <Pencil size={14} /> Gérer
                                    </Link>
                                    <Link
                                        href={proj.category === 'PROGRAM' ? `/promoteur/chantiers?project=${proj.id}` : `/promoteur/biens?project=${proj.id}`}
                                        className={ui.btnOutline}
                                        style={{ flex: 1, padding: '8px 10px' }}
                                    >
                                        <TrendingUp size={14} /> {proj.category === 'PROGRAM' ? 'Suivre' : 'Lots'}
                                    </Link>
                                    <button
                                        type="button"
                                        className={ui.btnOutline}
                                        style={{ padding: '8px 10px' }}
                                        aria-label="Plus d'actions"
                                        onClick={() => setOpenMenuId((cur) => (cur === proj.id ? null : proj.id))}
                                    >
                                        <MoreHorizontal size={16} />
                                    </button>

                                    {openMenuId === proj.id && (
                                        <div
                                            style={{
                                                position: 'absolute',
                                                right: 0,
                                                bottom: 42,
                                                background: '#ffffff',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: 12,
                                                boxShadow: '0 12px 28px rgba(15,23,42,0.12)',
                                                padding: 6,
                                                zIndex: 25,
                                                minWidth: 160,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 4,
                                            }}
                                        >
                                            <button
                                                type="button"
                                                className={ui.btnOutline}
                                                style={{ border: 'none', justifyContent: 'flex-start' }}
                                                onClick={() => {
                                                    duplicateProject(proj.id);
                                                    setOpenMenuId(null);
                                                }}
                                            >
                                                <Copy size={14} /> Dupliquer
                                            </button>
                                            <button
                                                type="button"
                                                className={ui.btnOutline}
                                                style={{ border: 'none', justifyContent: 'flex-start', color: '#dc2626' }}
                                                onClick={() => {
                                                    archiveProject(proj.id);
                                                    setOpenMenuId(null);
                                                }}
                                            >
                                                <Archive size={14} /> Archiver
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
