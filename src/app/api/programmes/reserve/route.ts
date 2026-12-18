import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => null);
        if (!body) {
            return NextResponse.json({ success: false, error: 'Corps de requête invalide.' }, { status: 400 });
        }

        const clientName = String(body.clientName || '').trim();
        const clientEmail = String(body.clientEmail || '').trim();
        const clientPhone = String(body.clientPhone || '').trim();
        const projectId = body.projectId ? String(body.projectId) : undefined;
        const plotId = body.plotId ? String(body.plotId) : undefined;
        const propertyId = body.propertyId ? String(body.propertyId) : undefined;
        const operationType = body.operationType === 'RENT' ? 'RENT' : 'SALE';
        const amount = Math.max(0, Number(body.amount || 0));
        const paymentMethod = String(body.paymentMethod || 'WAVE').toUpperCase();
        const coInvestorsCount = Math.min(5, Math.max(1, Number(body.coInvestorsCount || 1)));
        const notes = String(body.notes || '').trim();

        if (!clientName || !clientEmail || !clientPhone) {
            return NextResponse.json(
                { success: false, error: 'Nom complet, e-mail et téléphone sont obligatoires.' },
                { status: 400 },
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
            return NextResponse.json({ success: false, error: 'Adresse e-mail invalide.' }, { status: 400 });
        }

        const reference = `RES-WEB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const depositAmount = Math.round(amount * 0.1);
        const holdUntil = new Date(Date.now() + 48 * 3600 * 1000).toISOString();

        try {
            let developerId: string | null = null;
            let resolvedProjectId: string | null = null;
            let resolvedPlotId: string | null = null;

            if (projectId) {
                const proj = await prisma.developerProject.findUnique({ where: { id: projectId }, select: { id: true, developerId: true } });
                if (proj) {
                    developerId = proj.developerId;
                    resolvedProjectId = proj.id;
                }
            }
            if (!developerId) {
                const firstDev = await prisma.developer.findFirst({ select: { id: true } });
                developerId = firstDev?.id || null;
            }
            if (plotId) {
                const plot = await prisma.developerPlot.findUnique({ where: { id: plotId }, select: { id: true, status: true } });
                if (plot) {
                    if (plot.status !== 'AVAILABLE') {
                        return NextResponse.json(
                            { success: false, error: 'Ce lot n’est plus disponible à la réservation.' },
                            { status: 409 },
                        );
                    }
                    resolvedPlotId = plot.id;
                }
            }

            if (developerId) {
                const created = await prisma.promoteurReservation.create({
                    data: {
                        reference,
                        developerId,
                        projectId: resolvedProjectId,
                        plotId: resolvedPlotId,
                        operationType,
                        status: 'PENDING',
                        clientName,
                        clientEmail,
                        clientPhone,
                        amount,
                        notes: [
                            `Option 48h en ligne (${paymentMethod})`,
                            coInvestorsCount > 1 ? `Co-investissement famille/diaspora (${coInvestorsCount} parts)` : null,
                            propertyId ? `Bien réf. ${propertyId}` : null,
                            notes || null,
                        ]
                            .filter(Boolean)
                            .join(' · '),
                    },
                });

                return NextResponse.json({
                    success: true,
                    source: 'database',
                    reservation: {
                        id: created.id,
                        reference: created.reference,
                        status: created.status,
                        amount: created.amount,
                        depositAmount,
                        paymentMethod,
                        holdUntil,
                        escrowSchedule: [
                            { stage: 'Réservation & Séquestre notarial', percent: 10, amount: Math.round(amount * 0.1), status: 'DUE_NOW' },
                            { stage: 'Signature Acte / Fondations', percent: 25, amount: Math.round(amount * 0.25), status: 'LOCKED' },
                            { stage: 'Achèvement Gros Œuvre', percent: 35, amount: Math.round(amount * 0.35), status: 'LOCKED' },
                            { stage: 'Finitions & Remise des clés', percent: 30, amount: Math.round(amount * 0.3), status: 'LOCKED' },
                        ],
                    },
                });
            }
        } catch (dbErr) {
            console.warn('POST /api/programmes/reserve DB fallback:', dbErr);
        }

        return NextResponse.json({
            success: true,
            source: 'demo',
            reservation: {
                id: `demo-${Date.now()}`,
                reference,
                status: 'PENDING',
                amount,
                depositAmount,
                paymentMethod,
                holdUntil,
                escrowSchedule: [
                    { stage: 'Réservation & Séquestre notarial', percent: 10, amount: Math.round(amount * 0.1), status: 'DUE_NOW' },
                    { stage: 'Signature Acte / Fondations', percent: 25, amount: Math.round(amount * 0.25), status: 'LOCKED' },
                    { stage: 'Achèvement Gros Œuvre', percent: 35, amount: Math.round(amount * 0.35), status: 'LOCKED' },
                    { stage: 'Finitions & Remise des clés', percent: 30, amount: Math.round(amount * 0.3), status: 'LOCKED' },
                ],
            },
        });
    } catch (error) {
        console.error('POST /api/programmes/reserve error:', error);
        return NextResponse.json({ success: false, error: 'Erreur lors de la réservation en ligne.' }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    const ref = (new URL(request.url).searchParams.get('ref') || '').trim();
    if (!ref) {
        return NextResponse.json({ success: false, error: 'Référence de dossier requise.' }, { status: 400 });
    }

    try {
        const res = await prisma.promoteurReservation.findUnique({
            where: { reference: ref },
            include: {
                project: {
                    include: {
                        constructionStages: { orderBy: { order: 'asc' } },
                        constructionUpdates: { orderBy: { createdAt: 'desc' }, take: 5 },
                    },
                },
                plot: { select: { plotNumber: true, building: true, floor: true, surfaceArea: true, price: true } },
            },
        });

        if (!res) {
            return NextResponse.json({ success: false, error: 'Aucun dossier trouvé pour cette référence.' }, { status: 404 });
        }

        const amount = res.amount || 0;
        return NextResponse.json({
            success: true,
            source: 'database',
            dossier: {
                reference: res.reference,
                status: res.status,
                operationType: res.operationType,
                amount,
                clientInitials: res.clientName
                    .split(/\s+/)
                    .map((p) => p[0] || '')
                    .join('')
                    .toUpperCase(),
                projectName: res.project?.name || 'Acquisition NOOR IMMO',
                projectLocation: res.project?.location || 'Sénégal',
                progressPercent: res.project?.progressPercent ?? 0,
                plot: res.plot,
                stages: res.project?.constructionStages || [],
                updates: res.project?.constructionUpdates || [],
                decisionNote: res.decisionNote,
                createdAt: res.createdAt,
                escrowSchedule: [
                    { stage: 'Acompte de réservation (Séquestre)', percent: 10, amount: Math.round(amount * 0.1), status: res.status === 'ACCEPTED' ? 'RELEASED' : 'DUE_NOW' },
                    { stage: 'Fondations & Dalle basse', percent: 25, amount: Math.round(amount * 0.25), status: (res.project?.progressPercent ?? 0) >= 25 ? 'ELIGIBLE' : 'LOCKED' },
                    { stage: 'Élévation & Gros Œuvre', percent: 35, amount: Math.round(amount * 0.35), status: (res.project?.progressPercent ?? 0) >= 65 ? 'ELIGIBLE' : 'LOCKED' },
                    { stage: 'Finitions & Remise des clés', percent: 30, amount: Math.round(amount * 0.3), status: (res.project?.progressPercent ?? 0) >= 100 ? 'ELIGIBLE' : 'LOCKED' },
                ],
            },
        });
    } catch (error) {
        console.warn('GET /api/programmes/reserve error:', error);
        return NextResponse.json({ success: false, error: 'Dossier indisponible hors ligne.' }, { status: 503 });
    }
}
