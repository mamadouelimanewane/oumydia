'use client';

import React from 'react';
import { Mail, Phone, UserCheck } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

const TEAM = [
    { name: 'Khadija Mbaye', role: 'Responsable Commerciale', phone: '+221 77 650 11 22', email: 'k.mbaye@senegalbatir.sn', projects: 'Résidence Les Alizés, Lotissement Diamant' },
    { name: 'Mamadou Seck', role: 'Conseiller Immobilier Senior', phone: '+221 77 320 44 89', email: 'm.seck@senegalbatir.sn', projects: 'Villas Noura, Résidence Horizon' },
    { name: 'Ing. Moussa Ndiaye', role: 'Chef de Projet Chantier', phone: '+221 78 109 77 65', email: 'm.ndiaye@senegalbatir.sn', projects: 'Tous chantiers actifs' },
];

export default function EquipePage() {
    const { prospects } = usePromoteur();

    return (
        <div className={ui.pageStack}>
            <div className={ui.grid3}>
                {TEAM.map((m) => {
                    const assignedCount = prospects.filter((p) => p.assignedAgent === m.name).length;
                    return (
                        <div key={m.email} className={ui.card}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#ede9fe', color: '#6d28d9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                                    <UserCheck size={20} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: 15 }}>{m.name}</div>
                                    <div style={{ fontSize: 12.5, color: '#6d28d9', fontWeight: 600 }}>{m.role}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: '#475569' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={13} /> {m.phone}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={13} /> {m.email}</div>
                                <div style={{ marginTop: 6 }}><strong>Projets :</strong> {m.projects}</div>
                                <div><span className={`${ui.badge} ${ui.badgeViolet}`}>{assignedCount} prospects assignés</span></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
