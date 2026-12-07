import { NextRequest, NextResponse } from 'next/server';
import { signToken } from '@/lib/jwt';

export const dynamic = 'force-dynamic';

// Lazy import prisma
let prisma: any;
try {
    prisma = require('@/lib/prisma').prisma;
} catch {
    console.warn('Prisma not available for admin login');
}

let bcrypt: any;
try {
    bcrypt = require('bcryptjs');
} catch {
    console.warn('bcryptjs not available');
}

function attachAdminCookie(response: NextResponse, token: string): NextResponse {
    response.cookies.set('admin_token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24, // 24h
    });
    return response;
}

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email et mot de passe requis' },
                { status: 400 }
            );
        }

        // Demo credentials only allowed explicitly in non-production environments
        if (
            process.env.NODE_ENV !== 'production' &&
            process.env.ENABLE_DEMO_ADMIN === 'true' &&
            email === 'admin@diwaan.sn' &&
            password === 'admin123'
        ) {
            const token = signToken({
                userId: 'admin-demo',
                email: 'admin@diwaan.sn',
                role: 'ADMIN',
            });

            return attachAdminCookie(
                NextResponse.json({
                    success: true,
                    user: {
                        id: 'admin-demo',
                        email: 'admin@diwaan.sn',
                        name: 'Admin Noor Immo',
                        role: 'ADMIN',
                    },
                }),
                token
            );
        }

        // Real authentication with database
        if (!prisma || !bcrypt) {
            return NextResponse.json(
                { error: 'Service temporairement indisponible' },
                { status: 503 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                name: true,
                password: true,
                role: true,
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'Identifiants invalides' },
                { status: 401 }
            );
        }

        if (user.role !== 'ADMIN') {
            return NextResponse.json(
                { error: 'Accès réservé aux administrateurs' },
                { status: 403 }
            );
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return NextResponse.json(
                { error: 'Identifiants invalides' },
                { status: 401 }
            );
        }

        const token = signToken({
            userId: user.id,
            email: user.email,
            role: user.role,
        });

        return attachAdminCookie(
            NextResponse.json({
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
            }),
            token
        );
    } catch (error) {
        console.error('Admin login error:', error);
        return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
    }
}
