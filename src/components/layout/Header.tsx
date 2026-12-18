'use client';

import Link from 'next/link';
import Brand from './Brand';
import styles from './Header.module.css';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { Bell, ChevronDown, Globe, Menu } from 'lucide-react';

export default function Header() {
    const { language, setLanguage, t } = useLanguage();
    const { isAuthenticated, logout } = useAuth();

    const toggleLanguage = () => {
        setLanguage(language === 'fr' ? 'wo' : 'fr');
    };

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <Brand className={styles.logo} />
                <nav className={styles.quick} aria-label="Navigation principale">
                    <Link href="/search">{t.buy}</Link>
                    <Link href="/search?filter=rent">{t.rent}</Link>
                    <Link href="/programmes">Programmes</Link>
                    <Link href="/diaspora">Diaspora</Link>
                    <Link href="/promoteur">Espace Promoteur</Link>
                </nav>
                <div className={styles.actions}>
                    <Link href="/dashboard" className={styles.account}>Mon espace</Link>
                    <Link href={isAuthenticated ? "/rent/manager/inbox" : "/login"} className={styles.inbox} aria-label={isAuthenticated ? "Messagerie" : "Se connecter pour accéder à la messagerie"}><Bell size={23} aria-hidden="true" /></Link>
                    <details className={styles.menu}>
                        <summary aria-label="Menu"><Menu size={21} aria-hidden="true" /></summary>
                        <div className={styles.panel} onClick={event => {
                            if (event.target instanceof Element && event.target.closest('a')) {
                                event.currentTarget.closest('details')?.removeAttribute('open');
                            }
                        }}>
                            <nav className={styles.nav} aria-label="Rubriques du site">
                                {/* Menu Principal */}
                                <details className={styles.navItem}>
                                    <summary>{t.buy} <ChevronDown size={14} style={{ marginLeft: 4 }} /></summary>
                                    <div className={styles.dropdownMenu}>
                                        <Link href="/search" className={styles.dropdownItem}>Maisons à vendre</Link>
                                        <Link href="/terrain" className={styles.dropdownItem}>Terrains à vendre</Link>
                                        <Link href="/programmes" className={styles.dropdownItem}>Programmes neufs &amp; Plan des lots</Link>
                                        <Link href="/search?filter=coming_soon" className={styles.dropdownItem}>Bientôt disponible</Link>
                                        <Link href="/search?filter=open" className={styles.dropdownItem}>Portes ouvertes</Link>
                                        <div className={styles.separator} />
                                        <Link href="/search?filter=foreclosure" className={styles.dropdownItem}>Saisies immobilières</Link>
                                        <Link href="/search?filter=fsbo" className={styles.dropdownItem}>Vente par propriétaire</Link>
                                        <Link href="/search?filter=sold" className={styles.dropdownItem}>Vendus récemment</Link>

                                        <div className={styles.separator} />
                                        <div style={{ fontWeight: 'bold', padding: '12px 24px 4px', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>Financement</div>
                                        <Link href="/loans" className={styles.dropdownItem}>Découvrir Noor Immo Home Loans</Link>
                                        <Link href="/loans/buy-ability" className={styles.dropdownItem}>Calculer votre capacité d'achat</Link>
                                        <Link href="/loans/pre-qualify" className={styles.dropdownItem}>Obtenir une pré-qualification</Link>
                                        <Link href="/loans#calculator" className={styles.dropdownItem}>Estimer vos mensualités</Link>
                                        <Link href="/loans/rates" className={styles.dropdownItem}>Voir les taux actuels</Link>
                                        <Link href="/loans/dashboard" className={styles.dropdownItem} >Mon dossier de prêt</Link>
                                    </div>
                                </details>

                                <details className={styles.navItem}>
                                    <summary>{t.rent} <ChevronDown size={14} style={{ marginLeft: 4 }} /></summary>
                                    <div className={styles.dropdownMenu} style={{ minWidth: 300 }}>
                                        <div style={{ fontWeight: 'bold', padding: '12px 24px 4px', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>Chercher une location</div>
                                        <Link href="/rent" className={styles.dropdownItem}>Appartements à louer</Link>
                                        <Link href="/rent?type=house" className={styles.dropdownItem}>Maisons à louer</Link>

                                        <div className={styles.separator} />

                                        <div style={{ fontWeight: 'bold', padding: '12px 24px 4px', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>Outils de Gestion Locative</div>
                                        <Link href="/rent/manager/list" className={styles.dropdownItem}>Publier une location</Link>
                                        <Link href="/rent/manager/listings" className={styles.dropdownItem}>Mes Annonces</Link>
                                        <Link href="/rent/manager/inbox" className={styles.dropdownItem}>Messagerie</Link>
                                        <Link href="/rent/manager/applications" className={styles.dropdownItem}>Dossiers de location</Link>
                                        <Link href="/rent/manager/leases" className={styles.dropdownItem}>Baux & Contrats</Link>
                                        <Link href="/rent/manager/payments" className={styles.dropdownItem}>Paiements</Link>

                                        <div className={styles.separator} />

                                        <div style={{ fontWeight: 'bold', padding: '12px 24px 4px', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>En savoir plus</div>
                                        <Link href="/rent/manager" className={styles.dropdownItem}>Noor Immo Rental Manager</Link>
                                        <Link href="/rent/price-my-rental" className={styles.dropdownItem}>Estimer mon loyer</Link>
                                    </div>
                                </details>

                                <details className={styles.navItem}>
                                    <summary>{t.sell} <ChevronDown size={14} style={{ marginLeft: 4 }} /></summary>
                                    <div className={styles.dropdownMenu}>
                                        <div style={{ fontWeight: 'bold', padding: '12px 24px 4px', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>Ressources</div>
                                        <Link href="/sell" className={styles.dropdownItem}>Explorer vos options</Link>
                                        <Link href="/sell/valuation" className={styles.dropdownItem}>Estimer votre bien (Zestimate)</Link>
                                        <Link href="/market-trends" className={styles.dropdownItem}>Marché immobilier Sénégal</Link>
                                        <Link href="/guides" className={styles.dropdownItem}>Guide du vendeur</Link>
                                        <div className={styles.separator} />
                                        <Link href="/agents" className={styles.dropdownItem}>Trouver un agent vendeur</Link>
                                        <Link href="/sell/fsbo" className={styles.dropdownItem}>Publier une annonce (Propriétaire)</Link>
                                    </div>
                                </details>
            <details className={styles.navItem}>
                                    <summary>Guides <ChevronDown size={14} style={{ marginLeft: 4 }} /></summary>
                                    <div className={styles.dropdownMenu}>
                                        <Link href="/guides" className={styles.dropdownItem}>Tous les guides</Link>
                                        <div className={styles.separator} />
                                        <Link href="/guides/acheteur" className={styles.dropdownItem}>Guide de l'Acheteur</Link>
                                        <Link href="/guides/vendeur" className={styles.dropdownItem}>Guide du Vendeur</Link>
                                        <Link href="/guides/juridique" className={styles.dropdownItem}>Juridique & Fiscalité</Link>
                                        <Link href="/guides/financement" className={styles.dropdownItem}>Financement & Prêts</Link>
                                        <Link href="/guides/construction" className={styles.dropdownItem}>Construction & Rénovation</Link>
                                    </div>
                                </details>

                                <div className={styles.navItem}>
                                    <Link href="/assistants" className={styles.navLink}>Assistant IA</Link>
                                </div>

                                <details className={styles.navItem}>
                                    <summary>{t.agents} <ChevronDown size={14} style={{ marginLeft: 4 }} /></summary>
                                    <div className={styles.dropdownMenu} style={{ minWidth: 280 }}>
                                        <div style={{ padding: '12px 24px 4px', fontSize: '12px', color: '#666', fontWeight: 'bold', textTransform: 'uppercase' }}>Chercher un pro ?</div>
                                        <Link href="/agents" className={styles.dropdownItem}>Agents immobiliers</Link>
                                        <Link href="/rent/manager" className={styles.dropdownItem}>Gestionnaires de biens</Link>
                                        <Link href="/pros/builders" className={styles.dropdownItem}>Constructeurs de maisons</Link>
                                        <Link href="/pros" className={styles.dropdownItem}>Photographes immobiliers</Link>

                                        <div className={styles.separator} />
            <div style={{ padding: '12px 24px 4px', fontSize: '12px', color: '#666', fontWeight: 'bold', textTransform: 'uppercase' }}>Je suis un pro</div>
                                        <Link href="/promoteur" className={styles.dropdownItem}>Espace Promoteur</Link>
                                        <Link href="/pros/solutions" className={styles.dropdownItem}>Solutions pour agents</Link>
                                        <Link href="/pros/solutions" className={styles.dropdownItem}>Publicité agent</Link>
                                        <Link href="/pros/resources" className={styles.dropdownItem}>Centre de ressources</Link>
                                        <Link href="/pros" className={styles.dropdownItem}>Créer un compte gratuit</Link>

                                        <div className={styles.separator} />
                                        <Link href="/pros/resources/business-plan" className={styles.dropdownItem}>Business Plan Immobilier</Link>
                                        <Link href="/pros/resources" className={styles.dropdownItem}>Scripts de vente</Link>
                                        <Link href="/pros/resources" className={styles.dropdownItem}>Modèles de flyers</Link>
                                    </div>
                                </details>
                            </nav>
                            <div className={styles.utilities}>
                                <Link href="/promoteur">Espace Promoteur</Link>
                                <Link href="/diaspora">Diaspora</Link>
                                <Link href="/extranet-communes">Communes</Link>
                                <Link href="/blockchain">Blockchain</Link>
                                <button type="button" onClick={toggleLanguage} className="btn btn-outline">
                                    <Globe size={17} aria-hidden="true" /> {language === 'fr' ? 'FR' : 'WO'}
                                </button>
                                {isAuthenticated ? (
                                    <button type="button" onClick={logout} className="btn btn-outline">Déconnexion</button>
                                ) : (
                                    <Link href="/login" className="btn btn-outline">{t.signIn}</Link>
                                )}
                            </div>
                        </div>
                    </details>
                </div>
            </div>
        </header>
    );
}