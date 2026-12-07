'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Award, TrendingUp } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

export default function CommercialisationPage() {
    const { projects, reservations } = usePromoteur();
    const confirmedSales = reservations.filter((r) => r.status === 'COMPLETED' || r.status === 'ACCEPTED');
    const totalCA = confirmedSales.reduce((sum, r) => sum + r.amount, 0);

    return (
        <div className={ui.pageStack}>
            <div className={ui.kpiGrid4}>
                <div className={ui.kpiCard} style={{ background: '#f5f3ff' }}>
                    <div className={ui.kpiIcon} style={{ background: '#ede9fe', color: '#6d28d9' }}><TrendingUp size={20} /></div>
                    <div>
                        <div className={ui.kpiLabel}>Volume commercialisé</div>
                        <div className={ui.kpiValue} style={{ fontSize: 19 }}>{totalCA.toLocaleString('fr-FR')} FCFA</div>
                    </div>
                </div>
                <div className={ui.kpiCard} style={{ background: '#ecfdf5' }}>
                    <div className={ui.kpiIcon} style={{ background: '#d1fae5', color: '#16a34a' }}><Award size={20} /></div>
                    <div>
                        <div className={ui.kpiLabel}>Ventes / Réservations validées</div>
                        <div className={ui.kpiValue}>{confirmedSales.length}</div>
                    </div>
                </div>
            </div>

            <div className={ui.card}>
                <div className={ui.cardHeader}>
                    <h3 className={ui.cardTitle}>Performance par projet</h3>
                </div>
                <div className={ui.tableWrap}>
                    <table className={ui.table}>
                        <thead>
                            <tr>
                                <th>Projet</th>
                                <th>Total lots</th>
                                <th>Vendus</th>
                                <th>Réservés</th>
                                <th>Disponibles</th>
                                <th>Taux d&apos;écoulement</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {projects.map((p) => {
                                const rate = p.totalPlots > 0 ? Math.round(((p.soldPlots + p.reservedPlots) / p.totalPlots) * 100) : 0;
                                return (
                                    <tr key={p.id}>
                                        <td><strong>{p.name}</strong></td>
                                        <td>{p.totalPlots}</td>
                                        <td>{p.soldPlots}</td>
                                        <td>{p.reservedPlots}</td>
                                        <td>{p.availablePlots}</td>
                                        <td style={{ minWidth: 160 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <div className={ui.progressTrack}><div className={ui.progressFill} style={{ width: `${rate}%` }} /></div>
                                                <strong>{rate}%</strong>
                                            </div>
                                        </td>
                                        <td>
                                            <Link href={`/promoteur/projets/${p.id}`} className={ui.linkMore}>
                                                Détail <ArrowRight size={13} />
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
