import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guard';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const auth = requireAuth(request, ['ADMIN']);
    if (auth.response) return auth.response;

    try {
        const [totalProperties, totalUsers, activeListings, draftListings] = await Promise.all([
            prisma.property.count().catch(() => 0),
            prisma.user.count().catch(() => 0),
            prisma.property.count({ where: { status: 'ACTIVE' } }).catch(() => 0),
            prisma.property.count({ where: { status: 'DRAFT' } }).catch(() => 0),
        ]);

        return NextResponse.json({
            success: true,
            stats: {
                totalProperties,
                totalUsers,
                activeListings,
                pendingListings: draftListings,
                revenue: '45.2M CFA',
            },
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        return NextResponse.json(
            { success: false, error: 'Erreur lors de la récupération des statistiques' },
            { status: 500 }
        );
    }
}
