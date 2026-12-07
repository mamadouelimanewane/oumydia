import { NextRequest, NextResponse } from 'next/server';
import { JWTPayload, verifyToken } from './jwt';

export type AuthGuardResult =
    | { payload: JWTPayload; response?: never }
    | { payload?: never; response: NextResponse };

export function extractRequestToken(request: NextRequest): string | null {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
        const bearerToken = authHeader.slice(7).trim();
        if (bearerToken && bearerToken !== 'undefined' && bearerToken !== 'null') {
            return bearerToken;
        }
    }

    const cookieToken = request.cookies.get('admin_token')?.value;
    if (cookieToken && cookieToken.trim().length > 0) {
        return cookieToken.trim();
    }

    return null;
}

export function requireAuth(
    request: NextRequest,
    allowedRoles?: string[]
): AuthGuardResult {
    const token = extractRequestToken(request);
    if (!token) {
        return {
            response: NextResponse.json(
                { success: false, error: 'Non authentifié' },
                { status: 401 }
            ),
        };
    }

    const payload = verifyToken(token);
    if (!payload) {
        return {
            response: NextResponse.json(
                { success: false, error: 'Token invalide ou expiré' },
                { status: 401 }
            ),
        };
    }

    if (allowedRoles && !allowedRoles.includes(payload.role)) {
        return {
            response: NextResponse.json(
                { success: false, error: 'Accès refusé' },
                { status: 403 }
            ),
        };
    }

    return { payload };
}

export function requireAdminOrSecret(request: NextRequest): AuthGuardResult {
    const authHeader = request.headers.get('authorization');
    const configuredSecret = (
        process.env.JETON_SECRET_ADMIN ||
        process.env.ADMIN_SECRET_TOKEN ||
        ''
    ).trim();

    if (configuredSecret.length >= 16 && authHeader === `Bearer ${configuredSecret}`) {
        return {
            payload: {
                userId: 'system-secret',
                email: 'system@noorimmo.sn',
                role: 'ADMIN',
            },
        };
    }

    return requireAuth(request, ['ADMIN']);
}
