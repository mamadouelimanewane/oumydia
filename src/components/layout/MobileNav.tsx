'use client';

import Link from 'next/link';
import { Heart, Home, PlusSquare, Search, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import styles from './MobileNav.module.css';

export default function MobileNav({ pathname }: { pathname: string }) {
    const { user } = useAuth();
    const account = user?.role === 'AGENT' ? '/dashboard/agent' : user ? '/dashboard' : '/login';
    const items = [
        { label: 'Accueil', href: '/', icon: Home, active: pathname === '/' },
        { label: 'Rechercher', href: '/search', icon: Search, active: pathname === '/search' },
        { label: 'Publier', href: user?.role === 'AGENT' ? '/dashboard/agent/add-property' : '/rent/manager/list', icon: PlusSquare, active: false },
        { label: 'Favoris', href: '/dashboard', icon: Heart, active: false },
        { label: 'Compte', href: account, icon: User, active: pathname === '/register' },
    ];
    return <nav className={styles.bar} aria-label="Navigation mobile">
        {items.map(({ href, label, icon: Icon, active }) => (
            <Link href={href} key={label} aria-current={active ? 'page' : undefined}>
                <Icon size={22} aria-hidden="true" /><span>{label}</span>
            </Link>
        ))}
    </nav>;
}