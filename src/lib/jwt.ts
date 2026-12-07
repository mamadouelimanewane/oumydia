import jwt from 'jsonwebtoken';

const DEV_FALLBACK_SECRET = 'dev-only-jwt-secret-change-in-production';

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (secret && secret.trim().length > 0) {
        return secret;
    }
    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET environment variable must be set in production');
    }
    return DEV_FALLBACK_SECRET;
}

export interface JWTPayload {
    userId: string;
    email: string;
    role: string;
}

export function signToken(payload: JWTPayload): string {
    return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
    try {
        return jwt.verify(token, getJwtSecret()) as JWTPayload;
    } catch {
        return null;
    }
}
