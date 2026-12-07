import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminOrSecret } from '@/lib/auth-guard';

export const dynamic = 'force-dynamic';

// GET /api/admin/seed - Vérifier les compteurs de la base PostgreSQL (ADMIN ou SECRET)
export async function GET(request: NextRequest) {
    const auth = requireAdminOrSecret(request);
    if (auth.response) return auth.response;

    try {
        const counts = {
            users: await prisma.user.count(),
            properties: await prisma.property.count(),
            developers: await prisma.developer.count(),
            projects: await prisma.developerProject.count(),
            plots: await prisma.developerPlot.count(),
            reservations: await prisma.promoteurReservation.count(),
            prospects: await prisma.prospect.count(),
            constructionStages: await prisma.constructionStage.count(),
        };

        return NextResponse.json({
            success: true,
            empty: counts.properties === 0 && counts.developers === 0,
            counts,
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
