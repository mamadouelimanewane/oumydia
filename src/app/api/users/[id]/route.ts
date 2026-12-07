import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guard';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const updateUserAdminSchema = z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    role: z.enum(['USER', 'AGENT', 'ADMIN', 'OWNER']).optional(),
    phone: z.string().nullable().optional(),
});

// PUT /api/users/[id] - Modifier un utilisateur (ADMIN uniquement)
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const auth = requireAuth(request, ['ADMIN']);
    if (auth.response) return auth.response;

    try {
        const body = await request.json();
        const validation = updateUserAdminSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const user = await prisma.user.update({
            where: { id: params.id },
            data: validation.data,
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                role: true,
                updatedAt: true,
            },
        });

        return NextResponse.json({
            success: true,
            user,
        });
    } catch (error) {
        console.error('Update user error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la modification' },
            { status: 500 }
        );
    }
}

// DELETE /api/users/[id] - Supprimer un utilisateur (ADMIN uniquement)
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const auth = requireAuth(request, ['ADMIN']);
    if (auth.response) return auth.response;

    if (auth.payload.userId === params.id) {
        return NextResponse.json(
            { error: 'Vous ne pouvez pas supprimer votre propre compte administrateur' },
            { status: 400 }
        );
    }

    try {
        await prisma.user.delete({
            where: { id: params.id },
        });

        return NextResponse.json({
            success: true,
            message: 'Utilisateur supprimé',
        });
    } catch (error) {
        console.error('Delete user error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la suppression' },
            { status: 500 }
        );
    }
}
