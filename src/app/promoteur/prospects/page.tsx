'use client';

import React, { useMemo, useState } from 'react';
import {
    Calendar,
    CheckCircle2,
    Flame,
    Mail,
    MessageSquarePlus,
    Phone,
    Plus,
    Search,
    Sparkles,
    UserCheck,
    UserPlus,
    Users,
    XCircle,
} from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import type { PromoteurProspectItem, ProspectStatusCode } from '@/lib/promoteur-types';
import ui from '@/components/promoteur/promoteur.module.css';

const STATUS_META: Record<ProspectStatusCode, { label: string; badge: string }> = {
    NEW: { label: 'Nouveau prospect', badge: ui.badgeBlue },
    INTERESTED: { label: 'Intéressé', badge: ui.badgeViolet },
    FOLLOW_UP: { label: 'À relancer', badge: ui.badgeAmber },
    NEGOTIATION: { label: 'En négociation', badge: ui.badgeAmber },
    CONVERTED: { label: 'Converti en client', badge: ui.badgeGreen },
    LOST: { label: 'Perdu', badge: ui.badgeRed },
};

export default function ClientsProspectsPage() {
    const { projects, plots, prospects, createProspect, updateProspect } = usePromoteur();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedId, setSelectedId] = useState<string>(prospects[0]?.id || '');
    const [showNewModal, setShowNewModal] = useState(false);
    const [noteText, setNoteText] = useState('');

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        searchType: 'SALE' as 'SALE' | 'RENT',
        projectId: projects[0]?.id || '',
        plotId: '',
        estimatedBudget: 45000000,
        assignedAgent: 'Khadija Mbaye',
        status: 'NEW' as ProspectStatusCode,
        notes: '',
    });

    const kpis = {
        total: prospects.length,
        newCount: prospects.filter((p) => p.status === 'NEW').length,
        interested: prospects.filter((p) => p.status === 'INTERESTED' || p.status === 'NEGOTIATION').length,
        followUp: prospects.filter((p) => p.status === 'FOLLOW_UP').length,
        converted: prospects.filter((p) => p.status === 'CONVERTED').length,
        lost: prospects.filter((p) => p.status === 'LOST').length,
    };

    const filtered = useMemo(() => {
        return prospects.filter((p) => {
            if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
            if (search) {
                const q = search.toLowerCase();
                if (
                    !`${p.firstName} ${p.lastName}`.toLowerCase().includes(q) &&
                    !p.email.toLowerCase().includes(q) &&
                    !p.phone.toLowerCase().includes(q) &&
                    !p.targetLabel.toLowerCase().includes(q)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [prospects, statusFilter, search]);

    const current: PromoteurProspectItem | undefined = filtered.find((p) => p.id === selectedId) || filtered[0];

    return (
        <div className={ui.pageStack}>
            {/* 6 KPIs CRM */}
            <section className={ui.kpiGrid6}>
                <div className={ui.kpiCard} style={{ background: '#ffffff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#ede9fe', color: '#6d28d9' }}><Users size={20} /></div>
                    <div><div className={ui.kpiLabel}>Total prospects</div><div className={ui.kpiValue}>{kpis.total}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#eff6ff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#dbeafe', color: '#2563eb' }}><UserPlus size={20} /></div>
                    <div><div className={ui.kpiLabel}>Nouveaux contacts</div><div className={ui.kpiValue}>{kpis.newCount}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#f5f3ff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#e9d5ff', color: '#7c3aed' }}><Sparkles size={20} /></div>
                    <div><div className={ui.kpiLabel}>Intéressés / Négo</div><div className={ui.kpiValue}>{kpis.interested}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#fffbeb' }}>
                    <div className={ui.kpiIcon} style={{ background: '#fef3c7', color: '#d97706' }}><Flame size={20} /></div>
                    <div><div className={ui.kpiLabel}>À relancer</div><div className={ui.kpiValue}>{kpis.followUp}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#ecfdf5' }}>
                    <div className={ui.kpiIcon} style={{ background: '#d1fae5', color: '#16a34a' }}><CheckCircle2 size={20} /></div>
                    <div><div className={ui.kpiLabel}>Clients convertis</div><div className={ui.kpiValue}>{kpis.converted}</div></div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#fef2f2' }}>
                    <div className={ui.kpiIcon} style={{ background: '#fee2e2', color: '#dc2626' }}><XCircle size={20} /></div>
                    <div><div className={ui.kpiLabel}>Prospects perdus</div><div className={ui.kpiValue}>{kpis.lost}</div></div>
                </div>
            </section>

            {/* Toolbar */}
            <section className={ui.card} style={{ padding: '12px 16px' }}>
                <div className={ui.toolbar}>
                    <div className={ui.searchInputWrap} style={{ maxWidth: 280 }}>
                        <Search size={16} className={ui.searchIcon} />
                        <input
                            type="search"
                            className={`${ui.input} ${ui.searchInput}`}
                            placeholder="Nom, téléphone, projet..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <select className={ui.select} style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="ALL">Tous les statuts</option>
                            {Object.entries(STATUS_META).map(([k, v]) => (
                                <option key={k} value={k}>{v.label}</option>
                            ))}
                        </select>
                        <button type="button" className={ui.btnViolet} onClick={() => setShowNewModal(true)}>
                            <Plus size={15} /> Ajouter un prospect
                        </button>
                    </div>
                </div>
            </section>

            {/* Liste + Fiche détaillée */}
            <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(320px, 1fr)', gap: 16, alignItems: 'start' }}>
                <div className={ui.card} style={{ padding: 0, overflow: 'hidden' }}>
                    <div className={ui.tableWrap}>
                        <table className={ui.table}>
                            <thead>
                                <tr>
                                    <th>Contact</th>
                                    <th>Recherche</th>
                                    <th>Projet / Bien ciblé</th>
                                    <th>Budget</th>
                                    <th>Commercial</th>
                                    <th>Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((p) => (
                                    <tr
                                        key={p.id}
                                        className={`${ui.tableRowSelectable} ${current?.id === p.id ? ui.tableRowSelected : ''}`}
                                        onClick={() => setSelectedId(p.id)}
                                    >
                                        <td>
                                            <div style={{ fontWeight: 700 }}>{p.firstName} {p.lastName}</div>
                                            <div style={{ fontSize: 11.5, color: '#64748b' }}>{p.phone}</div>
                                        </td>
                                        <td>
                                            <span className={`${ui.badge} ${p.searchType === 'SALE' ? ui.badgeViolet : ui.badgeBlue}`}>
                                                {p.searchType === 'SALE' ? 'Achat' : 'Location'}
                                            </span>
                                        </td>
                                        <td>{p.targetLabel}</td>
                                        <td>{p.estimatedBudget.toLocaleString('fr-FR')} FCFA</td>
                                        <td>{p.assignedAgent}</td>
                                        <td>
                                            <span className={`${ui.badge} ${STATUS_META[p.status].badge}`}>
                                                {STATUS_META[p.status].label}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {current && (
                    <aside className={ui.card}>
                        <div className={ui.cardHeader}>
                            <h3 className={ui.cardTitle}>{current.firstName} {current.lastName}</h3>
                            <span className={`${ui.badge} ${STATUS_META[current.status].badge}`}>{STATUS_META[current.status].label}</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569' }}><Phone size={14} /> {current.phone}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569' }}><Mail size={14} /> {current.email}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569' }}><UserCheck size={14} /> Commercial : <strong>{current.assignedAgent}</strong></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569' }}><Calendar size={14} /> Premier contact : {current.contactDate}</div>

                            <div style={{ marginTop: 4 }}>
                                <label style={{ fontSize: 12, fontWeight: 700 }}>Statut commercial</label>
                                <select
                                    className={ui.select}
                                    value={current.status}
                                    onChange={(e) => updateProspect(current.id, { status: e.target.value as ProspectStatusCode })}
                                >
                                    {Object.entries(STATUS_META).map(([k, v]) => (
                                        <option key={k} value={k}>{v.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ fontSize: 12, fontWeight: 700 }}>Associer à un projet</label>
                                <select
                                    className={ui.select}
                                    value={current.projectId || ''}
                                    onChange={(e) => {
                                        const proj = projects.find((pr) => pr.id === e.target.value);
                                        updateProspect(current.id, { projectId: e.target.value, targetLabel: proj?.name || current.targetLabel });
                                    }}
                                >
                                    <option value="">Sélectionner un projet</option>
                                    {projects.map((pr) => <option key={pr.id} value={pr.id}>{pr.name}</option>)}
                                </select>
                            </div>

                            <div style={{ paddingTop: 8, borderTop: '1px solid #e6ebf4' }}>
                                <div style={{ fontWeight: 700, marginBottom: 6 }}>Ajouter un compte-rendu d&apos;échange</div>
                                <div style={{ display: 'flex', gap: 6 }}>
                                    <input
                                        className={ui.input}
                                        placeholder="Ex. : Appel de relance effectué..."
                                        value={noteText}
                                        onChange={(e) => setNoteText(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        className={ui.btnViolet}
                                        onClick={async () => {
                                            if (!noteText.trim()) return;
                                            await updateProspect(current.id, { newActivity: { type: 'NOTE', summary: noteText } });
                                            setNoteText('');
                                        }}
                                        aria-label="Enregistrer"
                                    >
                                        <MessageSquarePlus size={15} />
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                                {current.activities.map((act) => (
                                    <div key={act.id} style={{ padding: 8, borderRadius: 10, background: '#f8fafc', fontSize: 12 }}>
                                        <div style={{ color: '#6d28d9', fontWeight: 700 }}>{act.date} · {act.author}</div>
                                        <div>{act.summary}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                )}
            </section>

            {/* Modal Ajouter prospect */}
            {showNewModal && (
                <div className={ui.modalBackdrop} onClick={() => setShowNewModal(false)}>
                    <div className={ui.modalCard} onClick={(e) => e.stopPropagation()}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>Nouveau prospect</h3>
                        <div className={ui.grid2}>
                            <input className={ui.input} placeholder="Prénom" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                            <input className={ui.input} placeholder="Nom" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                            <input className={ui.input} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                            <input className={ui.input} placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                            <select className={ui.select} value={form.searchType} onChange={(e) => setForm({ ...form, searchType: e.target.value as any })}>
                                <option value="SALE">Achat</option>
                                <option value="RENT">Location</option>
                            </select>
                            <input type="number" className={ui.input} placeholder="Budget FCFA" value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: Number(e.target.value) })} />
                            <select className={ui.select} value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                            <select className={ui.select} value={form.plotId} onChange={(e) => setForm({ ...form, plotId: e.target.value })}>
                                <option value="">Lot optionnel</option>
                                {plots.filter((l) => l.projectId === form.projectId).map((l) => <option key={l.id} value={l.id}>{l.plotNumber}</option>)}
                            </select>
                        </div>
                        <textarea className={ui.textarea} rows={3} style={{ marginTop: 12 }} placeholder="Notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                            <button type="button" className={ui.btnOutline} onClick={() => setShowNewModal(false)}>Annuler</button>
                            <button
                                type="button"
                                className={ui.btnViolet}
                                onClick={async () => {
                                    if (!form.firstName || !form.lastName || !form.email) return;
                                    const proj = projects.find((p) => p.id === form.projectId);
                                    const lot = plots.find((l) => l.id === form.plotId);
                                    await createProspect({
                                        ...form,
                                        targetLabel: `${proj?.name || 'Projet'}${lot ? ` — ${lot.plotNumber}` : ''}`,
                                    });
                                    setShowNewModal(false);
                                }}
                            >
                                Créer le prospect
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
