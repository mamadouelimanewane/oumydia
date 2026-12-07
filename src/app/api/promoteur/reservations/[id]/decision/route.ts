import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { recalculateProjectCounters, resolvePromoteurContext } from '@/lib/promoteur-helpers';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const decisionSchema = z.object({
    action: z.enum(['ACCEPT', 'REFUSE', 'COMPLETE', 'CANCEL']),
    decisionNote: z.string().optional().nullable(),
});

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Promoteur introuvable' }, { status: 404 });
    }

    try {
        const body = await request.json();
        const validation = decisionSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json({ success: false, error: 'Action invalide' }, { status: 400 });
        }

        const existing = await prisma.promoteurReservation.findFirst({
            where: { id: params.id, developerId: ctx.developer.id },
        });
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Réservation non trouvée' }, { status: 404 });
        }

        const { action, decisionNote } = validation.data;
        const statusMap = {
            ACCEPT: 'ACCEPTED',
            REFUSE: 'REFUSED',
            COMPLETE: 'COMPLETED',
            CANCEL: 'CANCELLED',
        } as const;

        const nextStatus = statusMap[action];

        const updated = await prisma.promoteurReservation.update({
            where: { id: existing.id },
            data: {
                status: nextStatus,
                decisionNote: decisionNote || existing.decisionNote,
                decidedAt: new Date(),
            },
        });

        // Règle obligatoire : actualiser automatiquement le statut du bien/lot et les compteurs du projet
        if (existing.plotId) {
            if (action === 'ACCEPT') {
                await prisma.developerPlot.update({
                    where: { id: existing.plotId },
                    data: { status: 'RESERVED', reservedAt: new Date() },
                });
            } else if (action === 'COMPLETE') {
                await prisma.developerPlot.update({
                    where: { id: existing.plotId },
                    data: { status: 'SOLD', soldAt: new Date() },
                });
            } else if (action === 'REFUSE' || action === 'CANCEL') {
                const otherActive = await prisma.promoteurReservation.findFirst({
                    where: {
                        plotId: existing.plotId,
                        id: { not: existing.id },
                        status: { in: ['ACCEPTED', 'COMPLETED'] },
                    },
                });
                if (!otherActive) {
                    await prisma.developerPlot.update({
                        where: { id: existing.plotId },
                        data: { status: 'AVAILABLE', reservedAt: null },
                    });
                }
            }

            if (existing.projectId) {
                await recalculateProjectCounters(existing.projectId);
            }
        }

        return NextResponse.json({ success: true, reservation: updated });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
