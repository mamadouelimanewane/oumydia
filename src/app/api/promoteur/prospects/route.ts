import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createProspectSchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(4),
    searchType: z.enum(['SALE', 'RENT']).default('SALE'),
    projectId: z.string().optional().nullable(),
    plotId: z.string().optional().nullable(),
    targetLabel: z.string().optional().nullable(),
    estimatedBudget: z.number().nonnegative().optional().nullable(),
    status: z.enum(['NEW', 'INTERESTED', 'FOLLOW_UP', 'NEGOTIATION', 'CONVERTED', 'LOST']).default('NEW'),
    assignedAgent: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: true, prospects: [], kpis: {} });
    }

    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const searchType = searchParams.get('searchType');

        const all = await prisma.prospect.findMany({
            where: { developerId: ctx.developer.id },
            include: {
                project: { select: { name: true } },
                plot: { select: { plotNumber: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        const kpis = {
            total: all.length,
            newCount: all.filter((p) => p.status === 'NEW').length,
            interested: all.filter((p) => p.status === 'INTERESTED').length,
            followUp: all.filter((p) => p.status === 'FOLLOW_UP').length,
            converted: all.filter((p) => p.status === 'CONVERTED').length,
            lost: all.filter((p) => p.status === 'LOST').length,
        };

        const filtered = all.filter((p) => {
            if (status && status !== 'ALL' && p.status !== status) return false;
            if (searchType && searchType !== 'ALL' && p.searchType !== searchType) return false;
            if (search) {
                const q = search.toLowerCase();
                const match =
                    `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
                    p.email.toLowerCase().includes(q) ||
                    p.phone.toLowerCase().includes(q) ||
                    (p.targetLabel || '').toLowerCase().includes(q);
                if (!match) return false;
            }
            return true;
        });

        return NextResponse.json({ success: true, prospects: filtered, kpis });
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
        const validation = createProspectSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const d = validation.data;
        const prospect = await prisma.prospect.create({
            data: {
                developerId: ctx.developer.id,
                firstName: d.firstName,
                lastName: d.lastName,
                email: d.email,
                phone: d.phone,
                searchType: d.searchType,
                projectId: d.projectId || null,
                plotId: d.plotId || null,
                targetLabel: d.targetLabel || null,
                estimatedBudget: d.estimatedBudget ?? null,
                status: d.status,
                assignedAgent: d.assignedAgent || ctx.user?.name || 'Équipe commerciale',
                notes: d.notes || null,
                activities: [
                    {
                        id: `act-${Date.now()}`,
                        date: new Date().toISOString().slice(0, 10),
                        type: 'NOTE',
                        summary: 'Prospect créé dans l’Espace Promoteur.',
                        author: ctx.user?.name || ctx.developer.representativeName,
                    },
                ],
            },
        });

        return NextResponse.json({ success: true, prospect }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
