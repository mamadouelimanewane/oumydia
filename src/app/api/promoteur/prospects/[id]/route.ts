import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolvePromoteurContext } from '@/lib/promoteur-helpers';

export const dynamic = 'force-dynamic';

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Promoteur introuvable' }, { status: 404 });
    }

    try {
        const existing = await prisma.prospect.findFirst({
            where: { id: params.id, developerId: ctx.developer.id },
        });
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Prospect introuvable' }, { status: 404 });
        }

        const body = await request.json();
        const {
            firstName,
            lastName,
            email,
            phone,
            searchType,
            projectId,
            plotId,
            targetLabel,
            estimatedBudget,
            status,
            assignedAgent,
            notes,
            newActivity,
        } = body;

        const existingActivities = Array.isArray(existing.activities) ? existing.activities : [];
        const nextActivities = newActivity
            ? [
                  {
                      id: `act-${Date.now()}`,
                      date: new Date().toISOString().slice(0, 10),
                      type: newActivity.type || 'NOTE',
                      summary: newActivity.summary,
                      author: ctx.user?.name || ctx.developer.representativeName,
                  },
                  ...existingActivities,
              ]
            : existingActivities;

        const updated = await prisma.prospect.update({
            where: { id: existing.id },
            data: {
                ...(firstName !== undefined && { firstName }),
                ...(lastName !== undefined && { lastName }),
                ...(email !== undefined && { email }),
                ...(phone !== undefined && { phone }),
                ...(searchType !== undefined && { searchType }),
                ...(projectId !== undefined && { projectId: projectId || null }),
                ...(plotId !== undefined && { plotId: plotId || null }),
                ...(targetLabel !== undefined && { targetLabel }),
                ...(estimatedBudget !== undefined && { estimatedBudget: estimatedBudget === null ? null : Number(estimatedBudget) }),
                ...(status !== undefined && { status }),
                ...(assignedAgent !== undefined && { assignedAgent }),
                ...(notes !== undefined && { notes }),
                activities: nextActivities as any,
            },
        });

        return NextResponse.json({ success: true, prospect: updated });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const ctx = await resolvePromoteurContext(request);
    if (ctx.errorResponse) return ctx.errorResponse;
    if (!ctx.developer) {
        return NextResponse.json({ success: false, error: 'Promoteur introuvable' }, { status: 404 });
    }

    try {
        const existing = await prisma.prospect.findFirst({
            where: { id: params.id, developerId: ctx.developer.id },
        });
        if (!existing) {
            return NextResponse.json({ success: false, error: 'Prospect introuvable' }, { status: 404 });
        }

        await prisma.prospect.delete({ where: { id: existing.id } });
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
