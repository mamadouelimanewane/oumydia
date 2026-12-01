import Link from 'next/link';
import { Home } from 'lucide-react';

export default function Brand({ className }: { className: string }) {
    return <Link href="/" className={className} aria-label="Noor Immo, accueil">
        <Home size={29} strokeWidth={2.3} aria-hidden="true" />
        <span>Noor Immo</span>
    </Link>;
}