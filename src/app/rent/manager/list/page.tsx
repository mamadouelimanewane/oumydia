'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import ui from '../../../directory.module.css';
import { useRouter } from 'next/navigation';
import ImageUpload from '@/components/ImageUpload';
import { api } from '@/lib/api-client';
import { useAuth } from '@/context/AuthContext';

export default function ListRentalPage() {
    const router = useRouter();
    const { isAuthenticated } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [images, setImages] = useState<string[]>([]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        address: '',
        city: '',
        neighborhood: '',
        price: '',
        deposit: '', // Not sent to backend as separate field yet, maybe part of description
        surface: '',
        bedrooms: '',
        bathrooms: '',
        type: 'APARTMENT'
    });

    const handleImageUpload = (url: string) => {
        setImages(prev => [...prev, url]);
    };

    const handleImageRemove = (url: string) => {
        setImages(prev => prev.filter(img => img !== url));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (step < 4) {
            if (step === 1 && (formData.title.trim().length < 10 || formData.description.trim().length < 50)) {
                alert('Indiquez un titre de 10 caractères et une description de 50 caractères au minimum.');
                return;
            }
            if (step === 2 && images.length === 0) {
                alert('Ajoutez au moins une photo.');
                return;
            }
            setStep(step + 1);
            return;
        }

        // Final submission
        if (!isAuthenticated) {
            alert("Vous devez être connecté pour publier une annonce.");
            return;
        }

        if (images.length === 0) {
            alert("Veuillez ajouter au moins une photo.");
            return;
        }

        const title = (formData.title || `${formData.type} à louer - ${formData.city}`).trim();
        if (title.length < 10) {
            alert("Le titre doit contenir au moins 10 caractères.");
            return;
        }

        if (formData.description.trim().length < 50) {
            alert("La description doit contenir au moins 50 caractères.");
            return;
        }

        setLoading(true);

        try {
            const payload = {
                title,
                description: formData.description.trim() + (formData.deposit ? '\nDépôt de garantie : ' + Number(formData.deposit).toLocaleString('fr-FR') + ' FCFA.' : ''),
                type: formData.type,
                transactionType: 'RENT',
                price: parseFloat(formData.price),
                surface: parseFloat(formData.surface),
                bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : 0,
                bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : 0,
                address: formData.address,
                city: formData.city,
                neighborhood: formData.neighborhood,
                images: images
            };

            const response = await api.properties.create(payload);

            if (response.success) {
                alert("Annonce publiée avec succès !");
                router.push('/rent/manager/listings');
            }
        } catch (error: any) {
            console.error(error);
            alert(error.message || "Une erreur est survenue lors de la publication.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const stages = ['Détails du bien', 'Photos', 'Options', 'Publication'];

    return (
        <div>
            <header className={ui.hero} style={{'--photo':'url(/images/hero-dakar.png)'} as CSSProperties}><div className={ui.wrap}>
                <Link href="/rent/manager">← Gestion locative</Link><h1>Publier votre location</h1><p>Décrivez votre bien, ajoutez des photos et vérifiez l’annonce avant publication.</p>
            </div></header>
            <div className={ui.wrap+' '+ui.body}>
            <ol className={ui.controls} style={{listStyle:'none',justifyContent:'space-between'}}>
                {stages.map((label,index)=><li key={label} aria-current={index+1===step ? 'step' : undefined} className={ui.chip}>{index+1}. {label}</li>)}
            </ol>

            <div style={{ padding: 'clamp(14px, 4vw, 38px)', background: 'white', border: '1px solid var(--border)', borderRadius: '16px' }}>
                <h2 style={{ marginBottom: '24px' }}>{stages[step - 1]}</h2>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '24px' }}>
                    {step === 1 ? (
                        <>
                            {/* Type et Titre */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Type de bien</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                    >
                                        <option value="APARTMENT">Appartement</option>
                                        <option value="HOUSE">Maison</option>
                                        <option value="VILLA">Villa</option>
                                        <option value="STUDIO">Studio</option>
                                        <option value="COMMERCIAL">Commercial</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Titre de l'annonce</label>
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Ex: Bel appartement 3 pièces..."
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.title}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Adresse Complete */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Adresse exacte</label>
                                <input
                                    type="text"
                                    name="address"
                                    required
                                    placeholder="Adresse complète"
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                    value={formData.address}
                                    onChange={handleChange}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 205px), 1fr))', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Ville</label>
                                    <input
                                        type="text"
                                        name="city"
                                        required
                                        placeholder="Ex: Dakar"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.city}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Quartier</label>
                                    <input
                                        type="text"
                                        name="neighborhood"
                                        required
                                        placeholder="Ex: Plateau"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.neighborhood}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Prix et Surface */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 205px), 1fr))', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Loyer Mensuel (FCFA)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        required
                                        placeholder="0"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.price}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Surface (m²)</label>
                                    <input
                                        type="number"
                                        name="surface"
                                        required
                                        placeholder="0"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.surface}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Détails */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 205px), 1fr))', gap: '24px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Chambres</label>
                                    <input
                                        type="number"
                                        name="bedrooms"
                                        placeholder="0"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.bedrooms}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Salles de bain</label>
                                    <input
                                        type="number"
                                        name="bathrooms"
                                        placeholder="0"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }}
                                        value={formData.bathrooms}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Description</label>
                                <textarea
                                    name="description"
                                    required
                                    placeholder="Décrivez votre bien..."
                                    rows={5}
                                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', resize: 'vertical' }}
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </div>
                        </>
                    ) : step === 2 ? (
                        <div>
                            <p style={{ marginBottom: '16px' }}>Ajoutez de belles photos pour attirer plus de locataires.</p>
                            <ImageUpload
                                onUpload={handleImageUpload}
                                onRemove={handleImageRemove}
                                images={images}
                            />
                        </div>
                    ) : step === 3 ? (
                        <div>
                            <label htmlFor="deposit">Dépôt de garantie (facultatif, en FCFA)</label>
                            <input id="deposit" name="deposit" type="number" min="0" value={formData.deposit} onChange={handleChange} style={{display:'block',padding:12,border:'1px solid var(--border)',borderRadius:8}} />
                        </div>
                    ) : (
                        <div><strong>{formData.title}</strong><p>{formData.address}, {formData.city}</p><p>{Number(formData.price).toLocaleString('fr-FR')} FCFA / mois · {formData.surface} m² · {images.length} photo(s)</p>
                            {formData.deposit && <p>Dépôt de garantie · {Number(formData.deposit).toLocaleString('fr-FR')} FCFA</p>}
                        </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
                        {step > 1 && (
                            <button
                                type="button"
                                onClick={() => setStep(step - 1)}
                                className="btn"
                                style={{ padding: '12px 16px', border: '1px solid #ddd', background: 'white' }}
                            >
                                Retour
                            </button>
                        )}
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{
                                padding: '12px 16px',
                                background: loading ? '#64748b' : 'var(--nav)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: loading ? 'not-allowed' : 'pointer'
                            }}
                            disabled={loading}
                        >
                            {loading ? 'Publication…' : step === 4 ? 'Publier l’annonce' : 'Continuer vers ' + stages[step].toLowerCase()}
                        </button>
                    </div>
                </form>
            </div>
            </div>
        </div>
    );
}
