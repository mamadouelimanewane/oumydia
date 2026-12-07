import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guard';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const patchReservationSchema = z.object({
    status: z.enum(['PENDING', 'VALIDATED', 'COMPLETED', 'CANCELLED']).optional(),
    cancellationReason: z.string().optional().nullable(),
    cancellationType: z.enum(['CLIENT', 'DEVELOPER', 'AGENCY', 'FORCE_MAJEURE']).or(z.string()).optional().nullable(),
    signedContractUrl: z.string().optional().nullable(),
    totalPaid: z.number().nonnegative().optional(),
    balance: z.number().nonnegative().optional(),
    notifiedToDeveloper: z.boolean().optional(),
    addedToJournal: z.boolean().optional(),
});

// GET /api/reservations/[id] - Obtenir les détails d'une réservation (ADMIN/AGENT)
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const auth = requireAuth(request, ['ADMIN', 'AGENT']);
    if (auth.response) return auth.response;

    try {
        const reservation = await prisma.plotReservation.findUnique({
            where: { id: params.id },
            include: {
                plot: {
                    include: {
                        project: true,
                        developer: true,
                    },
                },
                agency: true,
                agent: true,
                payments: {
                    orderBy: { paymentDate: 'desc' },
                },
            },
        });

        if (!reservation) {
            return NextResponse.json({ success: false, error: 'Réservation non trouvée' }, { status: 404 });
        }

        return NextResponse.json({ success: true, reservation });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// PATCH /api/reservations/[id] - Mettre à jour une réservation (ADMIN/AGENT)
export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const auth = requireAuth(request, ['ADMIN', 'AGENT']);
    if (auth.response) return auth.response;

    try {
        const body = await request.json();
        const validation = patchReservationSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const { status } = validation.data;

        const currentReservation = await prisma.plotReservation.findUnique({
            where: { id: params.id },
            select: { plotId: true, status: true },
        });

        if (!currentReservation) {
            return NextResponse.json({ error: 'Réservation non trouvée' }, { status: 404 });
        }

        const data: any = { ...validation.data };
        if (status === 'VALIDATED') data.validatedAt = new Date();
        if (status === 'COMPLETED') data.completedAt = new Date();
        if (status === 'CANCELLED') data.cancelledAt = new Date();

        const updatedReservation = await prisma.plotReservation.update({
            where: { id: params.id },
            data,
        });

        if (status === 'CANCELLED') {
            await prisma.developerPlot.update({
                where: { id: currentReservation.plotId },
                data: { status: 'AVAILABLE', reservedAt: null },
            });
        } else if (status === 'VALIDATED' || status === 'COMPLETED') {
            await prisma.developerPlot.update({
                where: { id: currentReservation.plotId },
                data: { status: status === 'COMPLETED' ? 'SOLD' : 'RESERVED' },
            });
        }

        return NextResponse.json({ success: true, reservation: updatedReservation });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
