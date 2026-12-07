'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
    Archive,
    ArrowRight,
    Building2,
    Car,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Copy,
    Download,
    Dumbbell,
    FileText,
    HardHat,
    Layers,
    MapPin,
    Pencil,
    Play,
    Plus,
    ShieldCheck,
    Trees,
    Waves,
} from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

const TABS = [
    { id: 'overview', label: 'Vue d’ensemble' },
    { id: 'lots', label: 'Lots et disponibilités' },
    { id: 'works', label: 'Suivi des travaux' },
    { id: 'reservations', label: 'Réservations' },
    { id: 'documents', label: 'Documents' },
    { id: 'sales', label: 'Commercialisation' },
    { id: 'stats', label: 'Statistiques' },
] as const;

export default function DetailProjetPage() {
    const params = useParams();
    const router = useRouter();
    const projectId = String(params.id);
    const {
        projects,
        plots,
        reservations,
        stages,
        updates,
        documents,
        duplicateProject,
        archiveProject,
        updateProject,
        addConstructionUpdate,
    } = usePromoteur();

    const project = projects.find((p) => p.id === projectId) || projects[0];
    const [tab, setTab] = useState<(typeof TABS)[number]['id']>('overview');
    const [imgIdx, setImgIdx] = useState(0);
    const [editModal, setEditModal] = useState(false);
    const [editName, setEditName] = useState(project?.name || '');
    const [editDesc, setEditDesc] = useState(project?.description || '');
    const [workTitle, setWorkTitle] = useState('');
    const [workProgress, setWorkProgress] = useState(project?.progressPercent || 65);

    const projectPlots = useMemo(() => plots.filter((l) => l.projectId === project?.id), [plots, project?.id]);
    const projectReservations = useMemo(() => reservations.filter((r) => r.projectId === project?.id), [reservations, project?.id]);
    const projectStages = useMemo(() => stages.filter((s) => s.projectId === project?.id), [stages, project?.id]);
    const projectUpdates = useMemo(() => updates.filter((u) => u.projectId === project?.id), [updates, project?.id]);
    const projectDocs = useMemo(() => documents.filter((d) => d.projectId === project?.id), [documents, project?.id]);

    if (!project) {
        return <div className={ui.card}>Projet introuvable.</div>;
    }

    const gallery = project.gallery.length > 0 ? project.gallery : [project.coverImage];

    const amenityIcon = (name: string) => {
        const lower = name.toLowerCase();
        if (lower.includes('piscine')) return <Waves size={18} color="#6d28d9" />;
        if (lower.includes('sport')) return <Dumbbell size={18} color="#6d28d9" />;
        if (lower.includes('parking')) return <Car size={18} color="#6d28d9" />;
        if (lower.includes('sécurité')) return <ShieldCheck size={18} color="#6d28d9" />;
        if (lower.includes('ascenseur')) return <Layers size={18} color="#6d28d9" />;
        return <Trees size={18} color="#6d28d9" />;
    };

    return (
        <div className={ui.pageStack}>
            {/* En-tête fiche projet */}
            <section className={ui.card}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) 1fr auto', gap: 18, alignItems: 'start' }}>
                    <div style={{ position: 'relative', height: 170, borderRadius: 14, overflow: 'hidden' }}>
                        <img
                            src={gallery[imgIdx % gallery.length]}
                            alt={project.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {gallery.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setImgIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                                    style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    aria-label="Photo précédente"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setImgIdx((i) => (i + 1) % gallery.length)}
                                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    aria-label="Photo suivante"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </>
                        )}
                        <span style={{ position: 'absolute', right: 8, bottom: 8, padding: '2px 8px', borderRadius: 999, background: 'rgba(15,23,42,0.75)', color: '#fff', fontSize: 11, fontWeight: 700 }}>
                            {(imgIdx % gallery.length) + 1}/{gallery.length}
                        </span>
                    </div>

                    <div>
                        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{project.name}</h2>
                        <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                            <span className={`${ui.badge} ${project.category === 'PROGRAM' ? ui.badgeViolet : ui.badgeBlue}`}>
                                <Building2 size={12} /> {project.category === 'PROGRAM' ? 'Programme immobilier' : 'Bien individuel'}
                            </span>
                            <span style={{ fontSize: 13, color: '#475569', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <MapPin size={14} /> {project.location}
                            </span>
                        </div>
                        <p style={{ marginTop: 10, fontSize: 13.5, color: '#475569', lineHeight: 1.5 }}>{project.description}</p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 250 }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                className={ui.btnViolet}
                                onClick={() => {
                                    setEditName(project.name);
                                    setEditDesc(project.description);
                                    setEditModal(true);
                                }}
                            >
                                <Pencil size={14} /> Modifier
                            </button>
                            <button type="button" className={ui.btnOutline} onClick={() => duplicateProject(project.id)}>
                                <Copy size={14} /> Dupliquer
                            </button>
                            <button
                                type="button"
                                className={ui.btnOutline}
                                onClick={async () => {
                                    await archiveProject(project.id);
                                    router.push('/promoteur/projets');
                                }}
                            >
                                <Archive size={14} /> Archiver
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <div style={{ padding: 10, borderRadius: 12, background: '#f8fafc', border: '1px solid #e6ebf4' }}>
                                <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Statut du projet</div>
                                <span className={`${ui.badge} ${ui.badgeGreen}`} style={{ marginTop: 6 }}>
                                    <HardHat size={12} /> {project.status === 'COMPLETED' ? 'Livré' : 'En construction'}
                                </span>
                            </div>
                            <div style={{ padding: 10, borderRadius: 12, background: '#f8fafc', border: '1px solid #e6ebf4' }}>
                                <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>Avancement global</div>
                                <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>{project.progressPercent} %</div>
                                <div className={ui.progressTrack} style={{ marginTop: 4 }}>
                                    <div className={ui.progressFill} style={{ width: `${project.progressPercent}%` }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Onglets */}
                <div className={ui.tabStrip} style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #e6ebf4' }}>
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            className={`${ui.tabBtn} ${tab === t.id ? ui.tabBtnActive : ''}`}
                            onClick={() => setTab(t.id)}
                        >
                            {t.label}
                            {t.id === 'reservations' ? ` (${projectReservations.length})` : ''}
                        </button>
                    ))}
                </div>
            </section>

            {/* Vue d'ensemble */}
            {tab === 'overview' && (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) 2fr', gap: 16 }}>
                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Informations générales</h3>
                            </div>
                            <dl style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 10, fontSize: 13 }}>
                                <dt style={{ color: '#64748b' }}>Type de projet :</dt>
                                <dd style={{ fontWeight: 700 }}>{project.category === 'PROGRAM' ? 'Programme immobilier' : 'Bien individuel'}</dd>
                                <dt style={{ color: '#64748b' }}>Nombre de lots :</dt>
                                <dd style={{ fontWeight: 700 }}>{project.totalPlots} unités</dd>
                                <dt style={{ color: '#64748b' }}>Types :</dt>
                                <dd style={{ fontWeight: 700 }}>{project.unitTypesSummary || project.subType}</dd>
                                <dt style={{ color: '#64748b' }}>Surface :</dt>
                                <dd style={{ fontWeight: 700 }}>{project.surfaceRange || 'Standard'}</dd>
                                <dt style={{ color: '#64748b' }}>Prix :</dt>
                                <dd style={{ fontWeight: 700 }}>à partir de {project.priceFrom.toLocaleString('fr-FR')} FCFA</dd>
                                <dt style={{ color: '#64748b' }}>Livraison prévue :</dt>
                                <dd style={{ fontWeight: 700 }}>{project.deliveryDate || 'Décembre 2026'}</dd>
                            </dl>
                        </div>

                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Avancement des travaux</h3>
                                <button type="button" className={ui.linkMore} style={{ background: 'none', border: 'none' }} onClick={() => setTab('works')}>
                                    Mettre à jour <ArrowRight size={14} />
                                </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16, alignItems: 'center' }}>
                                <div>
                                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, projectStages.length)}, 1fr)`, gap: 6 }}>
                                        {projectStages.map((st) => (
                                            <div key={st.id} style={{ textAlign: 'center' }}>
                                                <div
                                                    style={{
                                                        width: 26,
                                                        height: 26,
                                                        margin: '0 auto 5px',
                                                        borderRadius: '50%',
                                                        background: st.status === 'COMPLETED' ? '#16a34a' : st.status === 'IN_PROGRESS' ? '#fff' : '#f1f5f9',
                                                        border: st.status === 'IN_PROGRESS' ? '4px solid #6d28d9' : st.status === 'COMPLETED' ? 'none' : '2px solid #cbd5e1',
                                                        color: '#fff',
                                                        fontSize: 12,
                                                        fontWeight: 800,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    {st.status === 'COMPLETED' ? '✓' : ''}
                                                </div>
                                                <div style={{ fontSize: 11.5, fontWeight: 700 }}>{st.name}</div>
                                                <div style={{ fontSize: 11, color: '#64748b' }}>
                                                    {st.status === 'COMPLETED' ? 'Terminé' : st.status === 'IN_PROGRESS' ? `${st.progressPercent} %` : 'À venir'}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className={ui.progressTrack} style={{ marginTop: 14 }}>
                                        <div className={ui.progressFill} style={{ width: `${project.progressPercent}%` }} />
                                    </div>
                                </div>

                                <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', height: 120 }}>
                                    <img
                                        src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&fit=crop"
                                        alt="Suivi vidéo chantier"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <span style={{ width: 42, height: 42, borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a' }}>
                                            <Play size={18} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1fr', gap: 16 }}>
                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Équipements et services</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                {(project.amenities.length ? project.amenities : ['Parking', 'Sécurité 24h/24']).map((am) => (
                                    <div key={am} style={{ padding: 10, borderRadius: 10, background: '#f8fafc', textAlign: 'center', fontSize: 11.5, fontWeight: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                                        {amenityIcon(am)}
                                        <span>{am}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Lots et disponibilités ({project.totalPlots})</h3>
                                <Link href={`/promoteur/biens?project=${project.id}`} className={ui.btnViolet} style={{ padding: '6px 12px', fontSize: 12 }}>
                                    <Plus size={14} /> Ajouter un lot
                                </Link>
                            </div>
                            <div className={ui.tableWrap}>
                                <table className={ui.table}>
                                    <thead>
                                        <tr>
                                            <th>Lot</th>
                                            <th>Type</th>
                                            <th>Surface</th>
                                            <th>Prix (FCFA)</th>
                                            <th>Statut</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {projectPlots.slice(0, 4).map((lot) => (
                                            <tr key={lot.id}>
                                                <td><strong>{lot.plotNumber}</strong></td>
                                                <td>{lot.unitType}</td>
                                                <td>{lot.surfaceArea} m²</td>
                                                <td>{lot.price.toLocaleString('fr-FR')}</td>
                                                <td>
                                                    <span className={`${ui.badge} ${lot.status === 'AVAILABLE' ? ui.badgeGreen : lot.status === 'RESERVED' ? ui.badgeAmber : ui.badgeRed}`}>
                                                        {lot.status === 'AVAILABLE' ? 'Disponible' : lot.status === 'RESERVED' ? 'Réservé' : 'Vendu'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div style={{ textAlign: 'center', marginTop: 10 }}>
                                <Link href={`/promoteur/biens?project=${project.id}`} className={ui.linkMore}>
                                    Voir tous les lots ({project.totalPlots}) <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>

                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Documents du projet</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {(projectDocs.length > 0 ? projectDocs : documents.slice(0, 4)).map((doc) => (
                                    <div key={doc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 10, background: '#f8fafc', fontSize: 12.5 }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                                            <FileText size={15} color="#dc2626" /> {doc.title}
                                        </span>
                                        <Download size={14} color="#64748b" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className={ui.grid2}>
                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Galerie médias</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                                {gallery.slice(0, 4).map((url, idx) => (
                                    <img key={idx} src={url} alt="" style={{ width: '100%', height: 78, objectFit: 'cover', borderRadius: 10 }} />
                                ))}
                            </div>
                        </div>

                        <div className={ui.card}>
                            <div className={ui.cardHeader}>
                                <h3 className={ui.cardTitle}>Dernières mises à jour</h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {projectUpdates.slice(0, 3).map((u) => (
                                    <div key={u.id} style={{ display: 'flex', gap: 10, fontSize: 12.5, padding: '8px 10px', borderRadius: 10, background: '#f8fafc' }}>
                                        <strong style={{ minWidth: 86, color: '#6d28d9' }}>{new Date(u.createdAt).toLocaleDateString('fr-FR')}</strong>
                                        <span>{u.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {tab === 'lots' && (
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Lots du projet ({projectPlots.length})</h3>
                        <Link href={`/promoteur/biens?project=${project.id}`} className={ui.btnViolet}>
                            Ouvrir le gestionnaire de lots <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className={ui.tableWrap}>
                        <table className={ui.table}>
                            <thead>
                                <tr>
                                    <th>Lot</th>
                                    <th>Bâtiment / Étage</th>
                                    <th>Type</th>
                                    <th>Surface</th>
                                    <th>Prix (FCFA)</th>
                                    <th>Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                {projectPlots.map((lot) => (
                                    <tr key={lot.id}>
                                        <td><strong>{lot.plotNumber}</strong></td>
                                        <td>{lot.building} / {lot.floor}</td>
                                        <td>{lot.unitType}</td>
                                        <td>{lot.surfaceArea} m²</td>
                                        <td>{lot.price.toLocaleString('fr-FR')}</td>
                                        <td>
                                            <span className={`${ui.badge} ${lot.status === 'AVAILABLE' ? ui.badgeGreen : lot.status === 'RESERVED' ? ui.badgeAmber : ui.badgeRed}`}>
                                                {lot.status === 'AVAILABLE' ? 'Disponible' : lot.status === 'RESERVED' ? 'Réservé' : 'Vendu'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'works' && (
                <div className={ui.grid2}>
                    <div className={ui.card}>
                        <div className={ui.cardHeader}>
                            <h3 className={ui.cardTitle}>Publier une mise à jour chantier</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <input
                                className={ui.input}
                                placeholder="Ex. : Finition des façades bloc A"
                                value={workTitle}
                                onChange={(e) => setWorkTitle(e.target.value)}
                            />
                            <div>
                                <label style={{ fontSize: 13, fontWeight: 700 }}>Avancement global ({workProgress}%)</label>
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={workProgress}
                                    onChange={(e) => setWorkProgress(Number(e.target.value))}
                                    style={{ width: '100%' }}
                                />
                            </div>
                            <button
                                type="button"
                                className={ui.btnViolet}
                                onClick={async () => {
                                    if (!workTitle.trim()) return;
                                    await addConstructionUpdate({
                                        projectId: project.id,
                                        title: workTitle,
                                        description: 'Mise à jour enregistrée depuis le détail du projet.',
                                        progressPercent: workProgress,
                                        photos: [],
                                    });
                                    setWorkTitle('');
                                }}
                            >
                                Enregistrer la mise à jour
                            </button>
                        </div>
                    </div>

                    <div className={ui.card}>
                        <div className={ui.cardHeader}>
                            <h3 className={ui.cardTitle}>Historique chantier</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {projectUpdates.map((u) => (
                                <div key={u.id} style={{ padding: 12, borderRadius: 12, background: '#f8fafc' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}>
                                        <span>{new Date(u.createdAt).toLocaleDateString('fr-FR')} · {u.authorName}</span>
                                        <strong>{u.progressPercent} %</strong>
                                    </div>
                                    <div style={{ fontWeight: 700, marginTop: 4 }}>{u.title}</div>
                                    <p style={{ fontSize: 12.5, color: '#475569', marginTop: 4 }}>{u.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {tab === 'reservations' && (
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Réservations du projet ({projectReservations.length})</h3>
                        <Link href="/promoteur/reservations" className={ui.linkMore}>Gérer toutes les réservations <ArrowRight size={14} /></Link>
                    </div>
                    <div className={ui.tableWrap}>
                        <table className={ui.table}>
                            <thead>
                                <tr><th>Réf.</th><th>Client</th><th>Lot</th><th>Type</th><th>Montant</th><th>Statut</th></tr>
                            </thead>
                            <tbody>
                                {projectReservations.map((r) => (
                                    <tr key={r.id}>
                                        <td><strong>{r.reference}</strong></td>
                                        <td>{r.clientName}</td>
                                        <td>{r.unitLabel}</td>
                                        <td>{r.operationType === 'SALE' ? 'Vente' : 'Location'}</td>
                                        <td>{r.amount.toLocaleString('fr-FR')} FCFA</td>
                                        <td><span className={`${ui.badge} ${r.status === 'PENDING' ? ui.badgeAmber : ui.badgeGreen}`}>{r.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {(tab === 'documents' || tab === 'sales' || tab === 'stats') && (
                <div className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>
                            <CheckCircle2 size={18} color="#16a34a" /> Synthèse {TABS.find((t) => t.id === tab)?.label}
                        </h3>
                    </div>
                    <p style={{ fontSize: 13.5, color: '#475569' }}>
                        Disponibles : <strong>{project.availablePlots}</strong> · Réservés : <strong>{project.reservedPlots}</strong> · Vendus : <strong>{project.soldPlots}</strong> · Avancement : <strong>{project.progressPercent} %</strong>.
                    </p>
                </div>
            )}

            {editModal && (
                <div className={ui.modalBackdrop} onClick={() => setEditModal(false)}>
                    <div className={ui.modalCard} onClick={(e) => e.stopPropagation()}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>Modifier le projet</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <input className={ui.input} value={editName} onChange={(e) => setEditName(e.target.value)} />
                            <textarea className={ui.textarea} rows={4} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                <button type="button" className={ui.btnOutline} onClick={() => setEditModal(false)}>Annuler</button>
                                <button
                                    type="button"
                                    className={ui.btnViolet}
                                    onClick={async () => {
                                        await updateProject(project.id, { name: editName, description: editDesc });
                                        setEditModal(false);
                                    }}
                                >
                                    Enregistrer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
