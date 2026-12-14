'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import styles from './page.module.css';

const slides = [
    {
        title: 'Investissez au Sénégal',
        highlight: 'avec Noor Immo',
        benefits: ['Recherche de biens', 'Accompagnement juridique', 'Solutions de financement'],
        image: '/images/hero-dakar.png',
        href: '/diaspora',
        label: 'Découvrir',
    },
    {
        title: 'Préparez votre achat',
        highlight: 'à votre rythme',
        benefits: ['Capacité d’achat', 'Estimation des mensualités', 'Options de financement'],
        image: '/images/advertise/lender_walking.png',
        href: '/loans',
        label: 'Voir les solutions',
    },
    {
        title: 'Construisez votre bien',
        highlight: 'au Sénégal',
        benefits: ['Professionnels du bâtiment', 'Conseils pratiques', 'Ressources pour votre projet'],
        image: '/images/advertise/builder_construction.png',
        href: '/pros/builders',
        label: 'Voir les professionnels',
    },
];

export default function HomeHighlights() {
    const [index, setIndex] = useState(0);
    const slide = slides[index];

    return <section className={styles.highlights} id="investissez" aria-label="Services Noor Immo">
        <div className={styles.banner} id="home-highlight" aria-live="polite">
            <Image src={slide.image} alt="" fill priority={index === 0} sizes="(max-width: 740px) 100vw, 1180px" />
            <div className={styles.bannerContent}>
                <h2>{slide.title} <span>{slide.highlight}</span></h2>
                <ul>
                    {slide.benefits.map(label => <li key={label}><CheckCircle2 size={15} aria-hidden="true" />{label}</li>)}
                </ul>
                <Link className="btn btn-primary" href={slide.href}>{slide.label} <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
        </div>
        <div className={styles.dots} role="group" aria-label="Choisir une présentation">
            {slides.map(({ title }, i) => <button key={title} type="button" aria-label={title} aria-pressed={i === index}
                aria-controls="home-highlight" onClick={() => setIndex(i)} />)}
        </div>
    </section>;
}