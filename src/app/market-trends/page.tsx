'use client';

import { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, MapPin, BarChart2, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
    SENEGAL_ZONE_BENCHMARKS,
    analyzeListingPrice,
    calculateSenegalNotaryFees,
} from '@/lib/noor-intelligence';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const options = {
    responsive: true,
    plugins: {
        legend: {
            position: 'top' as const,
        },
        title: {
            display: true,
            text: 'Évolution des Prix au m² (FCFA)',
        },
    },
};

const labels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];

const data = {
    labels,
    datasets: [
        {
            label: 'Almadies',
            data: [1200000, 1250000, 1240000, 1300000, 1350000, 1400000],
            borderColor: 'rgb(255, 99, 132)',
            backgroundColor: 'rgba(255, 99, 132, 0.5)',
        },
        {
            label: 'Plateau',
            data: [1000000, 1000000, 1050000, 1050000, 1100000, 1150000],
            borderColor: 'rgb(53, 162, 235)',
            backgroundColor: 'rgba(53, 162, 235, 0.5)',
        },
        {
            label: 'Mermoz',
            data: [800000, 820000, 850000, 880000, 900000, 920000],
            borderColor: 'rgb(75, 192, 192)',
            backgroundColor: 'rgba(75, 192, 192, 0.5)',
        },
    ],
};

