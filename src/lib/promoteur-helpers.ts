import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from './auth-guard';

export async function resolvePromoteurContext(request: NextRequest) {
    const auth = requireAuth(request, ['DEVELOPER', 'OWNER', 'ADMIN', 'AGENT']);
    if (auth.response) {
        return { errorResponse: auth.response };
    }

    const user = await prisma.user.findUnique({
        where: { id: auth.payload.userId },
        select: { id: true, email: true, name: true, role: true, developerId: true },
    }).catch(() => null);

    let developer = user?.developerId
        ? await prisma.developer.findUnique({ where: { id: user.developerId } }).catch(() => null)
        : null;

    if (!developer && auth.payload.email) {
        developer = await prisma.developer.findUnique({
            where: { email: auth.payload.email },
        }).catch(() => null);
    }

    if (!developer && (auth.payload.role === 'ADMIN' || auth.payload.role === 'DEVELOPER')) {
        developer = await prisma.developer.findFirst({
            orderBy: { createdAt: 'asc' },
        }).catch(() => null);
    }

    return {
        payload: auth.payload,
        user,
        developer,
    };
}

export async function recalculateProjectCounters(projectId: string) {
    const plots = await prisma.developerPlot.findMany({
        where: { projectId, archivedAt: null },
        select: { status: true },
    });

    const totalPlots = plots.length;
    const availablePlots = plots.filter((p) => p.status === 'AVAILABLE').length;
    const reservedPlots = plots.filter((p) => p.status === 'RESERVED').length;
    const soldPlots = plots.filter((p) => p.status === 'SOLD').length;

    await prisma.developerProject.update({
        where: { id: projectId },
        data: { totalPlots, availablePlots, reservedPlots, soldPlots },
    });
}
