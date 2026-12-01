'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import PropertyCard from '@/components/PropertyCard';
import { api } from '@/lib/api-client';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
    const { user } = useAuth();
    const { favorites } = useFavorites();
    const [savedProperties, setSavedProperties] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchFavorites = async () => {
            if (favorites.length === 0) {
                setSavedProperties([]);
                return;
            }

            setLoading(true);
            try {
                // Cast to any because api-client typing excludes 'ids' but backend supports it now
                const response = await api.properties.getAll({ ids: favorites.join(',') } as any);
                if (response.success) {
                    setSavedProperties(response.properties);
                }
            } catch (error) {
                console.error("Failed to load favorites", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
    }, [favorites]);

    return (
        <div className="container" style={{ padding: 'clamp(20px, 4vw, 40px) 16px' }}>
            <div className="workspace-banner">
                <div>
                    <h1>{user?.role === 'OWNER' ? 'Espace propriétaire' : 'Mon espace'}</h1>
                    <p>{user?.name ? 'Bonjour, ' + user.name : 'Retrouvez les biens que vous avez enregistrés.'}</p>
                </div>
                {user?.role === 'OWNER' && (
                    <Link className="btn btn-primary" href="/rent/manager/list">Publier une location</Link>
                )}
            </div>
            <section aria-labelledby="favorites-title">
                <div className="metric-grid" style={{ maxWidth: '300px' }}>
                    <div className="metric-card" data-tone="purple">
                        <span className="metric-icon" aria-hidden="true"><Heart size={21} /></span>
                        <dl><dt>Biens enregistrés</dt><dd>{favorites.length}</dd></dl>
                    </div>
                </div>
                <h2 id="favorites-title" style={{ marginBottom: '16px' }}>Mes favoris</h2>

                {loading ? (
                    <p role="status">Chargement des favoris…</p>
                ) : savedProperties.length === 0 ? (
                    <div style={{ padding: '32px 16px', background: 'var(--muted)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                        <p>Vous n’avez pas encore enregistré de bien.</p>
                        <Link href="/search" className="btn btn-primary" style={{ marginTop: '16px' }}>
                            Rechercher un bien
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
                        {savedProperties.map(property => (
                            <PropertyCard key={property.id} property={property} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
