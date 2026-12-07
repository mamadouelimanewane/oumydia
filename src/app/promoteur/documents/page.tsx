'use client';

import React, { useState } from 'react';
import { CheckCircle2, FileText, FolderOpen, Plus } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

export default function DocumentsPage() {
    const { projects, documents, addDocument } = usePromoteur();
    const [projectId, setProjectId] = useState(projects[0]?.id || '');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<'JURIDIQUE' | 'TECHNIQUE' | 'ENVIRONNEMENTAL' | 'FINANCIER'>('JURIDIQUE');
    const [authority, setAuthority] = useState('Direction des Domaines');

    return (
        <div className={ui.pageStack}>
            <div className={ui.grid2}>
                <section className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}><Plus size={18} color="#6d28d9" /> Ajouter un document projet</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <select className={ui.select} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <input className={ui.input} placeholder="Nom du document (ex. : Attestation_Conformite.pdf)" value={title} onChange={(e) => setTitle(e.target.value)} />
                        <select className={ui.select} value={category} onChange={(e) => setCategory(e.target.value as any)}>
                            <option value="JURIDIQUE">Juridique (TF, Bail, Permis)</option>
                            <option value="TECHNIQUE">Technique (Plans, Notice)</option>
                            <option value="ENVIRONNEMENTAL">Environnemental</option>
                            <option value="FINANCIER">Financier</option>
                        </select>
                        <input className={ui.input} placeholder="Autorité émettrice" value={authority} onChange={(e) => setAuthority(e.target.value)} />
                        <button
                            type="button"
                            className={ui.btnViolet}
                            onClick={() => {
                                if (!title.trim()) return;
                                const proj = projects.find((p) => p.id === projectId);
                                addDocument({
                                    projectId,
                                    projectName: proj?.name || 'Projet',
                                    title,
                                    category,
                                    status: 'VALIDATED',
                                    authority,
                                    fileUrl: '#',
                                    fileSize: 1.5,
                                });
                                setTitle('');
                            }}
                        >
                            Enregistrer le document
                        </button>
                    </div>
                </section>

                <section className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}><FolderOpen size={18} color="#6d28d9" /> Coffre-fort documentaire ({documents.length})</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {documents.map((d) => (
                            <div key={d.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 10, background: '#f8fafc' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <FileText size={17} color="#dc2626" />
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 13 }}>{d.title}</div>
                                        <div style={{ fontSize: 11.5, color: '#64748b' }}>{d.projectName} · {d.category} · {d.authority}</div>
                                    </div>
                                </div>
                                <span className={`${ui.badge} ${ui.badgeGreen}`}><CheckCircle2 size={12} /> Validé</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
