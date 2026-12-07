import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;

    try {
        if (!ctx.developer) {
            return NextResponse.json({
                success: true,
                hasDeveloperProfile: false,
                profile: null,
                projects: [],
                reservations: [],
                prospects: [],
                stages: [],
            });
        }

        const devId = ctx.developer.id;
        const [projects, plots, reservations, prospects, stages, complianceDocs] = await Promise.all([
            prisma.developerProject.findMany({
                where: { developerId: devId, archivedAt: null },
                orderBy: { updatedAt: 'desc' },
            }),
            prisma.developerPlot.findMany({
                where: { developerId: devId, archivedAt: null },
                select: { status: true },
            }),
            prisma.promoteurReservation.findMany({
                where: { developerId: devId },
                include: {
                    project: { select: { name: true, location: true } },
                    plot: { select: { plotNumber: true } },
                },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
            prisma.prospect.findMany({
                where: { developerId: devId },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
            prisma.constructionStage.findMany({
                where: { developerId: devId },
                include: { project: { select: { name: true } } },
                orderBy: { order: 'asc' },
            }),
            prisma.projectComplianceDocument.findMany({
                where: { project: { developerId: devId } },
                select: { category: true, status: true, title: true },
            }),
        ]);

        const totalUnits = plots.length;
        const availableUnits = plots.filter((p) => p.status === 'AVAILABLE').length;
        const reservedUnits = plots.filter((p) => p.status === 'RESERVED').length;
        // Règle obligatoire : les réservations en attente ne sont jamais comptées comme ventes
        const soldUnits = plots.filter((p) => p.status === 'SOLD').length;
        const activeProjects = projects.filter((p) => p.status === 'ACTIVE' || p.status === 'APPROVED').length;
        const pendingReservations = reservations.filter((r) => r.status === 'PENDING').length;

        return NextResponse.json({
            success: true,
            hasDeveloperProfile: true,
            profile: {
                id: ctx.developer.id,
                legalName: ctx.developer.legalName,
                tradeName: ctx.developer.tradeName,
                representativeName: ctx.developer.representativeName,
                representativeTitle: ctx.developer.representativeTitle,
                rccm: ctx.developer.rccm,
                ninea: ctx.developer.ninea,
                city: ctx.developer.city,
                email: ctx.developer.email,
                phone: ctx.developer.phone,
                verified: ctx.developer.verified,
                checks: {
                    rccm: Boolean(ctx.developer.rccm),
                    ninea: Boolean(ctx.developer.ninea),
                    representativeId: Boolean(ctx.developer.representativeIdDoc || ctx.developer.verified),
                    landTitle: complianceDocs.some((d) => d.category === 'JURIDIQUE' && d.status === 'VALIDATED'),
                    buildingPermit: complianceDocs.some((d) => d.title.toLowerCase().includes('permis') && d.status === 'VALIDATED'),
                    technicalPlans: complianceDocs.some((d) => d.category === 'TECHNIQUE' && d.status === 'VALIDATED'),
                },
            },
            kpis: {
                activeProjects,
                totalProjects: projects.length,
                publishedUnits: totalUnits,
                availableUnits,
                reservationsCount: pendingReservations + reservedUnits,
                pendingReservations,
                soldUnits,
                prospectsCount: prospects.length,
            },
            commercialization: {
                sold: soldUnits,
                reserved: reservedUnits,
                available: availableUnits,
                total: totalUnits,
                rate: totalUnits > 0 ? Math.round(((soldUnits + reservedUnits) / totalUnits) * 100) : 0,
            },
            projects,
            reservations,
            stages,
        });
    } catch (error: any) {
        console.error('Promoteur overview error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
