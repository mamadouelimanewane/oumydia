import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recalculateProjectCounters, resolvePromoteurContext } from '@/lib/promoteur-helpers';

export const dynamic = 'force-dynamic';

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
        const existing = await prisma.developerPlot.findFirst({
            where: { id: params.id, developerId: ctx.developer.id },
        });
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Lot non trouvé' }, { status: 404 });
        }

        const body = await request.json();
        if (body.action === 'archive') {
            const archived = await prisma.developerPlot.update({
                where: { id: existing.id },
                data: { archivedAt: new Date(), status: 'WITHDRAWN' },
            });
            await recalculateProjectCounters(existing.projectId);
            return NextResponse.json({ success: true, plot: archived });
        }

        const {
            plotNumber,
            building,
            floor,
            unitType,
            surfaceArea,
            price,
            status,
            features,
            images,
            bedrooms,
            bathrooms,
            parking,
            hasElevator,
            hasAC,
        } = body;

        const updated = await prisma.developerPlot.update({
            where: { id: existing.id },
            data: {
                ...(plotNumber !== undefined && { plotNumber }),
                ...(building !== undefined && { building }),
                ...(floor !== undefined && { floor }),
                ...(unitType !== undefined && { unitType }),
                ...(surfaceArea !== undefined && { surfaceArea: Number(surfaceArea) }),
                ...(price !== undefined && { price: Number(price) }),
                ...(status !== undefined && { status }),
                ...(features !== undefined && { features }),
                ...(images !== undefined && { images }),
                ...(bedrooms !== undefined && { bedrooms }),
                ...(bathrooms !== undefined && { bathrooms }),
                ...(parking !== undefined && { parking }),
                ...(hasElevator !== undefined && { hasElevator }),
                ...(hasAC !== undefined && { hasAC }),
                ...(status === 'RESERVED' && { reservedAt: new Date() }),
                ...(status === 'SOLD' && { soldAt: new Date() }),
            },
        });

        await recalculateProjectCounters(existing.projectId);

        return NextResponse.json({ success: true, plot: updated });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
