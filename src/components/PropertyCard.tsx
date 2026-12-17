'use client';

import { Bath, Bed, Check, Heart, MapPin, Maximize } from 'lucide-react';
import Link from 'next/link';
import { useFavorites } from '@/context/FavoritesContext';
import styles from './PropertyCard.module.css';

const typeLabels: Record<string, string> = {
    APARTMENT: 'Appartement', HOUSE: 'Maison', VILLA: 'Villa',
    LAND: 'Terrain', STUDIO: 'Studio', COMMERCIAL: 'Local commercial',
};

interface PropertyData {
    id: string;
    title?: string;
    address?: string;
    city?: string;
    neighborhood?: string;
    imageUrl?: string;
    images?: string[];
    price?: number;
    pricePerMonth?: number;
    transactionType?: string;
    listingType?: string;
    beds?: number;
    bedrooms?: number;
    baths?: number;
    bathrooms?: number;
    sqft?: number;
    surface?: number;
    type?: string;
    verified?: boolean;
    featured?: boolean;
    features?: string[];
}

export default function PropertyCard({ property }: { property: PropertyData }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const favorite = isFavorite(property.id);
    const image = property.imageUrl || property.images?.[0] || '/property-placeholder.svg';
    const title = property.title || (property.type && (typeLabels[property.type] || property.type)) || 'Bien immobilier';
    const location = [property.neighborhood || property.address, property.city].filter(Boolean).join(', ');
    const price = property.pricePerMonth ?? property.price;
    const land = property.type === "LAND" || property.type === "Terrain";
    const labels = land ? (property.features || []).filter(feature => /^(titre foncier|tf en cours|viabilis[ée]|non viabilis[ée]|bail|délibération)$/i.test(feature.trim())) : [];
    const stats = [
        { icon: Bed, label: 'chambres', value: property.bedrooms ?? property.beds },
        { icon: Bath, label: 'salles d’eau', value: property.bathrooms ?? property.baths },
        { icon: Maximize, label: 'surface', value: property.surface ?? property.sqft, unit: ' m²' },
    ];

    return (
        <article className={styles.card}>
            <Link href={'/homes/' + property.id} className={styles.link}>
                <div className={styles.imageContainer}>
                    <img src={image} alt="" loading="lazy" className={styles.image} />
                    {property.verified ? <span className={styles.badge}><Check size={13} aria-hidden="true" /> Vérifié</span> : land && property.featured && <span className={styles.badge}>À la une</span>}
                </div>
                <div className={styles.content}>
                    {price != null && <p className={styles.price}>{price.toLocaleString('fr-FR')} FCFA
                        {(property.transactionType === 'RENT' || property.listingType === 'rent') && <small> / mois</small>}
                    </p>}
                    <p className={styles.title}>{title}</p>
                    {location && <p className={styles.address}><MapPin size={15} aria-hidden="true" />{location}</p>}
                    <div className={styles.stats}>
                        {stats.filter(stat => !land || stat.label === "surface").map(({ icon: Icon, label, value, unit }) => value != null && <span key={label} aria-label={label + ' : ' + value + (unit || '')}>
                            <Icon size={16} aria-hidden="true" />{value}{unit}
                        </span>)}
                    </div>
                    {labels.length > 0 && <p className={styles.landTags}>{labels.map(label => <span key={label}>{label}</span>)}</p>}
                </div>
            </Link>
            <button className={styles.favorite} type="button" aria-pressed={favorite}
                aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={() => toggleFavorite(property.id)}>
                <Heart size={19} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
        </article>
    );
}