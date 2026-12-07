'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowUpRight, Building2, CalendarPlus, HelpCircle, Heart, Home,
    LayoutDashboard, LogOut, Menu, Plus, Search, X, Scale, Landmark, Globe, Hammer, Layers, MessageCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import styles from './WorkspaceLayout.module.css';

const services = [
    { href: '/promoteur', label: 'Espace Promoteur', icon: Building2 },
    { href: '/legal-assistant', label: 'Assistant juridique', icon: Scale },
    { href: '/loans', label: 'Financement', icon: Landmark },
    { href: '/pros/builders', label: 'Construction', icon: Hammer },
    { href: '/diaspora', label: 'Diaspora', icon: Globe },
];

const spaces = {
    agency: {
        title: 'Espace agence',
        links: [
            { href: '/agency/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
            { href: '/agency/reservations/new', label: 'Nouvelle réservation', icon: CalendarPlus },
        ],
    },
    agent: {
        title: 'Espace agent',
        links: [
            { href: '/dashboard/agent', label: 'Tableau de bord', icon: LayoutDashboard },
            { href: '/rent/manager/listings', label: 'Mes annonces', icon: Layers },
            { href: '/rent/manager/inbox', label: 'Messagerie locative', icon: MessageCircle },
            { href: '/dashboard/agent/add-property', label: 'Publier une annonce', icon: Plus },
            { href: '/dashboard', label: 'Favoris', icon: Heart },
        ],
    },
    rentals: {
        title: 'Gestion locative',
        links: [
            { href: '/rent/manager', label: 'Tableau de bord', icon: LayoutDashboard },
            { href: '/rent/manager/listings', label: 'Mes annonces', icon: Layers },
            { href: '/rent/manager/inbox', label: 'Messagerie', icon: MessageCircle },
            { href: '/rent/manager/applications', label: 'Dossiers de location', icon: Building2 },
            { href: '/rent/manager/leases', label: 'Baux et contrats', icon: Scale },
            { href: '/rent/manager/payments', label: 'Paiements', icon: Landmark },
            { href: '/rent/manager/list', label: 'Publier une location', icon: Plus },
        ],
    },
    account: {
        title: 'Mon espace',
        links: [
            { href: '/dashboard', label: 'Favoris', icon: Heart },
            { href: '/search', label: 'Rechercher un bien', icon: Search },
        ],
    },
};

export default function WorkspaceLayout({ pathname, children }: {
    pathname: string;
    children: ReactNode;
}) {
    const { user, logout } = useAuth();
    const router = useRouter();
    const dialog = useRef<HTMLDialogElement>(null);
    const space = pathname.startsWith('/rent/manager') ? spaces.rentals
        : pathname.startsWith('/agency/')
        ? spaces.agency
        : pathname.startsWith('/dashboard/agent') || user?.role === 'AGENT'
            ? spaces.agent
            : spaces.account;
    const title = space === spaces.account && user?.role === 'OWNER' ? 'Espace propriétaire' : space.title;
    const name = user?.name?.trim();
    const initials = name?.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();

    useEffect(() => {
        dialog.current?.close();
    }, [pathname]);

    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 900px)');
        const closeDrawer = () => {
            if (desktop.matches) dialog.current?.close();
        };
        desktop.addEventListener('change', closeDrawer);
        return () => desktop.removeEventListener('change', closeDrawer);
    }, []);

    const closeDrawer = () => dialog.current?.close();
    const menu = (
        <>
            <Link href="/" className={styles.brand} onClick={closeDrawer}>
                <span className={styles.brandIcon}><Home size={21} aria-hidden="true" /></span>
                Noor Immo
            </Link>
            <div className={styles.profile}>
                <span className={styles.avatar} aria-hidden="true">
                    {initials || <Building2 size={20} />}
                </span>
                <div className={styles.identity}>
                    {name && <strong>{name}</strong>}
                    <span>{title}</span>
                </div>
            </div>
            <nav className={styles.navigation} aria-label={title}>
                {space.links.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} onClick={closeDrawer}
                        aria-current={pathname === href ? 'page' : undefined} className={styles.item}>
                        <Icon size={19} aria-hidden="true" />{label}
                    </Link>
                ))}
                {space === spaces.account && user?.role === 'OWNER' && (
                    <Link href="/sell/fsbo" onClick={closeDrawer} className={styles.item}>
                        <Plus size={19} aria-hidden="true" />Publier une annonce
                    </Link>
                )}
            </nav>
            <p className={styles.serviceLabel}>Services Noor Immo</p>
            <nav className={styles.navigation} aria-label="Services Noor Immo">
                {services.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className={styles.item} onClick={closeDrawer}>
                        <Icon size={19} aria-hidden="true" />{label}
                    </Link>
                ))}
            </nav>
            <div className={styles.utilities}>
                <Link href="/help" onClick={closeDrawer} className={styles.item}>
                    <HelpCircle size={19} aria-hidden="true" />Aide et support
                </Link>
                <Link href="/" onClick={closeDrawer} className={styles.item}>
                    <ArrowUpRight size={19} aria-hidden="true" />Retour au site
                </Link>
                {user && (
                    <button className={styles.logout} type="button" onClick={() => {
                        closeDrawer();
                        logout();
                        router.push('/');
                    }}>
                        <LogOut size={18} aria-hidden="true" />Se déconnecter
                    </button>
                )}
            </div>
        </>
    );

    return (
        <div className={styles.workspace}>
            <a className={styles.skip} href="#workspace-content">Aller au contenu</a>
            <aside className={styles.sidebar}>{menu}</aside>
            <div className={styles.body}>
                <header className={styles.mobileHeader}>
                    <button type="button" aria-label="Ouvrir le menu" aria-controls="workspace-menu"
                        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                        <Menu size={24} aria-hidden="true" />
                    </button>
                    <span>{title}</span>
                </header>
                <main id="workspace-content" tabIndex={-1}>{children}</main>
            </div>
            <dialog ref={dialog} id="workspace-menu" aria-label={title} className={styles.drawer}
                onClick={event => {
                    if (event.target === event.currentTarget) closeDrawer();
                }}>
                <div className={styles.drawerContent}>
                    <button className={styles.close} type="button" aria-label="Fermer le menu" onClick={closeDrawer}>
                        <X size={24} aria-hidden="true" />
                    </button>
                    {menu}
                </div>
            </dialog>
        </div>
    );
}