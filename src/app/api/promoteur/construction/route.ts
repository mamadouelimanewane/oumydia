import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const updateConstructionSchema = z.object({
    projectId: z.string().min(1),
    stageId: z.string().optional().nullable(),
    title: z.string().min(2),
    description: z.string().optional(),
    progressPercent: z.number().int().min(0).max(100),
    photos: z.array(z.string()).optional(),
    videoUrl: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: true, stages: [], updates: [] });
    }

    try {
        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get('projectId');

        const where: any = { developerId: ctx.developer.id };
        if (projectId && projectId !== 'ALL') where.projectId = projectId;

        const [stages, updates] = await Promise.all([
            prisma.constructionStage.findMany({
                where,
                include: { project: { select: { name: true } } },
                orderBy: [{ projectId: 'asc' }, { order: 'asc' }],
            }),
            prisma.constructionUpdate.findMany({
                where,
                include: {
                    project: { select: { name: true } },
                    stage: { select: { name: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ]);

        return NextResponse.json({ success: true, stages, updates });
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
        const validation = updateConstructionSchema.safeParse(body);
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
            return NextResponse.json({ success: false, error: 'Projet non trouvé' }, { status: 404 });
        }

        const update = await prisma.constructionUpdate.create({
            data: {
                projectId: d.projectId,
                developerId: ctx.developer.id,
                stageId: d.stageId || null,
                title: d.title,
                description: d.description || '',
                progressPercent: d.progressPercent,
                photos: d.photos || [],
                videoUrl: d.videoUrl || null,
                authorName: ctx.user?.name || ctx.developer.representativeName,
            },
        });

        await prisma.developerProject.update({
            where: { id: d.projectId },
            data: {
                progressPercent: d.progressPercent,
                ...(d.progressPercent === 100 && { status: 'COMPLETED', completionDate: new Date() }),
            },
        });

        if (d.stageId) {
            await prisma.constructionStage.update({
                where: { id: d.stageId },
                data: {
                    progressPercent: d.progressPercent,
                    status: d.progressPercent >= 100 ? 'COMPLETED' : d.progressPercent > 0 ? 'IN_PROGRESS' : 'PENDING',
                    ...(d.progressPercent >= 100 && { completedAt: new Date() }),
                },
            });
        }

        return NextResponse.json({ success: true, update }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
