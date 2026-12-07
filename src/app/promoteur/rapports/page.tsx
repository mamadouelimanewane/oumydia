'use client';

import React from 'react';
import { BarChart3, Download } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

export default function RapportsPage() {
    const { projects, reservations, prospects } = usePromoteur();

    const exportCsv = () => {
        const header = 'Projet,Categorie,Localisation,TotalLots,Disponibles,Reserves,Vendus,Avancement\n';
        const rows = projects
            .map((p) => `"${p.name}","${p.category}","${p.location}",${p.totalPlots},${p.availablePlots},${p.reservedPlots},${p.soldPlots},${p.progressPercent}%`)
            .join('\n');
        const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nour-immo-rapport-promoteur-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className={ui.pageStack}>
            <div className={ui.card}>
                <div className={ui.cardHeader}>
                    <h3 className={ui.cardTitle}><BarChart3 size={18} color="#6d28d9" /> Export des performances NOUR IMMO</h3>
                    <button type="button" className={ui.btnViolet} onClick={exportCsv}>
                        <Download size={15} /> Exporter en CSV
                    </button>
                </div>
                <p style={{ fontSize: 13.5, color: '#475569' }}>
                    Synthèse en temps réel : <strong>{projects.length} projets</strong>, <strong>{reservations.length} demandes de réservation</strong> et <strong>{prospects.length} prospects</strong> suivis.
                </p>
            </div>
        </div>
    );
}
