import { prisma } from '@/lib/prisma';

const publicAgent = {
    id: true,
    name: true,
    avatar: true,
    phone: true,
    properties: {
        where: { status: 'ACTIVE' as const },
        select: { id: true, city: true, neighborhood: true, transactionType: true, type: true },
    },
} as const;

export async function loadPublicAgents(id?: string) {
    try {
        const users = await prisma.user.findMany({
            where: { id, role: 'AGENT', properties: { some: { status: 'ACTIVE' } } },
            select: publicAgent,
            orderBy: { name: 'asc' },
        });
        return users.map(user => {
            const location = Array.from(new Set(user.properties.map(item => [item.neighborhood, item.city].filter(Boolean).join(', ')))).join(' · ');
            const specialties = Array.from(new Set(user.properties.flatMap(item => [
                item.transactionType === 'RENT' ? 'Location' : 'Vente',
                ...(item.type === 'LAND' ? ['Terrain'] : []),
            ])));
            return {id:user.id, name:user.name, image:user.avatar || '/property-placeholder.svg', phone:user.phone,
                location, specialties, propertyIds:user.properties.map(item=>item.id)};
        });
    } catch {
        return null;
    }
}

export type PublicAgent = NonNullable<Awaited<ReturnType<typeof loadPublicAgents>>>[number];
