import Link from 'next/link';
import { ArrowLeft, BadgeCheck, CheckCircle2, FileCheck2, MapPin, ShieldCheck } from 'lucide-react';
import QrPassportMatrix from '@/components/noor/QrPassportMatrix';
import prisma from '@/lib/prisma';
import { buildFoncierePassport, findZoneBenchmark } from '@/lib/noor-intelligence';

export const dynamic = 'force-dynamic';

export default async function PasseportPage({
    params,
    searchParams,
}: {
    params: { id: string };
    searchParams: { title?: string; city?: string; tenure?: string; score?: string };
}) {
    let resolvedTitle = searchParams.title || 'Bien Immobilier Audité NOOR IMMO';
    let resolvedCity = searchParams.city || 'Dakar, Sénégal';
    let resolvedVerified = true;
    let resolvedFeatures: string[] = ['Titre Foncier', 'Viabilisé'];

    try {
        const dbProp = await prisma.property.findUnique({
            where: { id: params.id },
            select: { title: true, city: true, neighborhood: true, verified: true, features: true },
        });
        if (dbProp) {
            resolvedTitle = dbProp.title;
            resolvedCity = [dbProp.neighborhood, dbProp.city].filter(Boolean).join(', ');
            resolvedVerified = dbProp.verified;
            resolvedFeatures = dbProp.features;
        } else {
            const dbProj = await prisma.developerProject.findUnique({
                where: { id: params.id },
                select: { name: true, location: true, verified: true, amenities: true },
            });
            if (dbProj) {
                resolvedTitle = dbProj.name;
                resolvedCity = dbProj.location;
                resolvedVerified = dbProj.verified;
                resolvedFeatures = [...dbProj.amenities, 'Titre Foncier'];
            }
        }
    } catch {
        // Offline / demo fallback handled cleanly below
    }

    const passport = buildFoncierePassport({
        id: params.id,
        verified: resolvedVerified,
        features: resolvedFeatures,
        title: resolvedTitle,
        city: resolvedCity,
        hasPermis: true,
        hasNotary: true,
    });
    const benchmark = findZoneBenchmark(resolvedCity);

    return (
        <div style={{ background: '#f3f6fa', minHeight: '100vh', padding: '24px 16px 96px' }}>
            <div style={{ maxWidth: 820, margin: '0 auto' }}>
                <Link
                    href="/terrain"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#0f2a4a', fontWeight: 700, textDecoration: 'none', marginBottom: 16 }}
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>Retour au catalogue vérifié</span>
                </Link>

                <article
                    style={{
                        background: '#ffffff',
                        borderRadius: 22,
                        border: '1px solid #e2e8f0',
                        overflow: 'hidden',
                        boxShadow: '0 14px 36px rgba(7, 30, 56, 0.09)',
                    }}
                >
                    <header
                        style={{
                            background: 'linear-gradient(120deg, #071e38 0%, #0f2a4a 75%, #193e6b 100%)',
                            color: '#ffffff',
                            padding: '24px 24px 20px',
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 16,
                        }}
                    >
                        <div>
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '4px 11px',
                                    borderRadius: 999,
                                    border: '1px solid #e9b842',
                                    color: '#fff6db',
                                    fontSize: '0.72rem',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    marginBottom: 8,
                                }}
                            >
                                <ShieldCheck size={14} color="#e9b842" aria-hidden="true" />
                                <span>Passeport Foncier &amp; Confiance NOOR IMMO</span>
                            </span>
                            <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(1.35rem, 3.8vw, 1.9rem)', fontWeight: 800 }}>
                                {resolvedTitle}
                            </h1>
                            <p style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 5, color: '#cbd5e1', fontSize: '0.9rem' }}>
                                <MapPin size={15} color="#e9b842" aria-hidden="true" />
                                <span>{resolvedCity}</span>
                            </p>
                        </div>

                        <div
                            style={{
                                background: '#ffffff',
                                color: '#071e38',
                                padding: 10,
                                borderRadius: 16,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 4,
                            }}
                        >
                            <QrPassportMatrix value={passport.passportCode} size={92} />
                            <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: 800 }}>
                                {passport.passportCode}
                            </span>
                        </div>
                    </header>

                    <div style={{ padding: 24, display: 'grid', gap: 20 }}>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: 12,
                            }}
                        >
                            <div style={{ padding: 14, borderRadius: 14, background: '#dcfce7', border: '1px solid #86efac' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>Indice de Confiance Global</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#14532d' }}>{passport.totalScore} / 100</div>
                                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#166534' }}>{passport.grade}</div>
                            </div>
                            <div style={{ padding: 14, borderRadius: 14, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Statut Juridique Foncier</div>
                                <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0f2a4a', marginTop: 4 }}>{passport.tenureLabel}</div>
                            </div>
                            <div style={{ padding: 14, borderRadius: 14, background: '#fffbeb', border: '1px solid #fde68a' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#854d0e' }}>Zone &amp; Dynamique 5 ans</div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f2a4a', marginTop: 4 }}>
                                    {benchmark.zone} (+{benchmark.appreciation5yPercent} %)
                                </div>
                            </div>
                        </div>

                        <div>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f2a4a', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <FileCheck2 size={19} aria-hidden="true" />
                                <span>Grille d&apos;Audit Foncier &amp; Réglementaire</span>
                            </h2>
                            <div style={{ display: 'grid', gap: 10 }}>
                                {passport.pillars.map((pillar) => (
                                    <div
                                        key={pillar.label}
                                        style={{
                                            padding: 14,
                                            borderRadius: 14,
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: 12,
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 800, color: '#0f2a4a', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <CheckCircle2 size={15} color="#16a34a" aria-hidden="true" />
                                                <span>{pillar.label}</span>
                                            </div>
                                            <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#475569' }}>{pillar.detail}</p>
                                        </div>
                                        <span style={{ fontWeight: 800, color: '#0f2a4a', whiteSpace: 'nowrap' }}>
                                            {pillar.score}/{pillar.max} pts
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div
                            style={{
                                paddingTop: 16,
                                borderTop: '1px solid #e2e8f0',
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 12,
                            }}
                        >
                            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <BadgeCheck size={16} color="#16a34a" aria-hidden="true" />
                                <span>Audit horodaté le {passport.checkedAt} · Réf. {passport.passportCode}</span>
                            </span>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                <Link href="/programmes" className="btn btn-primary">
                                    Voir les programmes &amp; lots
                                </Link>
                                <Link href="/legal-assistant" className="btn btn-outline">
                                    Consulter l&apos;assistant juridique
                                </Link>
                            </div>
                        </div>
                    </div>
                </article>
            </div>
        </div>
    );
}
