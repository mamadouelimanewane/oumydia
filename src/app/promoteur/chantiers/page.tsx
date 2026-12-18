'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Camera, HardHat, Mic, Plus } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

function ChantiersContent() {
    const searchParams = useSearchParams();
    const { projects, stages, updates, addConstructionUpdate } = usePromoteur();

    const [selectedProjectId, setSelectedProjectId] = useState(searchParams.get('project') || projects[0]?.id || '');
    const [stageId, setStageId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [progressPercent, setProgressPercent] = useState(
        projects.find((p) => p.id === selectedProjectId)?.progressPercent || 65
    );
    const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&fit=crop');
    const [videoUrl, setVideoUrl] = useState('');

    const projectStages = stages.filter((s) => s.projectId === selectedProjectId);
    const projectUpdates = updates.filter((u) => !selectedProjectId || u.projectId === selectedProjectId);

    return (
        <div className={ui.pageStack}>
            <div className={ui.grid2}>
                <section className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}><HardHat size={18} color="#6d28d9" /> Mettre à jour un chantier</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                            <label style={{ fontSize: 12.5, fontWeight: 700 }}>Projet</label>
                            <select
                                className={ui.select}
                                value={selectedProjectId}
                                onChange={(e) => {
                                    setSelectedProjectId(e.target.value);
                                    const p = projects.find((pr) => pr.id === e.target.value);
                                    if (p) setProgressPercent(p.progressPercent);
                                }}
                            >
                                {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.progressPercent}%)</option>)}
                            </select>
                        </div>

                        {projectStages.length > 0 && (
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Étape concernée</label>
                                <select className={ui.select} value={stageId} onChange={(e) => setStageId(e.target.value)}>
                                    <option value="">Avancement global</option>
                                    {projectStages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        )}

                        <div>
                            <label style={{ fontSize: 12.5, fontWeight: 700 }}>Titre de la mise à jour</label>
                            <input className={ui.input} placeholder="Ex. : Pose des menuiseries extérieures" value={title} onChange={(e) => setTitle(e.target.value)} />
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>Commentaire technique</label>
                                <button
                                    type="button"
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: 999, padding: '3px 9px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', color: '#0f2a4a' }}
                                    onClick={() => {
                                        const SpeechRec = typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
                                        if (!SpeechRec) {
                                            setDescription((prev) => prev || 'Contrôle ferraillage et coulage dalle R+2 conformes aux plans.');
                                            return;
                                        }
                                        const rec = new SpeechRec();
                                        rec.lang = 'fr-FR';
                                        rec.onresult = (ev: any) => {
                                            const txt = ev?.results?.[0]?.[0]?.transcript || '';
                                            if (txt) setDescription((prev) => (prev ? `${prev} ${txt}` : txt));
                                        };
                                        rec.start();
                                    }}
                                >
                                    <Mic size={12} aria-hidden="true" /> Dicter (FR / Wolof)
                                </button>
                            </div>
                            <textarea className={ui.textarea} rows={3} placeholder="Observations, contrôles qualité..." value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>

                        <div>
                            <label style={{ fontSize: 12.5, fontWeight: 700 }}>Pourcentage d&apos;avancement : {progressPercent} %</label>
                            <input type="range" min={0} max={100} value={progressPercent} onChange={(e) => setProgressPercent(Number(e.target.value))} style={{ width: '100%' }} />
                        </div>

                        <div className={ui.grid2}>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>URL Photo chantier</label>
                                <input className={ui.input} value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>URL Vidéo (optionnel)</label>
                                <input className={ui.input} placeholder="https://..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
                            </div>
                        </div>

                        <button
                            type="button"
                            className={ui.btnViolet}
                            onClick={async () => {
                                if (!title.trim()) return;
                                await addConstructionUpdate({
                                    projectId: selectedProjectId,
                                    stageId: stageId || undefined,
                                    title,
                                    description,
                                    progressPercent,
                                    photos: photoUrl ? [photoUrl] : [],
                                    videoUrl: videoUrl || undefined,
                                });
                                setTitle('');
                                setDescription('');
                            }}
                        >
                            <Plus size={15} /> Publier la mise à jour
                        </button>
                    </div>
                </section>

                <section className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}><Camera size={18} color="#6d28d9" /> Journal et photos du chantier</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {projectUpdates.map((u) => (
                            <article key={u.id} style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e6ebf4' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}>
                                    <span>{new Date(u.createdAt).toLocaleDateString('fr-FR')} · {u.projectName}</span>
                                    <span className={`${ui.badge} ${ui.badgeViolet}`}>{u.progressPercent} %</span>
                                </div>
                                <div style={{ fontWeight: 800, fontSize: 14.5, marginTop: 4 }}>{u.title}</div>
                                {u.description && <p style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>{u.description}</p>}
                                {u.photos.length > 0 && (
                                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                        {u.photos.map((ph, i) => (
                                            <img key={i} src={ph} alt="" style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 8 }} />
                                        ))}
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default function ChantiersPage() {
    return (
        <Suspense fallback={<div className={ui.card}>Chargement du suivi des chantiers...</div>}>
            <ChantiersContent />
        </Suspense>
    );
}
