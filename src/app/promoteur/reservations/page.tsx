'use client';

import React, { useMemo, useState } from 'react';
import {
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Award,
    FileText,
    Home,
    Key,
    Mail,
    MapPin,
    Phone,
    Search,
    XCircle,
} from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import type { PromoteurReservationItem } from '@/lib/promoteur-types';
import ui from '@/components/promoteur/promoteur.module.css';

export default function GestionReservationsPage() {
    const { projects, reservations, decideReservation } = usePromoteur();
    const [search, setSearch] = useState('');
    const [opFilter, setOpFilter] = useState<'ALL' | 'SALE' | 'RENT'>('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [projectFilter, setProjectFilter] = useState('ALL');
    const [fromDate, setFromDate] = useState('');
    const [selectedRes, setSelectedRes] = useState<PromoteurReservationItem | null>(reservations[0] || null);

    const kpis = {
        total: reservations.length,
        pending: reservations.filter((r) => r.status === 'PENDING').length,
        accepted: reservations.filter((r) => r.status === 'ACCEPTED' || r.status === 'COMPLETED').length,
        refused: reservations.filter((r) => r.status === 'REFUSED' || r.status === 'CANCELLED').length,
        sales: reservations.filter((r) => r.operationType === 'SALE').length,
        rentals: reservations.filter((r) => r.operationType === 'RENT').length,
    };

    const filtered = useMemo(() => {
        return reservations.filter((r) => {
            if (opFilter !== 'ALL' && r.operationType !== opFilter) return false;
            if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
            if (projectFilter !== 'ALL' && r.projectId !== projectFilter) return false;
            if (fromDate && r.createdAt.slice(0, 10) < fromDate) return false;
            if (search) {
                const q = search.toLowerCase();
                if (
                    !r.clientName.toLowerCase().includes(q) &&
                    !r.clientPhone.toLowerCase().includes(q) &&
                    !r.unitLabel.toLowerCase().includes(q) &&
                    !r.reference.toLowerCase().includes(q)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [reservations, opFilter, statusFilter, projectFilter, fromDate, search]);

    const currentDetail = filtered.find((r) => r.id === selectedRes?.id) || filtered[0] || null;

    const statusBadge = (status: PromoteurReservationItem['status']) => {
        if (status === 'PENDING') return <span className={`${ui.badge} ${ui.badgeAmber}`}>En attente</span>;
        if (status === 'ACCEPTED') return <span className={`${ui.badge} ${ui.badgeGreen}`}>Acceptée</span>;
        if (status === 'COMPLETED') return <span className={`${ui.badge} ${ui.badgeViolet}`}>Vente confirmée</span>;
        return <span className={`${ui.badge} ${ui.badgeRed}`}>Refusée / Annulée</span>;
    };

    return (
        <div className={ui.pageStack}>
            {/* 6 KPIs */}
            <section className={ui.kpiGrid6}>
                <div className={ui.kpiCard} style={{ background: '#ffffff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#ede9fe', color: '#6d28d9' }}><FileText size={20} /></div>
                    <div><div className={ui.kpiLabel}>Total demandes</div><div className={ui.kpiValue}>{kpis.total}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#fffbeb' }}>
                    <div className={ui.kpiIcon} style={{ background: '#fef3c7', color: '#d97706' }}><Clock size={20} /></div>
                    <div><div className={ui.kpiLabel}>En attente</div><div className={ui.kpiValue}>{kpis.pending}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#ecfdf5' }}>
                    <div className={ui.kpiIcon} style={{ background: '#d1fae5', color: '#16a34a' }}><CheckCircle2 size={20} /></div>
                    <div><div className={ui.kpiLabel}>Acceptées</div><div className={ui.kpiValue}>{kpis.accepted}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#fef2f2' }}>
                    <div className={ui.kpiIcon} style={{ background: '#fee2e2', color: '#dc2626' }}><XCircle size={20} /></div>
                    <div><div className={ui.kpiLabel}>Refusées / Annulées</div><div className={ui.kpiValue}>{kpis.refused}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#f5f3ff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#ede9fe', color: '#7c3aed' }}><Award size={20} /></div>
                    <div><div className={ui.kpiLabel}>Ventes</div><div className={ui.kpiValue}>{kpis.sales}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#eff6ff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#dbeafe', color: '#2563eb' }}><Key size={20} /></div>
                    <div><div className={ui.kpiLabel}>Locations</div><div className={ui.kpiValue}>{kpis.rentals}</div></div>
                </div>
            </section>

            {/* Recherche & Filtres */}
            <section className={ui.card} style={{ padding: '12px 16px' }}>
                <div className={ui.toolbar}>
                    <div className={ui.searchInputWrap} style={{ maxWidth: 300 }}>
                        <Search size={16} className={ui.searchIcon} />
                        <input
                            type="search"
                            className={`${ui.input} ${ui.searchInput}`}
                            placeholder="Client, téléphone, lot, référence..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <select className={ui.select} style={{ width: 'auto' }} value={opFilter} onChange={(e) => setOpFilter(e.target.value as any)}>
                            <option value="ALL">Opération : Toutes</option>
                            <option value="SALE">Vente</option>
                            <option value="RENT">Location</option>
                        </select>
                        <select className={ui.select} style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="ALL">Statut : Tous</option>
                            <option value="PENDING">En attente</option>
                            <option value="ACCEPTED">Acceptée</option>
                            <option value="COMPLETED">Vente confirmée</option>
                            <option value="REFUSED">Refusée</option>
                        </select>
                        <select className={ui.select} style={{ width: 'auto' }} value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
                            <option value="ALL">Tous projets</option>
                            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <input type="date" className={ui.input} style={{ width: 'auto' }} value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="Période à partir de" />
                    </div>
                </div>
            </section>

            {/* Liste + Détail */}
            <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(320px, 1fr)', gap: 16, alignItems: 'start' }}>
                <div className={ui.card} style={{ padding: 0, overflow: 'hidden' }}>
                    <div className={ui.tableWrap}>
                        <table className={ui.table}>
                            <thead>
                                <tr>
                                    <th>Référence</th>
                                    <th>Client</th>
                                    <th>Bien / Projet</th>
                                    <th>Opération</th>
                                    <th>Montant</th>
                                    <th>Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((r) => (
                                    <tr
                                        key={r.id}
                                        className={`${ui.tableRowSelectable} ${currentDetail?.id === r.id ? ui.tableRowSelected : ''}`}
                                        onClick={() => setSelectedRes(r)}
                                    >
                                        <td><strong>{r.reference}</strong></td>
                                        <td>
                                            <div style={{ fontWeight: 700 }}>{r.clientName}</div>
                                            <div style={{ fontSize: 11.5, color: '#64748b' }}>{r.clientPhone}</div>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{r.projectName}</div>
                                            <div style={{ fontSize: 11.5, color: '#64748b' }}>{r.unitLabel}</div>
                                        </td>
                                        <td>
                                            <span className={`${ui.badge} ${r.operationType === 'SALE' ? ui.badgeViolet : ui.badgeBlue}`}>
                                                {r.operationType === 'SALE' ? 'Vente' : 'Location'}
                                            </span>
                                        </td>
                                        <td>{r.amount.toLocaleString('fr-FR')} FCFA{r.operationType === 'RENT' ? '/mois' : ''}</td>
                                        <td>{statusBadge(r.status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {currentDetail && (
                    <aside className={ui.card}>
                        <div className={ui.cardHeader}>
                            <h3 className={ui.cardTitle}>{currentDetail.reference}</h3>
                            {statusBadge(currentDetail.status)}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                            <div style={{ padding: 12, borderRadius: 12, background: '#f8fafc' }}>
                                <div style={{ fontWeight: 800, marginBottom: 6 }}>Informations client</div>
                                <div style={{ fontWeight: 700 }}>{currentDetail.clientName}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', marginTop: 4 }}><Phone size={13} /> {currentDetail.clientPhone}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', marginTop: 3 }}><Mail size={13} /> {currentDetail.clientEmail}</div>
                            </div>

                            <div style={{ padding: 12, borderRadius: 12, background: '#f8fafc' }}>
                                <div style={{ fontWeight: 800, marginBottom: 6 }}>Bien concerné</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Home size={13} /> <strong>{currentDetail.projectName} — {currentDetail.unitLabel}</strong></div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', marginTop: 3 }}><MapPin size={13} /> {currentDetail.location}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', marginTop: 3 }}><Calendar size={13} /> Demande du {new Date(currentDetail.createdAt).toLocaleDateString('fr-FR')}</div>
                                <div style={{ fontWeight: 800, color: '#6d28d9', marginTop: 6 }}>
                                    {currentDetail.operationType === 'SALE' ? 'Prix de vente' : 'Loyer mensuel'} : {currentDetail.amount.toLocaleString('fr-FR')} FCFA
                                </div>
                            </div>

                            <div>
                                <div style={{ fontWeight: 700, marginBottom: 6 }}>Documents fournis</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {currentDetail.documents.map((doc) => (
                                        <span key={doc} className={`${ui.badge} ${ui.badgeSlate}`}>
                                            <FileText size={12} /> {doc}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {currentDetail.notes && (
                                <p style={{ fontSize: 12.5, color: '#475569', background: '#fffbeb', padding: 10, borderRadius: 10 }}>
                                    {currentDetail.notes}
                                </p>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                                {currentDetail.status === 'PENDING' && (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                        <button
                                            type="button"
                                            className={ui.btnViolet}
                                            onClick={() => decideReservation(currentDetail.id, 'ACCEPT', 'Réservation validée par le promoteur.')}
                                        >
                                            <Check size={15} /> Valider
                                        </button>
                                        <button
                                            type="button"
                                            className={ui.btnOutline}
                                            style={{ color: '#dc2626', borderColor: '#fecaca' }}
                                            onClick={() => decideReservation(currentDetail.id, 'REFUSE', 'Demande refusée par le promoteur.')}
                                        >
                                            <XCircle size={15} /> Refuser
                                        </button>
                                    </div>
                                )}

                                {currentDetail.status === 'ACCEPTED' && (
                                    <button
                                        type="button"
                                        className={ui.btnViolet}
                                        onClick={() => decideReservation(currentDetail.id, 'COMPLETE', 'Vente / location confirmée définitivement.')}
                                    >
                                        <Award size={15} /> Confirmer la vente / location
                                    </button>
                                )}
                            </div>
                        </div>
                    </aside>
                )}
            </section>
        </div>
    );
}
