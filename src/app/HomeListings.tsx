'use client';

import { useEffect, useState } from 'react';
import PropertyCard from '@/components/PropertyCard';
import { api } from '@/lib/api-client';
import styles from './page.module.css';

type Listing = { id: string; title?: string; address?: string; images?: string[] };

export default function HomeListings() {
    const [listings, setListings] = useState<Listing[] | null>(null);
    const [unavailable, setUnavailable] = useState(false);

    useEffect(() => {
        let active = true;
        api.properties.getAll({ limit: 3, transactionType: 'SALE' })
            .then(response => {
                if (active) {
                    setListings(response.success ? response.properties : []);
                    setUnavailable(!response.success);
                }
            })
            .catch(() => {
                if (active) {
                    setListings([]);
                    setUnavailable(true);
                }
            });
        return () => { active = false; };
    }, []);

    if (!listings?.length) {
        return <p className={styles.listingStatus} role="status">
            {listings === null ? 'Chargement des annonces…' : unavailable
                ? 'Les annonces sont momentanément indisponibles.' : 'Aucune annonce à vendre pour le moment.'}
        </p>;
    }

    return <div className={styles.listings}>
        {listings.map(listing => (
            <PropertyCard key={listing.id} property={{
                ...listing,
                address: listing.address || listing.title,
                images: listing.images?.length ? listing.images : ['/property-placeholder.svg'],
            }} />
        ))}
    </div>;
}