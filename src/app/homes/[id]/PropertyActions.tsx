'use client';

import { useState } from 'react';
import { Heart, Share2 } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import styles from './page.module.css';

export default function PropertyActions({ id, title }: { id: string; title: string }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const [message, setMessage] = useState('');
    const favorite = isFavorite(id);
    async function share() {
        try {
            if (navigator.share) {
                await navigator.share({ title, url: window.location.href });
            } else {
                await navigator.clipboard.writeText(window.location.href);
                setMessage('Lien copié');
            }
        } catch (error) {
            if (!(error instanceof DOMException && error.name === 'AbortError')) {
                setMessage('Copiez l’adresse depuis la barre du navigateur.');
            }
        }
    }

    return <div className={styles.actions}>
        <button type="button" aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} aria-pressed={favorite} onClick={() => toggleFavorite(id)}>
            <Heart size={23} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Partager ce bien" onClick={share}><Share2 size={22} aria-hidden="true" /></button>
        {message && <span className={styles.shareStatus} role="status">{message}</span>}
    </div>;
}