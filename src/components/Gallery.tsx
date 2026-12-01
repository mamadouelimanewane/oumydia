'use client';

import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Gallery.module.css';

export default function Gallery({ images, title, verified }: { images: string[]; title: string; verified: boolean }) {
    const [index, setIndex] = useState(0);
    const photos = images.length ? images : ['/property-placeholder.svg'];
    const hasMultiple = photos.length > 1;

    return <section className={styles.container} aria-label="Photos du bien">
        <div className={styles.mainImageContainer}>
            <img src={photos[index]} alt={title + ' — photo ' + (index + 1)} className={styles.mainImage} />
            {verified && <span className={styles.verified}><Check size={16} aria-hidden="true" /> Annonce vérifiée</span>}
            {hasMultiple && <>
                <button type="button" onClick={() => setIndex(i => (i + photos.length - 1) % photos.length)} className={styles.previous} aria-label="Photo précédente"><ChevronLeft size={23} /></button>
                <button type="button" onClick={() => setIndex(i => (i + 1) % photos.length)} className={styles.next} aria-label="Photo suivante"><ChevronRight size={23} /></button>
            </>}
            <span className={styles.counter} aria-live="polite">{index + 1} / {photos.length}</span>
        </div>
        {hasMultiple && <div className={styles.thumbnails}>
            {photos.map((photo, i) => <button type="button" key={i} aria-label={'Afficher la photo ' + (i + 1)}
                aria-pressed={index === i} onClick={() => setIndex(i)}><img src={photo} alt="" loading="lazy" /></button>)}
        </div>}
    </section>;
}