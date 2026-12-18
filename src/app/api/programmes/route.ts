import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
    DEMO_DOCUMENTS,
    DEMO_PLOTS,
    DEMO_PROFILE,
    DEMO_PROJECTS,
    DEMO_STAGES,
    DEMO_UPDATES,
} from '@/lib/promoteur-demo';
import { buildFoncierePassport, findZoneBenchmark } from '@/lib/noor-intelligence';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const projectId = new URL(request.url).searchParams.get('id');

    try {
        const dbProjects = await prisma.developerProject.findMany({
            where: {
                published: true,
                archivedAt: null,
                status: { not: 'CANCELLED' },
                ...(projectId ? { id: projectId } : {}),
            },
            orderBy: { updatedAt: 'desc' },
            include: {
                developer: {
                    select: {
                        id: true,
                        legalName: true,
                        tradeName: true,
                        verified: true,
                        city: true,
                        phone: true,
                        email: true,
                        rccm: true,
                        ninea: true,
                    },
                },
                plots: { orderBy: { plotNumber: 'asc' } },
                constructionStages: { orderBy: { order: 'asc' } },
                constructionUpdates: { orderBy: { createdAt: 'desc' }, take: 8 },
                complianceDocs: true,
            },
        });

        if (dbProjects.length > 0) {
            const items = dbProjects.map((p) => {
                const plots = p.plots || [];
                const passport = buildFoncierePassport({
                    id: p.id,
                    verified: Boolean(p.verified && p.developer?.verified),
                    features: [
                        ...(p.amenities || []),
                        ...(p.complianceDocs.some((d) => /titre/i.test(d.title)) ? ['Titre Foncier'] : []),
                    ],
                    title: p.name,
                    city: p.city || 'Dakar',
                    hasPermis: p.complianceDocs.some((d) => /permis/i.test(d.title)),
                    hasNotary: true,
                });
                const benchmark = findZoneBenchmark(p.location || p.city);
                return {
                    id: p.id,
                    name: p.name,
                    description: p.description,
                    category: p.category,
                    subType: p.subType,
                    location: p.location,
                    commune: p.commune,
                    city: p.city,
                    progressPercent: p.progressPercent,
                    priceFrom: p.priceFrom,
                    surfaceRange: p.surfaceRange,
                    unitTypesSummary: p.unitTypesSummary,
                    amenities: p.amenities,
                    coverImage: p.coverImage || '/images/guide-achat-villa.jpg',
                    gallery: p.gallery.length ? p.gallery : ['/images/guide-achat-villa.jpg'],
                    deliveryDate: p.deliveryDate,
                    verified: p.verified,
                    developer: p.developer,
                    plots: plots.map((plot) => ({
                        id: plot.id,
                        plotNumber: plot.plotNumber,
                        building: plot.building || 'Îlot A',
                        floor: plot.floor || 'RDC',
                        unitType: plot.unitType || 'Parcelle',
                        surfaceArea: plot.surfaceArea,
                        price: plot.price ?? p.priceFrom ?? 0,
                        status: plot.status,
                        features: plot.features,
                    })),
                    stages: p.constructionStages,
                    updates: p.constructionUpdates,
                    documents: p.complianceDocs.map((d) => ({
                        id: d.id,
                        title: d.title,
                        category: d.category,
                        status: d.status,
                        authority: d.authority,
                    })),
                    passport,
                    benchmark,
                };
            });

            return NextResponse.json({ success: true, source: 'database', programmes: items });
        }
    } catch (error) {
        console.warn('GET /api/programmes fallback to demo catalog:', error);
    }

    const demoSource = projectId ? DEMO_PROJECTS.filter((p) => p.id === projectId) : DEMO_PROJECTS;
    const programmes = demoSource.map((p) => {
        const plots = DEMO_PLOTS.filter((pl) => pl.projectId === p.id);
        const stages = DEMO_STAGES.filter((s) => s.projectId === p.id);
        const updates = DEMO_UPDATES.filter((u) => u.projectId === p.id);
        const documents = DEMO_DOCUMENTS.filter((d) => d.projectId === p.id);
        const passport = buildFoncierePassport({
            id: p.id,
            verified: p.verified,
            features: [...p.amenities, 'Titre Foncier'],
            title: p.name,
            city: p.city,
            hasPermis: true,
            hasNotary: true,
        });
        const benchmark = findZoneBenchmark(p.location || p.city);
        return {
            ...p,
            coverImage: p.coverImage || '/images/guide-achat-villa.jpg',
            developer: DEMO_PROFILE,
            plots: plots.map((pl) => ({
                id: pl.id,
                plotNumber: pl.plotNumber,
                building: pl.building,
                floor: pl.floor,
                unitType: pl.unitType,
                surfaceArea: pl.surfaceArea,
                price: pl.price,
                status: pl.status,
                features: pl.features,
            })),
            stages,
            updates,
            documents,
            passport,
            benchmark,
        };
    });

    return NextResponse.json({ success: true, source: 'demo', programmes });
}
