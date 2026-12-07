import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guard';
import * as bcrypt from 'bcryptjs';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createUserAdminSchema = z.object({
    email: z.string().email('Email invalide'),
    name: z.string().min(2, 'Nom requis'),
    password: z.string().min(8, 'Mot de passe de 8 caractères minimum requis'),
    role: z.enum(['USER', 'AGENT', 'ADMIN', 'OWNER']).optional(),
    phone: z.string().optional().nullable(),
});

// GET /api/users - Liste des utilisateurs (ADMIN uniquement)
export async function GET(request: NextRequest) {
    const auth = requireAuth(request, ['ADMIN']);
    if (auth.response) return auth.response;

    try {
        const { searchParams } = new URL(request.url);
        const role = searchParams.get('role');
        const search = searchParams.get('search');
        const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);
        const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50') || 50));

        const where: any = {};
        if (role) where.role = role;
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    phone: true,
                    role: true,
                    avatar: true,
                    emailVerified: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: { properties: true, favorites: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: (page - 1) * limit,
            }),
            prisma.user.count({ where }),
        ]);

        return NextResponse.json({
            success: true,
            users,
            count: users.length,
            total,
            pages: Math.ceil(total / limit),
            page,
        });
    } catch (error: any) {
        console.error('Users GET error:', error);
        return NextResponse.json(
            { success: false, error: 'Erreur lors de la récupération des utilisateurs', details: error.message },
            { status: 500 }
        );
    }
}

// POST /api/users - Créer un utilisateur (ADMIN uniquement)
export async function POST(request: NextRequest) {
    const auth = requireAuth(request, ['ADMIN']);
    if (auth.response) return auth.response;

    try {
        const body = await request.json();
        const validation = createUserAdminSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: 'Données invalides', details: validation.error.errors },
                { status: 400 }
            );
        }

        const { email, name, password, role, phone } = validation.data;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return NextResponse.json(
                { success: false, error: 'Cet email est déjà utilisé' },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
                role: role || 'USER',
                phone: phone || null,
            },
            select: {
                id: true, email: true, name: true, phone: true, role: true, createdAt: true,
            },
        });

        return NextResponse.json({ success: true, user }, { status: 201 });
    } catch (error: any) {
        console.error('Users POST error:', error);
        return NextResponse.json(
            { success: false, error: 'Erreur lors de la création', details: error.message },
            { status: 500 }
        );
    }
}
