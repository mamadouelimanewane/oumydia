import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';

export const dynamic = 'force-dynamic';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Promoteur introuvable' }, { status: 404 });
    }

    try {
        const project = await prisma.developerProject.findFirst({
            where: { id: params.id, developerId: ctx.developer.id },
            include: {
                plots: { where: { archivedAt: null }, orderBy: { plotNumber: 'asc' } },
                constructionStages: { orderBy: { order: 'asc' } },
                constructionUpdates: { orderBy: { createdAt: 'desc' } },
                complianceDocs: { orderBy: { createdAt: 'desc' } },
                promoteurReservations: { orderBy: { createdAt: 'desc' } },
            },
        });

        if (!project) {
            return NextResponse.json({ success: false, error: 'Projet non trouvé' }, { status: 404 });
        }

        return NextResponse.json({ success: true, project });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Promoteur introuvable' }, { status: 404 });
    }

    try {
        const existing = await prisma.developerProject.findFirst({
            where: { id: params.id, developerId: ctx.developer.id },
        });
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Projet non trouvé' }, { status: 404 });
        }

        const body = await request.json();

        if (body.action === 'duplicate') {
            const copy = await prisma.developerProject.create({
                data: {
                    developerId: existing.developerId,
                    name: `${existing.name} (Copie)`,
                    description: existing.description,
                    category: existing.category,
                    subType: existing.subType,
                    location: existing.location,
                    commune: existing.commune,
                    city: existing.city,
                    region: existing.region,
                    totalPlots: existing.totalPlots,
                    availablePlots: existing.totalPlots,
                    reservedPlots: 0,
                    soldPlots: 0,
                    progressPercent: 0,
                    priceFrom: existing.priceFrom,
                    surfaceRange: existing.surfaceRange,
                    unitTypesSummary: existing.unitTypesSummary,
                    amenities: existing.amenities,
                    coverImage: existing.coverImage,
                    gallery: existing.gallery,
                    status: 'PLANNING',
                    verified: existing.verified,
                    published: false,
                },
            });
            return NextResponse.json({ success: true, project: copy }, { status: 201 });
        }

        if (body.action === 'archive') {
            const archived = await prisma.developerProject.update({
                where: { id: existing.id },
                data: { archivedAt: new Date(), published: false, status: 'SUSPENDED' },
            });
            return NextResponse.json({ success: true, project: archived });
        }

        const {
            name,
            description,
            location,
            city,
            subType,
            status,
            priceFrom,
            surfaceRange,
            unitTypesSummary,
            amenities,
            deliveryDate,
            published,
        } = body;

        const updated = await prisma.developerProject.update({
            where: { id: existing.id },
            data: {
                ...(name !== undefined && { name }),
                ...(description !== undefined && { description }),
                ...(location !== undefined && { location }),
                ...(city !== undefined && { city }),
                ...(subType !== undefined && { subType }),
                ...(status !== undefined && { status }),
                ...(priceFrom !== undefined && { priceFrom }),
                ...(surfaceRange !== undefined && { surfaceRange }),
                ...(unitTypesSummary !== undefined && { unitTypesSummary }),
                ...(amenities !== undefined && { amenities }),
                ...(deliveryDate !== undefined && { deliveryDate: deliveryDate ? new Date(deliveryDate) : null }),
                ...(published !== undefined && { published: Boolean(published && existing.verified) }),
            },
        });

        return NextResponse.json({ success: true, project: updated });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
