'use client';

import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

export default function ParametresPromoteurPage() {
    const { profile, updateProfile } = usePromoteur();
    const [legalName, setLegalName] = useState(profile.legalName);
    const [repName, setRepName] = useState(profile.representativeName);
    const [phone, setPhone] = useState(profile.phone);
    const [saved, setSaved] = useState(false);

    return (
        <div className={ui.pageStack}>
            <div className={ui.grid2}>
                <section className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}>Identité de l&apos;entreprise</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div>
                            <label style={{ fontSize: 12.5, fontWeight: 700 }}>Raison sociale</label>
                            <input className={ui.input} value={legalName} onChange={(e) => setLegalName(e.target.value)} />
                        </div>
                        <div>
                            <label style={{ fontSize: 12.5, fontWeight: 700 }}>Représentant légal</label>
                            <input className={ui.input} value={repName} onChange={(e) => setRepName(e.target.value)} />
                        </div>
                        <div>
                            <label style={{ fontSize: 12.5, fontWeight: 700 }}>Téléphone</label>
                            <input className={ui.input} value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </div>
                        <div className={ui.grid2}>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>RCCM</label>
                                <input className={ui.input} value={profile.rccm} disabled />
                            </div>
                            <div>
                                <label style={{ fontSize: 12.5, fontWeight: 700 }}>NINEA</label>
                                <input className={ui.input} value={profile.ninea} disabled />
                            </div>
                        </div>
                        <button
                            type="button"
                            className={ui.btnViolet}
                            onClick={() => {
                                updateProfile({ legalName, representativeName: repName, phone });
                                setSaved(true);
                                setTimeout(() => setSaved(false), 2500);
                            }}
                        >
                            Enregistrer les modifications
                        </button>
                        {saved && <span style={{ color: '#16a34a', fontSize: 13, fontWeight: 700 }}>✓ Paramètres mis à jour.</span>}
                    </div>
                </section>

                <section className={ui.card}>
                    <div className={ui.cardHeader}>
                        <h3 className={ui.cardTitle}><ShieldCheck size={18} color="#16a34a" /> Certification NOUR IMMO</h3>
                        <span className={`${ui.badge} ${ui.badgeGreen}`}><CheckCircle2 size={12} /> Compte vérifié</span>
                    </div>
                    <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
                        Conformément aux règles de gestion NOUR IMMO, seuls les promoteurs dont le RCCM, le NINEA et la pièce du représentant sont validés peuvent publier publiquement leurs programmes sur le portail.
                    </p>
                </section>
            </div>
        </div>
    );
}