export default function MarketTrendsPage() {
    const [selectedZone, setSelectedZone] = useState(SENEGAL_ZONE_BENCHMARKS[0].zone);
    const [extPrice, setExtPrice] = useState('25000000');
    const [extSurface, setExtSurface] = useState('500');
    const [extIsLand, setExtIsLand] = useState(true);
    const [extZone, setExtZone] = useState('Diamniadio');

    const activeBenchmark = useMemo(
        () => SENEGAL_ZONE_BENCHMARKS.find((z) => z.zone === selectedZone) || SENEGAL_ZONE_BENCHMARKS[0],
        [selectedZone],
    );

    const dealResult = useMemo(
        () =>
            analyzeListingPrice({
                price: Number(extPrice) || 0,
                surface: Number(extSurface) || 1,
                isLand: extIsLand,
                locationText: extZone,
            }),
        [extPrice, extSurface, extIsLand, extZone],
    );

    const allInResult = useMemo(
        () => calculateSenegalNotaryFees(Number(extPrice) || 0, false),
        [extPrice],
    );

    return (
        <div className="container" style={{ padding: '60px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <h1 style={{ fontSize: '40px', fontWeight: 'bold', marginBottom: '16px' }}>Tendances du Marché</h1>
                <p style={{ fontSize: '18px', color: '#666', maxWidth: '600px', margin: '0 auto' }}>
                    Analysez les prix de l'immobilier à Dakar et Saly pour faire les meilleurs investissements.
                </p>
            </div>

            {/* Top Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '60px' }}>
                <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: '#718096', fontWeight: 600 }}>Prix Moyen (Dakar)</span>
                        <TrendingUp color="#38A169" />
                    </div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--text-primary)' }}>950,000 F</div>
                    <div style={{ color: '#718096', fontSize: '14px' }}>par m² • <span style={{ color: '#38A169', fontWeight: 'bold' }}>+5.2%</span> ce mois</div>
                </div>

                <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: '#718096', fontWeight: 600 }}>Quartier le plus cher</span>
                        <MapPin color="#D69E2E" />
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '8px' }}>Almadies</div>
                    <div style={{ color: '#718096', fontSize: '14px' }}>1,400,000 F / m²</div>
                </div>

                <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: '#718096', fontWeight: 600 }}>Zone en baisse</span>
                        <TrendingDown color="#E53E3E" />
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '8px' }}>Yoff Tonghor</div>
                    <div style={{ color: '#718096', fontSize: '14px' }}><span style={{ color: '#E53E3E', fontWeight: 'bold' }}>-2.1%</span> ce trimestre</div>
                </div>
            </div>

            {/* Chart Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px' }}>
                <div style={{ background: 'white', padding: '32px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
                    <Line options={options} data={data} />
                </div>

                {/* Score Quartier Widget */}
                <div style={{ background: '#F7FAFC', padding: '32px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <BarChart2 /> Score Quartier &amp; TER / AIBD
                    </h3>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Sélectionnez une zone</label>
                        <select
                            value={selectedZone}
                            onChange={(e) => setSelectedZone(e.target.value)}
                            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #CBD5E0', background: 'white' }}
                        >
                            {SENEGAL_ZONE_BENCHMARKS.map((z) => (
                                <option key={z.zone} value={z.zone}>{z.zone} ({z.city})</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'grid', gap: '12px' }}>
                        <div style={{ padding: '12px', background: 'white', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>Terrain viabilisé moyen / m²</div>
                            <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f2a4a' }}>
                                {activeBenchmark.landPricePerSqm.toLocaleString('fr-FR')} FCFA
                            </div>
                        </div>
                        <div style={{ padding: '12px', background: 'white', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>Bâti moyen / m²</div>
                            <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f2a4a' }}>
                                {activeBenchmark.builtPricePerSqm.toLocaleString('fr-FR')} FCFA
                            </div>
                        </div>
                        <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
                            <div style={{ fontSize: '12px', color: '#166534' }}>Potentiel de plus-value à 5 ans</div>
                            <div style={{ fontSize: '20px', fontWeight: 800, color: '#15803d' }}>
                                +{activeBenchmark.appreciation5yPercent} %
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '18px', padding: '14px', background: 'white', borderRadius: '12px', fontSize: '13.5px', color: '#475569' }}>
                        <strong>Ancrages :</strong> {activeBenchmark.infrastructure.join(' · ')}
                        <div style={{ marginTop: 6, fontStyle: 'italic' }}>{activeBenchmark.highlight}</div>
                    </div>
                </div>
            </div>

            {/* Détecteur d'Annonce Externe & Bonne Affaire */}
            <section
                aria-labelledby="detector-heading"
                style={{
                    marginTop: '48px',
                    background: 'white',
                    padding: 'clamp(20px, 4vw, 32px)',
                    borderRadius: '20px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 24px rgba(7, 30, 56, 0.06)',
                }}
            >
                <div style={{ marginBottom: '20px' }}>
                    <h2 id="detector-heading" style={{ fontSize: '24px', fontWeight: 800, color: '#0f2a4a', display: 'flex', alignItems: 'center', gap: '10px', margin: '0 0 6px' }}>
                        <ShieldCheck color="#e9b842" />
                        <span>Détecteur d&apos;Annonce Externe &amp; Bonne Affaire</span>
                    </h2>
                    <p style={{ margin: 0, color: '#475569', fontSize: '15px' }}>
                        Vous avez repéré un bien ou un terrain ailleurs ? Comparez instantanément son prix au m² avec le marché sénégalais et estimez les frais de notaire réels.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: 6 }}>Zone / Quartier</label>
                        <select
                            value={extZone}
                            onChange={(e) => setExtZone(e.target.value)}
                            aria-label="Zone de l'annonce à analyser"
                            style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E0' }}
                        >
                            {SENEGAL_ZONE_BENCHMARKS.map((z) => (
                                <option key={z.zone} value={z.zone}>{z.zone} ({z.city})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: 6 }}>Type de bien</label>
                        <select
                            value={extIsLand ? 'LAND' : 'BUILT'}
                            onChange={(e) => setExtIsLand(e.target.value === 'LAND')}
                            aria-label="Type de bien à analyser"
                            style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E0' }}
                        >
                            <option value="LAND">Terrain nu / lot</option>
                            <option value="BUILT">Villa / Appartement</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: 6 }}>Prix demandé (FCFA)</label>
                        <input
                            type="number"
                            value={extPrice}
                            onChange={(e) => setExtPrice(e.target.value)}
                            aria-label="Prix demandé en FCFA"
                            style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E0' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: 6 }}>Surface (m²)</label>
                        <input
                            type="number"
                            value={extSurface}
                            onChange={(e) => setExtSurface(e.target.value)}
                            aria-label="Surface en mètres carrés"
                            style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E0' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                    <div style={{ padding: '16px', borderRadius: '14px', background: dealResult.verdict === 'ALERTE_SOUS_COTE' ? '#fef2f2' : '#f0fdf4', border: '1px solid #cbd5e1' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>Verdict Marché NOOR IMMO</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: dealResult.verdict === 'ALERTE_SOUS_COTE' ? '#b91c1c' : '#0f2a4a', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                            {dealResult.verdict === 'ALERTE_SOUS_COTE' ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} color="#16a34a" />}
                            <span>{dealResult.verdictLabel}</span>
                        </div>
                        <div style={{ fontSize: '13px', color: '#475569', marginTop: 4 }}>
                            {dealResult.pricePerSqm.toLocaleString('fr-FR')} F/m² vs moyenne {dealResult.marketAvgPerSqm.toLocaleString('fr-FR')} F/m²
                        </div>
                    </div>

                    <div style={{ padding: '16px', borderRadius: '14px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>Coût Réel Clé en Main (Notaire + DGID)</div>
                        <div style={{ fontSize: '18px', fontWeight: 900, color: '#0f2a4a', marginTop: 4 }}>
                            {allInResult.totalAllInPrice.toLocaleString('fr-FR')} FCFA
                        </div>
                        <div style={{ fontSize: '13px', color: '#475569', marginTop: 4 }}>
                            dont +{allInResult.totalClosingFees.toLocaleString('fr-FR')} FCFA de frais ({allInResult.closingPercent} %)
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
