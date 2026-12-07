'use client';

import { usePathname } from 'next/navigation';
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from './MobileNav';
import WorkspaceLayout from './WorkspaceLayout';
import PromoteurLayout from '../promoteur/PromoteurLayout';
import DiwaanBot from "@/components/DiwaanBot";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    if (pathname === '/') {
        return <><Header key={pathname} />{children}<Footer /><MobileNav pathname={pathname} /></>;
    }
    if (pathname && (pathname === '/promoteur' || pathname.startsWith('/promoteur/'))) {
        return <PromoteurLayout pathname={pathname}>{children}</PromoteurLayout>;
    }
    if (pathname && (pathname === '/dashboard' || pathname.startsWith('/dashboard/') || pathname.startsWith('/agency/') || pathname === '/rent/manager' || pathname.startsWith('/rent/manager/'))) {
        return <WorkspaceLayout pathname={pathname}>{children}</WorkspaceLayout>;
    }

    if (pathname?.startsWith('/homes/')) return <main>{children}</main>;

    // Hide public header/footer on admin routes and login page
    const isAdminOrLogin = pathname?.startsWith('/admin') || pathname?.startsWith('/login');

    return (
        <>
            {!isAdminOrLogin && <Header key={pathname} />}
            <main>{children}</main>
            {!isAdminOrLogin && <Footer />}
            {!isAdminOrLogin && <DiwaanBot />}
            {!isAdminOrLogin && pathname && <MobileNav pathname={pathname} />}
        </>
    );
}
