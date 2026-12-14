import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-guard';

export const dynamic = 'force-dynamic';
const cost = z.number().int().min(0).max(2147483647);
const createSchema = z.object({projectId:z.string().min(1),title:z.string().trim().min(3).max(160),notes:z.string().trim().max(1000).optional(),estimatedCost:cost});
const editSchema = z.object({id:z.string().min(1),status:z.enum(['OPEN','IN_PROGRESS','COMPLETED']),actualCost:cost.nullable()});

function errorResponse(error: string, status: number) {
    return NextResponse.json({ error }, { status });
}

async function scope(request: NextRequest) {
    const auth = requireAuth(request, ['DEVELOPER','OWNER','ADMIN','AGENT']);
    if (auth.response) return {error:auth.response};
    if (!process.env.POSTGRES_URL) return {error:errorResponse('Base de données indisponible.',503)};
    const user=await prisma.user.findUnique({where:{id:auth.payload.userId},select:{developerId:true}});
    if (!user?.developerId) return {error:errorResponse('Aucun espace promoteur associé à ce compte.',403)};
    return {developerId:user.developerId};
}

export async function GET(request: NextRequest) {
    try {
        const result=await scope(request);
        if (result.error) return result.error;
        const [projects, repairs]=await Promise.all([
            prisma.developerProject.findMany({where:{developerId:result.developerId,archivedAt:null},select:{id:true,name:true},orderBy:{name:'asc'}}),
            prisma.projectRepairRequest.findMany({where:{project:{developerId:result.developerId,archivedAt:null}},include:{project:{select:{name:true}}},orderBy:{createdAt:'desc'}}),
        ]);
        return NextResponse.json({projects, repairs});
    } catch {
        return errorResponse('Le suivi des réparations est temporairement indisponible.',503);
    }
}

export async function POST(request: NextRequest) {
    try {
        const result=await scope(request);
        if (result.error) return result.error;
        const input=createSchema.safeParse(await request.json().catch(()=>null));
        if (!input.success) return errorResponse('Renseignez le projet, le titre et le coût estimé.',400);
        const project=await prisma.developerProject.findFirst({where:{id:input.data.projectId,developerId:result.developerId,archivedAt:null},select:{id:true}});
        if (!project) return errorResponse('Projet introuvable.',404);
        const repair=await prisma.projectRepairRequest.create({data:input.data,include:{project:{select:{name:true}}}});
        return NextResponse.json({repair},{status:201});
    } catch {
        return errorResponse('La demande n’a pas pu être enregistrée.',503);
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const result=await scope(request);
        if (result.error) return result.error;
        const input=editSchema.safeParse(await request.json().catch(()=>null));
        if (!input.success) return errorResponse('État ou coût final invalide.',400);
        const {id,...data}=input.data;
        const updated=await prisma.projectRepairRequest.updateMany({
            where:{id,project:{developerId:result.developerId,archivedAt:null}}, data,
        });
        if (!updated.count) return errorResponse('Demande introuvable.',404);
        return NextResponse.json({success:true});
    } catch {
        return errorResponse('La demande n’a pas pu être mise à jour.',503);
    }
}
