import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Building2, Compass, Hammer, Home, Key, MapPin, Search, Shield } from 'lucide-react';
import HomeListings from './HomeListings';
import styles from './page.module.css';

const paths = [
    { label: 'Acheter', href: '/search', icon: Home },
    { label: 'Louer', href: '/search?filter=rent', icon: Key },
    { label: 'Investir', href: '/diaspora', icon: Compass },
    { label: 'Construire', href: '/pros/builders', icon: Hammer },
    { label: 'Terrains', href: '/search?type=LAND', icon: MapPin },
];

export default function HomePage() {
    return (
        <div className={styles.landing}>
            <main className={styles.shell}>
                <section className={styles.hero} aria-labelledby="home-title">
                    <div className={styles.intro}>
                        <h1 id="home-title">Trouvez votre bien <span>au Sénégal.</span></h1>
                        <p>Explorez les maisons, appartements et terrains à vendre ou à louer.</p>
                        <form className={styles.search} action="/search" method="get" role="search">
                            <Search size={21} aria-hidden="true" />
                            <input name="q" type="search" aria-label="Ville, quartier ou type de bien" placeholder="Ville, quartier, type de bien…" />
                            <button type="submit">Rechercher</button>
                        </form>
                        <div className={styles.cities}>
                            {['Dakar', 'Saly', 'Diamniadio'].map(city => (
                                <Link key={city} href={'/search?q=' + city}>{city}</Link>
                            ))}
                        </div>
                    </div>
                    <div className={styles.heroPhoto}>
                        <Image src="/images/hero-dakar.png" alt="Villa contemporaine avec piscine et vue sur la mer" fill priority sizes="(max-width: 740px) 100vw, 48vw" />
                    </div>
                </section>

                <nav className={styles.shortcuts} aria-label="Parcours immobiliers">
                    {paths.map(({ label, href, icon: Icon }) => (
                        <Link key={label} href={href}><Icon size={21} aria-hidden="true" />{label}<ArrowRight size={16} aria-hidden="true" /></Link>
                    ))}
                </nav>

                <section className={styles.section} aria-labelledby="listings-title">
                    <div className={styles.sectionHeading}>
                        <h2 id="listings-title">Découvrez les annonces</h2>
                        <Link href="/search">Voir les biens <ArrowRight size={17} aria-hidden="true" /></Link>
                    </div>
                    <HomeListings />
                </section>

                <section className={styles.services} aria-label="Services immobiliers">
                    <article>
                        <Shield aria-hidden="true" />
                        <h2>Investir depuis l’étranger</h2>
                        <p>Préparez votre projet immobilier au Sénégal depuis votre pays de résidence.</p>
                        <Link href="/diaspora">Espace diaspora <ArrowRight size={17} aria-hidden="true" /></Link>
                    </article>
                    <article>
                        <Building2 aria-hidden="true" />
                        <h2>Vous avez un bien à vendre ?</h2>
                        <p>Créez votre annonce et présentez votre bien aux acheteurs.</p>
                        <Link href="/sell/fsbo">Publier une annonce <ArrowRight size={17} aria-hidden="true" /></Link>
                    </article>
                </section>
            </main>
        </div>
    );
}