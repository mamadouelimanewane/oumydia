import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const DEV_FALLBACK_SECRET = 'dev-only-jwt-secret-change-in-production';

function getEdgeJwtSecret(): string | null {
    const secret = process.env.JWT_SECRET;
    if (secret && secret.trim().length > 0) {
        return secret;
    }
    if (process.env.NODE_ENV === 'production') {
        return null;
    }
    return DEV_FALLBACK_SECRET;
}

function base64UrlToUint8Array(base64Url: string): Uint8Array {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function verifyAdminJwtEdge(token: string): Promise<boolean> {
    const secret = getEdgeJwtSecret();
    if (!secret) return false;

    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const [encodedHeader, encodedPayload, encodedSignature] = parts;

    try {
        const header = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(encodedHeader)));
        if (header.alg !== 'HS256') return false;

        const key = await crypto.subtle.importKey(
            'raw',
            new TextEncoder().encode(secret),
            { name: 'HMAC', hash: 'SHA-256' },
            false,
            ['verify']
        );

        const data = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);
        const signature = base64UrlToUint8Array(encodedSignature);
        const validSignature = await crypto.subtle.verify(
            'HMAC',
            key,
            signature as unknown as BufferSource,
            data as unknown as BufferSource
        );
        if (!validSignature) return false;

        const payload = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(encodedPayload)));
        if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
            return false;
        }

        return payload.role === 'ADMIN';
    } catch {
        return false;
    }
}

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    if (path.startsWith('/admin') && path !== '/admin/login') {
        const adminToken = request.cookies.get('admin_token')?.value;

        if (!adminToken || !(await verifyAdminJwtEdge(adminToken))) {
            const response = NextResponse.redirect(new URL('/admin/login', request.url));
            if (adminToken) {
                response.cookies.delete('admin_token');
            }
            return response;
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/admin/:path*',
};
