import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createReservationSchema = z.object({
    projectId: z.string().optional().nullable(),
    plotId: z.string().optional().nullable(),
    operationType: z.enum(['SALE', 'RENT']).default('SALE'),
    clientName: z.string().min(2),
    clientEmail: z.string().email(),
    clientPhone: z.string().min(4),
    clientAddress: z.string().optional().nullable(),
    clientCIN: z.string().optional().nullable(),
    amount: z.number().nonnegative(),
    documents: z.array(z.string()).optional(),
    notes: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: true, reservations: [], kpis: {} });
    }

    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const operationType = searchParams.get('operationType');
        const projectId = searchParams.get('projectId');
        const search = searchParams.get('search');

        const all = await prisma.promoteurReservation.findMany({
            where: { developerId: ctx.developer.id },
            include: {
                project: { select: { name: true, location: true } },
                plot: { select: { plotNumber: true } },
            },
            orderBy: { createdAt: 'desc' },
        });

        const kpis = {
            total: all.length,
            pending: all.filter((r) => r.status === 'PENDING').length,
            accepted: all.filter((r) => r.status === 'ACCEPTED' || r.status === 'COMPLETED').length,
            refused: all.filter((r) => r.status === 'REFUSED' || r.status === 'CANCELLED').length,
            sales: all.filter((r) => r.operationType === 'SALE').length,
            rentals: all.filter((r) => r.operationType === 'RENT').length,
        };

        const filtered = all.filter((r) => {
            if (status && status !== 'ALL' && r.status !== status) return false;
            if (operationType && operationType !== 'ALL' && r.operationType !== operationType) return false;
            if (projectId && projectId !== 'ALL' && r.projectId !== projectId) return false;
            if (search) {
                const q = search.toLowerCase();
                const match =
                    r.clientName.toLowerCase().includes(q) ||
                    r.clientPhone.toLowerCase().includes(q) ||
                    r.reference.toLowerCase().includes(q) ||
                    (r.plot?.plotNumber || '').toLowerCase().includes(q) ||
                    (r.project?.name || '').toLowerCase().includes(q);
                if (!match) return false;
            }
            return true;
        });

        return NextResponse.json({ success: true, reservations: filtered, kpis });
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
        const validation = createReservationSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const d = validation.data;
        const reference = `RES-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        // Règle obligatoire : toute demande démarre en PENDING et n'est pas considérée comme vente
        const reservation = await prisma.promoteurReservation.create({
            data: {
                reference,
                developerId: ctx.developer.id,
                projectId: d.projectId || null,
                plotId: d.plotId || null,
                operationType: d.operationType,
                status: 'PENDING',
                clientName: d.clientName,
                clientEmail: d.clientEmail,
                clientPhone: d.clientPhone,
                clientAddress: d.clientAddress || null,
                clientCIN: d.clientCIN || null,
                amount: d.amount,
                documents: d.documents || [],
                notes: d.notes || null,
            },
        });

        return NextResponse.json({ success: true, reservation }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
