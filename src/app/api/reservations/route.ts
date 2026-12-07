import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guard';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createReservationSchema = z.object({
    plotId: z.string().min(1),
    agencyId: z.string().min(1),
    agentId: z.string().optional().nullable(),
    reservationNumber: z.string().min(1),
    clientFirstName: z.string().min(1),
    clientLastName: z.string().min(1),
    clientEmail: z.string().email(),
    clientPhone: z.string().min(4),
    clientAddress: z.string().optional().nullable(),
    clientCIN: z.string().optional().nullable(),
    clientCINUrl: z.string().optional().nullable(),
    cessionPricePerSqm: z.number().nonnegative(),
    agencyMarginPerSqm: z.number().nonnegative(),
    surfaceArea: z.number().positive(),
    cessionPrice: z.number().nonnegative(),
    agencyMargin: z.number().nonnegative(),
    finalPrice: z.number().nonnegative(),
    cashDiscount: z.number().nonnegative().optional(),
    cashDiscountRate: z.number().nonnegative().optional(),
    paymentType: z.enum(['CASH', 'INSTALLMENT', 'MORTGAGE']).or(z.string().min(1)),
    downPayment: z.number().nonnegative(),
    balance: z.number().nonnegative(),
    appliedPricingRuleId: z.string().optional().nullable(),
    appliedMarginConfigId: z.string().optional().nullable(),
    calculationDetails: z.any().optional(),
});

// GET /api/reservations - Liste des réservations (ADMIN/AGENT)
export async function GET(request: NextRequest) {
    const auth = requireAuth(request, ['ADMIN', 'AGENT']);
    if (auth.response) return auth.response;

    try {
        const { searchParams } = new URL(request.url);
        const agencyId = searchParams.get('agencyId');
        const developerId = searchParams.get('developerId');
        const status = searchParams.get('status');
        const plotId = searchParams.get('plotId');

        const where: any = {};
        if (agencyId) where.agencyId = agencyId;
        if (developerId) where.developerId = developerId;
        if (status) where.status = status;
        if (plotId) where.plotId = plotId;

        const reservations = await prisma.plotReservation.findMany({
            where,
            include: {
                plot: {
                    select: {
                        plotNumber: true,
                        block: true,
                        surfaceArea: true,
                        project: { select: { name: true, location: true } },
                    },
                },
                agency: { select: { legalName: true } },
                agent: { select: { firstName: true, lastName: true, email: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({
            success: true,
            reservations,
            count: reservations.length,
        });
    } catch (error: any) {
        console.error('Reservations API error:', error);
        return NextResponse.json(
            { success: false, error: 'Erreur lors de la récupération', details: error.message },
            { status: 500 }
        );
    }
}

// POST /api/reservations - Créer une réservation (ADMIN/AGENT)
export async function POST(request: NextRequest) {
    const auth = requireAuth(request, ['ADMIN', 'AGENT']);
    if (auth.response) return auth.response;

    try {
        const body = await request.json();
        const validation = createReservationSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données de réservation invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const reservation = await prisma.plotReservation.create({
            data: validation.data as any,
            include: {
                plot: {
                    select: {
                        plotNumber: true,
                        block: true,
                        project: { select: { name: true } },
                    },
                },
                agency: { select: { legalName: true } },
            },
        });

        return NextResponse.json({ success: true, reservation }, { status: 201 });
    } catch (error: any) {
        console.error('Create reservation error:', error);
        return NextResponse.json(
            { success: false, error: 'Erreur lors de la création', details: error.message },
            { status: 500 }
        );
    }
}
