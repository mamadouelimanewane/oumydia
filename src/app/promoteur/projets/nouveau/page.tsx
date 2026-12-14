'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Building2, Check, Home, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { usePromoteur } from '@/context/PromoteurContext';
import ui from '@/components/promoteur/promoteur.module.css';

const STEPS = [
    'Type de publication',
    'Informations générales',
    'Localisation',
    'Caractéristiques et lots',
    'Médias et documents',
    'Prix et publication',
];

const AMENITY_CHOICES = ['Piscine', 'Salle de sport', 'Parking', 'Sécurité 24h/24', 'Ascenseur', 'Espace vert'];

function NouveauProjetWizardInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { createProject, profile } = usePromoteur();

    const initialCat = searchParams.get('category') === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'PROGRAM';
    const [step, setStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        category: initialCat as 'PROGRAM' | 'INDIVIDUAL',
        subType: initialCat === 'INDIVIDUAL' ? 'Villa' : 'Résidence',
        name: '',
        description: '',
        totalPlots: 10,
        unitTypesSummary: 'F2 – F3 – F4',
        deliveryDate: '2027-06-30',
        city: 'Dakar',
        commune: 'Almadies',
        location: 'Route des Almadies',
        region: 'Dakar',
        amenities: ['Parking', 'Sécurité 24h/24'] as string[],
        coverImage: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop&q=80',
        videoUrl: '',
        administrativeDocs: [] as string[],
        priceFrom: 35000000,
        surfaceRange: 'de 65 à 150 m²',
        publishNow: true,
    });

    const [lots, setLots] = useState([
        { plotNumber: 'A101', building: 'Bât. A', floor: 'Étage 1', unitType: 'F3', surfaceArea: 98, price: 45000000 },
        { plotNumber: 'A102', building: 'Bât. A', floor: 'Étage 1', unitType: 'F4', surfaceArea: 128, price: 60000000 },
    ]);

    const toggleAmenity = (item: string) => {
        setForm((f) => ({
            ...f,
            amenities: f.amenities.includes(item) ? f.amenities.filter((a) => a !== item) : [...f.amenities, item],
        }));
    };

    const handleSubmit = async (publish: boolean) => {
        if (!form.name.trim()) {
            alert('Veuillez saisir un nom de projet.');
            setStep(1);
            return;
        }
        setSubmitting(true);
        try {
            const created = await createProject({
                ...form,
                publishNow: publish,
                initialLots: lots,
            });
            router.push(`/promoteur/projets/${created.id}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={ui.pageStack}>
            {/* Stepper 6 étapes */}
            <div className={ui.card}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 105px), 1fr))', gap: 8 }}>
                    {STEPS.map((label, idx) => {
                        const done = idx < step;
                        const active = idx === step;
                        return (
                            <button
                                key={label}
                                type="button"
                                onClick={() => setStep(idx)}
                                style={{
                                    border: 'none',
                                    background: 'transparent',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    padding: '4px 2px',
                                }}
                            >
                                <div
                                    style={{
                                        width: 30,
                                        height: 30,
                                        margin: '0 auto 6px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 800,
                                        fontSize: 13,
                                        background: done ? '#16a34a' : active ? '#6d28d9' : '#e2e8f0',
                                        color: done || active ? '#ffffff' : '#475569',
                                    }}
                                >
                                    {done ? <Check size={15} /> : idx + 1}
                                </div>
                                <div style={{ fontSize: 11.5, fontWeight: active ? 800 : 600, color: active ? '#6d28d9' : '#475569' }}>
                                    {label}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Contenu de l'étape */}
            <div className={ui.card} style={{ padding: 24 }}>
                {step === 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>1. Type de publication</h2>
                        <div className={ui.grid2}>
                            <button
                                type="button"
                                onClick={() => setForm({ ...form, category: 'PROGRAM', subType: 'Résidence' })}
                                className={ui.card}
                                style={{
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    borderColor: form.category === 'PROGRAM' ? '#6d28d9' : '#e2e8f0',
                                    background: form.category === 'PROGRAM' ? '#f5f3ff' : '#ffffff',
                                }}
                            >
                                <Building2 size={28} color="#6d28d9" />
                                <div style={{ fontWeight: 800, fontSize: 16, marginTop: 10 }}>Programme immobilier</div>
                                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                                    Résidence, lotissement, complexe immobilier multi-lots.
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setForm({ ...form, category: 'INDIVIDUAL', subType: 'Villa', totalPlots: 1 })}
                                className={ui.card}
                                style={{
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    borderColor: form.category === 'INDIVIDUAL' ? '#6d28d9' : '#e2e8f0',
                                    background: form.category === 'INDIVIDUAL' ? '#f5f3ff' : '#ffffff',
                                }}
                            >
                                <Home size={28} color="#d97706" />
                                <div style={{ fontWeight: 800, fontSize: 16, marginTop: 10 }}>Bien individuel</div>
                                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                                    Villa, appartement isolé, terrain ou local commercial.
                                </div>
                            </button>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Sous-type</label>
                            <select
                                className={ui.select}
                                value={form.subType}
                                onChange={(e) => setForm({ ...form, subType: e.target.value })}
                            >
                                {form.category === 'PROGRAM' ? (
                                    <>
                                        <option value="Résidence">Résidence</option>
                                        <option value="Lotissement">Lotissement</option>
                                        <option value="Complexe immobilier">Complexe immobilier</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="Villa">Villa</option>
                                        <option value="Appartement">Appartement</option>
                                        <option value="Terrain">Terrain</option>
                                        <option value="Local commercial">Local commercial</option>
                                    </>
                                )}
                            </select>
                        </div>
                    </div>
                )}

                {step === 1 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>2. Informations générales</h2>
                        <div>
                            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Nom du projet *</label>
                            <input
                                className={ui.input}
                                placeholder="Ex. : Résidence Teranga Bay"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Description détaillée</label>
                            <textarea
                                className={ui.textarea}
                                rows={4}
                                placeholder="Présentez le programme, le standing et les atouts..."
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                            />
                        </div>
                        <div className={ui.grid3}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Nombre prévu de lots/biens</label>
                                <input
                                    type="number"
                                    className={ui.input}
                                    value={form.totalPlots}
                                    onChange={(e) => setForm({ ...form, totalPlots: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Typologies</label>
                                <input
                                    className={ui.input}
                                    value={form.unitTypesSummary}
                                    onChange={(e) => setForm({ ...form, unitTypesSummary: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Livraison prévisionnelle</label>
                                <input
                                    type="date"
                                    className={ui.input}
                                    value={form.deliveryDate}
                                    onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>3. Localisation</h2>
                        <div className={ui.grid2}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Région</label>
                                <input className={ui.input} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Ville</label>
                                <input className={ui.input} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Quartier / Commune</label>
                                <input className={ui.input} value={form.commune} onChange={(e) => setForm({ ...form, commune: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Adresse précise</label>
                                <input className={ui.input} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>4. Caractéristiques et lots</h2>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Équipements & services</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {AMENITY_CHOICES.map((item) => {
                                    const active = form.amenities.includes(item);
                                    return (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => toggleAmenity(item)}
                                            className={active ? ui.tabBtnActive : ui.tabBtn}
                                        >
                                            {active && <Check size={14} />} {item}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                <strong style={{ fontSize: 14 }}>Lots initiaux ({lots.length})</strong>
                                <button
                                    type="button"
                                    className={ui.btnSoftViolet}
                                    onClick={() =>
                                        setLots((prev) => [
                                            ...prev,
                                            {
                                                plotNumber: `A${101 + prev.length}`,
                                                building: 'Bât. A',
                                                floor: 'Étage 1',
                                                unitType: 'F3',
                                                surfaceArea: 95,
                                                price: 45000000,
                                            },
                                        ])
                                    }
                                >
                                    <Plus size={14} /> Ajouter un lot
                                </button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {lots.map((lot, idx) => (
                                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 105px), 1fr))', gap: 8, alignItems: 'center' }}>
                                        <input
                                            className={ui.input}
                                            value={lot.plotNumber}
                                            placeholder="N° lot"
                                            onChange={(e) => setLots(lots.map((l, i) => (i === idx ? { ...l, plotNumber: e.target.value } : l)))}
                                        />
                                        <input
                                            className={ui.input}
                                            value={lot.building}
                                            placeholder="Bâtiment"
                                            onChange={(e) => setLots(lots.map((l, i) => (i === idx ? { ...l, building: e.target.value } : l)))}
                                        />
                                        <input
                                            className={ui.input}
                                            value={lot.unitType}
                                            placeholder="Type"
                                            onChange={(e) => setLots(lots.map((l, i) => (i === idx ? { ...l, unitType: e.target.value } : l)))}
                                        />
                                        <input
                                            type="number"
                                            className={ui.input}
                                            value={lot.surfaceArea}
                                            placeholder="Surface m²"
                                            onChange={(e) => setLots(lots.map((l, i) => (i === idx ? { ...l, surfaceArea: Number(e.target.value) } : l)))}
                                        />
                                        <input
                                            type="number"
                                            className={ui.input}
                                            value={lot.price}
                                            placeholder="Prix FCFA"
                                            onChange={(e) => setLots(lots.map((l, i) => (i === idx ? { ...l, price: Number(e.target.value) } : l)))}
                                        />
                                        <button
                                            type="button"
                                            className={ui.btnOutline}
                                            onClick={() => setLots(lots.filter((_, i) => i !== idx))}
                                            aria-label="Retirer ce lot"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>5. Médias et documents</h2>
                        <div>
                            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>URL Photo principale</label>
                            <input
                                className={ui.input}
                                value={form.coverImage}
                                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>URL Vidéo chantier / présentation (optionnel)</label>
                            <input
                                className={ui.input}
                                placeholder="https://..."
                                value={form.videoUrl}
                                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                            />
                        </div>
                        <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                            <fieldset style={{border:0}}>
                                <legend>Documents disponibles (facultatif)</legend>
                                {['Titre foncier', 'Permis de construire', 'Plans architecturaux'].map(doc => (
                                    <label key={doc} className={ui.badge}>
                                        <input type="checkbox" checked={form.administrativeDocs.includes(doc)} onChange={event => {
                                            const checked = event.target.checked;
                                            setForm(current => ({...current, administrativeDocs: checked
                                                ? [...current.administrativeDocs, doc]
                                                : current.administrativeDocs.filter(item => item !== doc)}));
                                        }}/> {doc}
                                    </label>
                                ))}
                            </fieldset>
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>6. Prix et publication</h2>
                        <div className={ui.grid2}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Prix à partir de (FCFA)</label>
                                <input
                                    type="number"
                                    className={ui.input}
                                    value={form.priceFrom}
                                    onChange={(e) => setForm({ ...form, priceFrom: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Fourchette des surfaces</label>
                                <input
                                    className={ui.input}
                                    value={form.surfaceRange}
                                    onChange={(e) => setForm({ ...form, surfaceRange: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={{ padding: 14, borderRadius: 12, background: profile.verified ? '#ecfdf5' : '#fffbeb', display: 'flex', alignItems: 'center', gap: 10 }}>
                            <ShieldCheck size={20} color={profile.verified ? '#16a34a' : '#d97706'} />
                            <div style={{ fontSize: 13 }}>
                                {profile.verified
                                    ? 'Promoteur certifié NOUR IMMO : votre projet peut être publié immédiatement sur le portail public.'
                                    : 'Votre compte promoteur doit être vérifié avant publication publique.'}
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation assistant */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', marginTop: 24, paddingTop: 16, borderTop: '1px solid #e6ebf4' }}>
                    <button
                        type="button"
                        className={ui.btnOutline}
                        disabled={step === 0}
                        onClick={() => setStep((s) => Math.max(0, s - 1))}
                    >
                        <ArrowLeft size={15} /> Précédent
                    </button>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {step < STEPS.length - 1 ? (
                            <button type="button" className={ui.btnViolet} onClick={() => setStep((s) => s + 1)}>
                                Étape suivante <ArrowRight size={15} />
                            </button>
                        ) : (
                            <>
                                <button type="button" className={ui.btnOutline} disabled={submitting} onClick={() => handleSubmit(false)}>
                                    Enregistrer en brouillon
                                </button>
                                <button type="button" className={ui.btnViolet} disabled={submitting} onClick={() => handleSubmit(true)}>
                                    <Check size={15} /> {submitting ? 'Création...' : 'Créer et publier sur NOUR IMMO'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function NouveauProjetWizardPage() {
    return (
        <Suspense fallback={<div className={ui.card}>Chargement de l&apos;assistant...</div>}>
            <NouveauProjetWizardInner />
        </Suspense>
    );
}

