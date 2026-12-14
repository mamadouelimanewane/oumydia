import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Bot, Coins, Construction, Home, Key, Search, SlidersHorizontal, Trees, Users } from 'lucide-react';
import HomeHighlights from './HomeHighlights';
import HomeListings from './HomeListings';
import styles from './page.module.css';

const paths = [
    { label: 'Acheter', href: '/search', icon: Home },
    { label: 'Louer', href: '/search?filter=rent', icon: Key },
    { label: 'Investir', href: '/diaspora', icon: Coins },
    { label: 'Construire', href: '/pros/builders', icon: Construction },
    { label: 'Terrain', href: '/terrain', icon: Trees },
    { label: 'Guides', href: '/guides', icon: BookOpen },
    { label: 'Assistant IA', href: '/legal-assistant', icon: Bot },
    { label: 'Agents', href: '/agents', icon: Users },
];

export default function HomePage() {
    return (
        <main className={styles.landing}>
            <section className={styles.hero} aria-labelledby="home-title">
                <Image className={styles.cityscape} src="/images/corniche-dakar.jpg" alt="" fill priority sizes="100vw" />
                <div className={styles.shell}>
                    <p className={styles.greeting}>Bonjour <span aria-hidden="true">👋</span></p>
                    <h1 id="home-title">Trouvez le bien idéal au Sénégal</h1>
                    <form className={styles.search} action="/search" method="get" role="search">
                        <Search size={23} aria-hidden="true" />
                        <input name="q" type="search" aria-label="Rechercher un bien, un quartier, une ville" placeholder="Un bien, un quartier, une ville…" />
                        <button type="submit" aria-label="Rechercher"><SlidersHorizontal size={23} aria-hidden="true" /></button>
                    </form>
                    <a className={styles.investAnchor} href="#investissez">Investissez au Sénégal ↓</a>
                </div>
            </section>
            <div className={styles.shell}>
                <nav className={styles.shortcuts} aria-label="Parcours immobiliers">
                    {paths.map(({ label, href, icon: Icon }) => (
                        <Link key={label} href={href}><Icon size={28} aria-hidden="true" />{label}</Link>
                    ))}
                </nav>

                <HomeHighlights />

                <section className={styles.section} aria-labelledby="listings-title">
                    <div className={styles.sectionHeading}>
                        <h2 id="listings-title">Nos dernières annonces</h2>
                        <Link href="/search">Voir tout <ArrowRight size={17} aria-hidden="true" /></Link>
                    </div>
                    <HomeListings />
                    <p className={styles.credit}>
                        Photo de la Corniche de Dakar par <a href="https://commons.wikimedia.org/wiki/File:La_corniche_Ouest_de_Dakar.jpg">Mouhamadou86</a>
                        {' · '}<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
                    </p>
                </section>
            </div>
        </main>
    );
}