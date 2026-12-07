import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recalculateProjectCounters, resolvePromoteurContext } from '@/lib/promoteur-helpers';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createPlotSchema = z.object({
    projectId: z.string().min(1),
    plotNumber: z.string().min(1),
    building: z.string().optional(),
    floor: z.string().optional(),
    unitType: z.string().optional(),
    surfaceArea: z.number().positive(),
    price: z.number().nonnegative(),
    bedrooms: z.number().int().min(0).optional(),
    bathrooms: z.number().int().min(0).optional(),
    livingRooms: z.number().int().min(0).optional(),
    kitchens: z.number().int().min(0).optional(),
    balconies: z.number().int().min(0).optional(),
    parking: z.boolean().optional(),
    hasElevator: z.boolean().optional(),
    hasAC: z.boolean().optional(),
    features: z.array(z.string()).optional(),
    images: z.array(z.string()).optional(),
});

export async function GET(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: true, plots: [] });
    }

    try {
        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get('projectId');
        const building = searchParams.get('building');
        const unitType = searchParams.get('unitType');
        const status = searchParams.get('status');
        const search = searchParams.get('search');

        const where: any = { developerId: ctx.developer.id, archivedAt: null };
        if (projectId && projectId !== 'ALL') where.projectId = projectId;
        if (building && building !== 'ALL') where.building = building;
        if (unitType && unitType !== 'ALL') where.unitType = unitType;
        if (status && status !== 'ALL') where.status = status;
        if (search) {
            where.OR = [
                { plotNumber: { contains: search, mode: 'insensitive' } },
                { unitType: { contains: search, mode: 'insensitive' } },
                { building: { contains: search, mode: 'insensitive' } },
            ];
        }

        const plots = await prisma.developerPlot.findMany({
            where,
            include: { project: { select: { name: true } } },
            orderBy: { plotNumber: 'asc' },
        });

        return NextResponse.json({ success: true, plots, count: plots.length });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Promoteur introuvable' }, { status: 404 });
    }

    try {
        const body = await request.json();
        const validation = createPlotSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const d = validation.data;
        const project = await prisma.developerProject.findFirst({
            where: { id: d.projectId, developerId: ctx.developer.id },
        });
        if (!project) {
            return NextResponse.json({ success: false, error: 'Projet introuvable' }, { status: 404 });
        }

        const plot = await prisma.developerPlot.create({
            data: {
                projectId: d.projectId,
                developerId: ctx.developer.id,
                plotNumber: d.plotNumber,
                building: d.building || 'Bât. A',
                floor: d.floor || 'Étage 1',
                unitType: d.unitType || 'F3',
                surfaceArea: d.surfaceArea,
                price: d.price,
                bedrooms: d.bedrooms ?? 2,
                bathrooms: d.bathrooms ?? 2,
                livingRooms: d.livingRooms ?? 1,
                kitchens: d.kitchens ?? 1,
                balconies: d.balconies ?? 1,
                parking: d.parking ?? true,
                hasElevator: d.hasElevator ?? true,
                hasAC: d.hasAC ?? true,
                features: d.features || [],
                images: d.images || [],
                status: 'AVAILABLE',
            },
        });

        await recalculateProjectCounters(d.projectId);

        return NextResponse.json({ success: true, plot }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
