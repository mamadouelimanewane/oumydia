'use client';

import { ReactNode } from 'react';
import { FavoritesProvider } from '@/context/FavoritesContext';

import { LanguageProvider } from '@/context/LanguageContext';

export function Providers({ children }: { children: ReactNode }) {
    return (
        <LanguageProvider>
            <FavoritesProvider>
                {children}
            </FavoritesProvider>
        </LanguageProvider>
    );
}
