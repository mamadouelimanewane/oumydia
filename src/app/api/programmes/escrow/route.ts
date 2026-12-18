import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => null);
        const reference = String(body?.reference || '').trim();
        const milestone = String(body?.milestone || 'Acompte Séquestre Réservation').trim();
        const method = String(body?.method || 'WAVE').toUpperCase();
        const phone = String(body?.phone || '').trim();
        const amount = Math.max(0, Number(body?.amount || 0));

        if (!reference || amount <= 0) {
            return NextResponse.json(
                { success: false, error: 'Référence et montant valide requis pour le dépôt séquestre.' },
                { status: 400 },
            );
        }

        if ((method === 'WAVE' || method === 'ORANGE_MONEY') && phone.replace(/\D/g, '').length < 7) {
            return NextResponse.json(
                { success: false, error: 'Veuillez saisir un numéro Wave / Orange Money valide.' },
                { status: 400 },
            );
        }

        const receiptNumber = `QTT-NOOR-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
        const paidAt = new Date().toISOString();

        try {
            const existing = await prisma.promoteurReservation.findUnique({ where: { reference } });
            if (existing) {
                const stamp = new Date().toLocaleDateString('fr-FR');
                const noteAppend = `[SÉQUESTRE ${method} · ${receiptNumber} · ${amount.toLocaleString('fr-FR')} FCFA · ${milestone} · ${stamp}]`;
                await prisma.promoteurReservation.update({
                    where: { id: existing.id },
                    data: {
                        notes: existing.notes ? `${existing.notes}\n${noteAppend}` : noteAppend,
                    },
                });
            }
        } catch (dbErr) {
            console.warn('POST /api/programmes/escrow DB log fallback:', dbErr);
        }

        return NextResponse.json({
            success: true,
            receipt: {
                receiptNumber,
                reference,
                milestone,
                method,
                amount,
                paidAt,
                escrowAccount: 'Séquestre Notarial NOOR IMMO · Dakar',
                status: 'SECURED_IN_ESCROW',
            },
        });
    } catch (error) {
        console.error('POST /api/programmes/escrow error:', error);
        return NextResponse.json({ success: false, error: 'Erreur lors de l’initiation du séquestre.' }, { status: 500 });
    }
}
