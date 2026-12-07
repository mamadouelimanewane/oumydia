import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createProjectSchema = z.object({
    category: z.enum(['PROGRAM', 'INDIVIDUAL']).default('PROGRAM'),
    subType: z.string().min(1),
    name: z.string().min(2),
    description: z.string().min(5),
    location: z.string().min(2),
    commune: z.string().optional(),
    city: z.string().min(2),
    region: z.string().optional(),
    totalPlots: z.number().int().min(1).default(1),
    priceFrom: z.number().nonnegative().optional(),
    surfaceRange: z.string().optional(),
    unitTypesSummary: z.string().optional(),
    deliveryDate: z.string().optional().nullable(),
    plannedStartDate: z.string().optional().nullable(),
    amenities: z.array(z.string()).optional(),
    coverImage: z.string().optional(),
    gallery: z.array(z.string()).optional(),
    videoUrl: z.string().optional().nullable(),
    administrativeDocs: z.array(z.string()).optional(),
    publishNow: z.boolean().optional(),
    initialLots: z
        .array(
            z.object({
                plotNumber: z.string().min(1),
                building: z.string().optional(),
                floor: z.string().optional(),
                unitType: z.string().optional(),
                surfaceArea: z.number().positive(),
                price: z.number().nonnegative(),
            })
        )
        .optional(),
});

export async function GET(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: true, projects: [] });
    }

    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const city = searchParams.get('city');
        const includeArchived = searchParams.get('includeArchived') === 'true';

        const where: any = { developerId: ctx.developer.id };
        if (!includeArchived) where.archivedAt = null;
        if (category && category !== 'ALL') where.category = category;
        if (status && status !== 'ALL') where.status = status;
        if (city && city !== 'ALL') where.city = { contains: city, mode: 'insensitive' };
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { location: { contains: search, mode: 'insensitive' } },
                { city: { contains: search, mode: 'insensitive' } },
            ];
        }

        const projects = await prisma.developerProject.findMany({
            where,
            orderBy: { updatedAt: 'desc' },
        });

        return NextResponse.json({ success: true, projects, count: projects.length });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Profil promoteur introuvable' }, { status: 404 });
    }

    try {
        const body = await request.json();
        const validation = createProjectSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const data = validation.data;
        const lots = data.initialLots || [];
        // Règle obligatoire : un projet ne peut être publié publiquement que si le promoteur est vérifié
        const canPublish = Boolean(data.publishNow && ctx.developer.verified);

        const project = await prisma.developerProject.create({
            data: {
                developerId: ctx.developer.id,
                category: data.category,
                subType: data.subType,
                name: data.name,
                description: data.description,
                location: data.location,
                commune: data.commune || data.location,
                city: data.city,
                region: data.region || data.city,
                totalPlots: lots.length > 0 ? lots.length : data.totalPlots,
                availablePlots: lots.length > 0 ? lots.length : data.totalPlots,
                reservedPlots: 0,
                soldPlots: 0,
                progressPercent: 0,
                priceFrom: data.priceFrom ?? (lots[0]?.price || null),
                surfaceRange: data.surfaceRange,
                unitTypesSummary: data.unitTypesSummary,
                amenities: data.amenities || [],
                coverImage: data.coverImage || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200',
                gallery: data.gallery || [],
                videoUrl: data.videoUrl || null,
                administrativeDocs: data.administrativeDocs || [],
                status: canPublish ? 'ACTIVE' : 'PLANNING',
                verified: ctx.developer.verified,
                published: canPublish,
                plannedStartDate: data.plannedStartDate ? new Date(data.plannedStartDate) : null,
                deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : null,
            },
        });

        if (lots.length > 0) {
            await prisma.developerPlot.createMany({
                data: lots.map((lot) => ({
                    projectId: project.id,
                    developerId: ctx.developer!.id,
                    plotNumber: lot.plotNumber,
                    building: lot.building || 'Bât. A',
                    floor: lot.floor || 'RDC',
                    unitType: lot.unitType || data.subType,
                    surfaceArea: lot.surfaceArea,
                    price: lot.price,
                    status: 'AVAILABLE',
                })),
            });
        }

        // Étapes par défaut du suivi de chantier
        const defaultStages = ['Préparation', 'Fondations', 'Gros œuvre', 'Finitions', 'Livraison'];
        await prisma.constructionStage.createMany({
            data: defaultStages.map((name, idx) => ({
                projectId: project.id,
                developerId: ctx.developer!.id,
                name,
                order: idx + 1,
                status: idx === 0 ? 'IN_PROGRESS' : 'PENDING',
                progressPercent: 0,
            })),
        });

        return NextResponse.json({ success: true, project }, { status: 201 });
    } catch (error: any) {
        console.error('Create promoteur project error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
