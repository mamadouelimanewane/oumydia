'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
    Archive,
    ArrowUpDown,
    Bath,
    BedDouble,
    Building2,
    CalendarCheck2,
    Car,
    CheckCircle2,
    Eye,
    Award,
    FileText,
    Home,
    Layers,
    MapPin,
    Maximize2,
    Pencil,
    Plus,
    Search,
    Snowflake,
    Sofa,
    UtensilsCrossed,
    X,
} from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import type { PlotStatusCode, PromoteurPlotItem } from '@/lib/promoteur-types';
import ui from '@/components/promoteur/promoteur.module.css';

function MesBiensContent() {
    const searchParams = useSearchParams();
    const initialProject = searchParams.get('project') || 'ALL';
    const { projects, plots, createPlot, updatePlot, archivePlot } = usePromoteur();

    const [projectFilter, setProjectFilter] = useState(initialProject);
    const [buildingFilter, setBuildingFilter] = useState('ALL');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [activeLotId, setActiveLotId] = useState<string>(plots.find((p) => p.plotNumber === 'A103')?.id || plots[0]?.id || '');
    const [detailTab, setDetailTab] = useState<'info' | 'docs' | 'history'>('info');
    const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(searchParams.get('new') === '1' ? 'create' : null);

    const [formLot, setFormLot] = useState({
        projectId: projects[0]?.id || '',
        plotNumber: '',
        building: 'Bât. A',
        floor: 'Étage 1',
        unitType: 'F3',
        surfaceArea: 98,
        price: 45000000,
        status: 'AVAILABLE' as PlotStatusCode,
    });

    const filteredPlots = useMemo(() => {
        return plots.filter((l) => {
            if (projectFilter !== 'ALL' && l.projectId !== projectFilter) return false;
            if (buildingFilter !== 'ALL' && l.building !== buildingFilter) return false;
            if (typeFilter !== 'ALL' && l.unitType !== typeFilter) return false;
            if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
            if (search) {
                const q = search.toLowerCase();
                if (!l.plotNumber.toLowerCase().includes(q) && !l.unitType.toLowerCase().includes(q)) return false;
            }
            return true;
        });
    }, [plots, projectFilter, buildingFilter, typeFilter, statusFilter, search]);

    const activeLot: PromoteurPlotItem | undefined =
        filteredPlots.find((l) => l.id === activeLotId) || filteredPlots[0] || plots[0];

    const currentProject = projects.find((p) => p.id === (projectFilter !== 'ALL' ? projectFilter : activeLot?.projectId)) || projects[0];

    const buildings = useMemo(() => Array.from(new Set(plots.map((l) => l.building).filter(Boolean))), [plots]);
    const unitTypes = useMemo(() => Array.from(new Set(plots.map((l) => l.unitType).filter(Boolean))), [plots]);

    const totalCount = filteredPlots.length;
    const availCount = filteredPlots.filter((l) => l.status === 'AVAILABLE').length;
    const resCount = filteredPlots.filter((l) => l.status === 'RESERVED').length;
    const soldCount = filteredPlots.filter((l) => l.status === 'SOLD').length;

    const statusBadge = (st: PlotStatusCode) => {
        if (st === 'AVAILABLE') return <span className={`${ui.badge} ${ui.badgeGreen}`}>Disponible</span>;
        if (st === 'RESERVED') return <span className={`${ui.badge} ${ui.badgeAmber}`}>Réservé</span>;
        if (st === 'SOLD') return <span className={`${ui.badge} ${ui.badgeRed}`}>Vendu</span>;
        return <span className={`${ui.badge} ${ui.badgeSlate}`}>{st}</span>;
    };

    const openEdit = (lot: PromoteurPlotItem) => {
        setFormLot({
            projectId: lot.projectId,
            plotNumber: lot.plotNumber,
            building: lot.building,
            floor: lot.floor,
            unitType: lot.unitType,
            surfaceArea: lot.surfaceArea,
            price: lot.price,
            status: lot.status,
        });
        setActiveLotId(lot.id);
        setModalMode('edit');
    };

    const openCreate = () => {
        setFormLot({
            projectId: currentProject?.id || projects[0]?.id || '',
            plotNumber: `A${110 + plots.length}`,
            building: 'Bât. A',
            floor: 'Étage 1',
            unitType: 'F3',
            surfaceArea: 98,
            price: 45000000,
            status: 'AVAILABLE',
        });
        setModalMode('create');
    };

    return (
        <div className={ui.pageStack}>
            {/* Bandeau projet */}
            {currentProject && (
                <section className={ui.card} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <img
                            src={currentProject.coverImage}
                            alt={currentProject.name}
                            style={{ width: 120, height: 74, borderRadius: 12, objectFit: 'cover' }}
                        />
                        <div>
                            <div style={{ fontSize: 20, fontWeight: 800 }}>{currentProject.name}</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 4, fontSize: 12.5, color: '#64748b' }}>
                                <span className={`${ui.badge} ${ui.badgeViolet}`}>Programme immobilier</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                    <MapPin size={13} /> {currentProject.location}
                                </span>
                                <span>· {currentProject.totalPlots} lots ({currentProject.unitTypesSummary})</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ minWidth: 180 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                                <span style={{ color: '#64748b' }}>Avancement des travaux</span>
                                <strong>{currentProject.progressPercent} %</strong>
                            </div>
                            <div className={ui.progressTrack} style={{ marginTop: 6 }}>
                                <div className={ui.progressFill} style={{ width: `${currentProject.progressPercent}%` }} />
                            </div>
                        </div>
                        <span className={`${ui.badge} ${ui.badgeGreen}`}>En construction</span>
                    </div>
                </section>
            )}

            {/* 4 KPIs Lots */}
            <section className={ui.kpiGrid4}>
                <div className={ui.kpiCard} style={{ background: '#ffffff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#ede9fe', color: '#6d28d9' }}><Layers size={21} /></div>
                    <div>
                        <div className={ui.kpiLabel}>Total des lots</div>
                        <div className={ui.kpiValue}>{totalCount}</div>
                    </div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#ffffff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#dcfce7', color: '#16a34a' }}><CheckCircle2 size={21} /></div>
                    <div>
                        <div className={ui.kpiLabel}>Disponibles</div>
                        <div className={ui.kpiValue}>{availCount}</div>
                    </div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#ffffff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#fef3c7', color: '#d97706' }}><CalendarCheck2 size={21} /></div>
                    <div>
                        <div className={ui.kpiLabel}>Réservés</div>
                        <div className={ui.kpiValue}>{resCount}</div>
                    </div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#ffffff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#fee2e2', color: '#dc2626' }}><Award size={21} /></div>
                    <div>
                        <div className={ui.kpiLabel}>Vendus</div>
                        <div className={ui.kpiValue}>{soldCount}</div>
                    </div>
                </div>
            </section>

            {/* Barre filtres + Ajouter un lot */}
            <section className={ui.card} style={{ padding: '12px 16px' }}>
                <div className={ui.toolbar}>
                    <div className={ui.searchInputWrap} style={{ maxWidth: 260 }}>
                        <Search size={16} className={ui.searchIcon} />
                        <input
                            type="search"
                            className={`${ui.input} ${ui.searchInput}`}
                            placeholder="Rechercher un lot (ex. : A101, F3...)"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                        <select className={ui.select} style={{ width: 'auto' }} value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
                            <option value="ALL">Tous projets</option>
                            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <select className={ui.select} style={{ width: 'auto' }} value={buildingFilter} onChange={(e) => setBuildingFilter(e.target.value)}>
                            <option value="ALL">Bâtiment : Tous</option>
                            {buildings.map((b) => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <select className={ui.select} style={{ width: 'auto' }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                            <option value="ALL">Type : Tous</option>
                            {unitTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <select className={ui.select} style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="ALL">Statut : Tous</option>
                            <option value="AVAILABLE">Disponible</option>
                            <option value="RESERVED">Réservé</option>
                            <option value="SOLD">Vendu</option>
                        </select>
                        <button type="button" className={ui.btnViolet} onClick={openCreate}>
                            <Plus size={15} /> Ajouter un lot
                        </button>
                    </div>
                </div>
            </section>

            {/* Split-view Tableau à gauche + Fiche Détail du lot à droite */}
            <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.85fr) minmax(300px, 1fr)', gap: 16, alignItems: 'start' }}>
                <div className={ui.card} style={{ padding: 0, overflow: 'hidden' }}>
                    <div className={ui.tableWrap}>
                        <table className={ui.table}>
                            <thead>
                                <tr>
                                    <th style={{ width: 34 }}></th>
                                    <th>Lot</th>
                                    <th>Bâtiment / Étage</th>
                                    <th>Type</th>
                                    <th>Surface</th>
                                    <th>Prix (FCFA)</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPlots.map((lot) => {
                                    const isSelected = activeLot?.id === lot.id;
                                    const checked = selectedIds.includes(lot.id);
                                    return (
                                        <tr
                                            key={lot.id}
                                            className={`${ui.tableRowSelectable} ${isSelected ? ui.tableRowSelected : ''}`}
                                            onClick={() => setActiveLotId(lot.id)}
                                        >
                                            <td onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() =>
                                                        setSelectedIds((prev) =>
                                                            checked ? prev.filter((id) => id !== lot.id) : [...prev, lot.id]
                                                        )
                                                    }
                                                />
                                            </td>
                                            <td><strong>{lot.plotNumber}</strong></td>
                                            <td>{lot.building} / {lot.floor}</td>
                                            <td>{lot.unitType}</td>
                                            <td>{lot.surfaceArea} m²</td>
                                            <td>{lot.price.toLocaleString('fr-FR')}</td>
                                            <td>{statusBadge(lot.status)}</td>
                                            <td onClick={(e) => e.stopPropagation()}>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button type="button" className={ui.btnOutline} style={{ padding: '4px 8px' }} onClick={() => openEdit(lot)} aria-label="Modifier">
                                                        <Pencil size={13} />
                                                    </button>
                                                    <button type="button" className={ui.btnOutline} style={{ padding: '4px 8px', color: '#dc2626' }} onClick={() => archivePlot(lot.id)} aria-label="Archiver">
                                                        <Archive size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e6ebf4', fontSize: 12.5 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {selectedIds.length > 0 && (
                                <button
                                    type="button"
                                    className={ui.btnOutline}
                                    onClick={async () => {
                                        for (const id of selectedIds) await archivePlot(id);
                                        setSelectedIds([]);
                                    }}
                                >
                                    Archiver la sélection ({selectedIds.length})
                                </button>
                            )}
                            <span style={{ color: '#64748b' }}>1 – {filteredPlots.length} sur {filteredPlots.length} lots</span>
                        </div>
                    </div>
                </div>

                {/* Panneau Détail du lot */}
                {activeLot && (
                    <aside className={ui.card}>
                        <div className={ui.cardHeader}>
                            <h3 className={ui.cardTitle}>Détail du lot : {activeLot.plotNumber}</h3>
                            <button type="button" className={ui.btnOutline} style={{ padding: 6 }} onClick={() => setActiveLotId('')} aria-label="Fermer">
                                <X size={14} />
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '125px 1fr', gap: 12, alignItems: 'center' }}>
                            <img
                                src={activeLot.images[0] || 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=500'}
                                alt={activeLot.plotNumber}
                                style={{ width: '100%', height: 92, borderRadius: 12, objectFit: 'cover' }}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5 }}>
                                <div>{statusBadge(activeLot.status)}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#475569' }}>
                                    <Building2 size={13} /> {activeLot.building} – {activeLot.floor}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#475569' }}>
                                    <Home size={13} /> Type : <strong>{activeLot.unitType}</strong>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#475569' }}>
                                    <Maximize2 size={13} /> Surface : <strong>{activeLot.surfaceArea} m²</strong>
                                </div>
                                <div style={{ fontWeight: 800, color: '#0f172a' }}>
                                    Prix : {activeLot.price.toLocaleString('fr-FR')} FCFA
                                </div>
                            </div>
                        </div>

                        <div className={ui.tabStrip} style={{ marginTop: 14 }}>
                            <button type="button" className={`${ui.tabBtn} ${detailTab === 'info' ? ui.tabBtnActive : ''}`} onClick={() => setDetailTab('info')}>
                                Informations
                            </button>
                            <button type="button" className={`${ui.tabBtn} ${detailTab === 'docs' ? ui.tabBtnActive : ''}`} onClick={() => setDetailTab('docs')}>
                                Documents
                            </button>
                            <button type="button" className={`${ui.tabBtn} ${detailTab === 'history' ? ui.tabBtnActive : ''}`} onClick={() => setDetailTab('history')}>
                                Historique
                            </button>
                        </div>

                        {detailTab === 'info' && (
                            <div style={{ marginTop: 14 }}>
                                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>Caractéristiques</div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center', fontSize: 11.5 }}>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><BedDouble size={16} color="#6d28d9" /><div>{activeLot.bedrooms} ch.</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><Bath size={16} color="#6d28d9" /><div>{activeLot.bathrooms} sdb</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><UtensilsCrossed size={16} color="#6d28d9" /><div>{activeLot.kitchens} cuis.</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><Sofa size={16} color="#6d28d9" /><div>{activeLot.livingRooms} salon</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><Layers size={16} color="#6d28d9" /><div>{activeLot.balconies} balcon</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><Car size={16} color="#6d28d9" /><div>{activeLot.parking ? 'Parking' : 'Sans'}</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><ArrowUpDown size={16} color="#6d28d9" /><div>{activeLot.hasElevator ? 'Ascenseur' : 'Escalier'}</div></div>
                                    <div style={{ padding: 8, borderRadius: 10, background: '#f8fafc' }}><Snowflake size={16} color="#6d28d9" /><div>{activeLot.hasAC ? 'Clim.' : 'Std'}</div></div>
                                </div>
                            </div>
                        )}

                        {detailTab === 'docs' && (
                            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {(activeLot.documents.length > 0 ? activeLot.documents : ['Fiche_Lot.pdf']).map((d) => (
                                    <div key={d} style={{ padding: 8, borderRadius: 8, background: '#f8fafc', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <FileText size={14} color="#dc2626" /> {d}
                                    </div>
                                ))}
                            </div>
                        )}

                        {detailTab === 'history' && (
                            <div style={{ marginTop: 14, fontSize: 12.5, color: '#475569' }}>
                                Dernière mise à jour : {new Date(activeLot.updatedAt).toLocaleString('fr-FR')}
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 }}>
                            <button type="button" className={ui.btnOutline} onClick={() => openEdit(activeLot)}>
                                <Pencil size={14} /> Modifier le lot
                            </button>
                            <Link href="/promoteur/reservations" className={ui.btnViolet}>
                                <Eye size={14} /> Voir la réservation
                            </Link>
                        </div>
                    </aside>
                )}
            </section>

            {/* Modal Ajouter / Modifier un lot */}
            {modalMode && (
                <div className={ui.modalBackdrop} onClick={() => setModalMode(null)}>
                    <div className={ui.modalCard} onClick={(e) => e.stopPropagation()}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>
                            {modalMode === 'create' ? 'Ajouter un lot / bien' : `Modifier le lot ${formLot.plotNumber}`}
                        </h3>
                        <div className={ui.grid2}>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Projet</label>
                                <select className={ui.select} value={formLot.projectId} onChange={(e) => setFormLot({ ...formLot, projectId: e.target.value })}>
                                    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Numéro / Référence</label>
                                <input className={ui.input} value={formLot.plotNumber} onChange={(e) => setFormLot({ ...formLot, plotNumber: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Bâtiment</label>
                                <input className={ui.input} value={formLot.building} onChange={(e) => setFormLot({ ...formLot, building: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Étage</label>
                                <input className={ui.input} value={formLot.floor} onChange={(e) => setFormLot({ ...formLot, floor: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Type de bien</label>
                                <input className={ui.input} value={formLot.unitType} onChange={(e) => setFormLot({ ...formLot, unitType: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Superficie (m²)</label>
                                <input type="number" className={ui.input} value={formLot.surfaceArea} onChange={(e) => setFormLot({ ...formLot, surfaceArea: Number(e.target.value) })} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Prix (FCFA)</label>
                                <input type="number" className={ui.input} value={formLot.price} onChange={(e) => setFormLot({ ...formLot, price: Number(e.target.value) })} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Statut</label>
                                <select className={ui.select} value={formLot.status} onChange={(e) => setFormLot({ ...formLot, status: e.target.value as PlotStatusCode })}>
                                    <option value="AVAILABLE">Disponible</option>
                                    <option value="RESERVED">Réservé</option>
                                    <option value="SOLD">Vendu</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                            <button type="button" className={ui.btnOutline} onClick={() => setModalMode(null)}>Annuler</button>
                            <button
                                type="button"
                                className={ui.btnViolet}
                                onClick={async () => {
                                    if (modalMode === 'create') {
                                        const created = await createPlot(formLot);
                                        setActiveLotId(created.id);
                                    } else if (activeLot) {
                                        await updatePlot(activeLot.id, formLot);
                                    }
                                    setModalMode(null);
                                }}
                            >
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function MesBiensPage() {
    return (
        <Suspense fallback={<div className={ui.card}>Chargement des biens...</div>}>
            <MesBiensContent />
        </Suspense>
    );
}
