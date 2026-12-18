const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function ensureUser(data) {
    return prisma.user.upsert({
        where: { email: data.email },
        update: {},
        create: data,
    });
}

async function main() {
    console.log('Vérification et peuplement idempotent NOUR IMMO (PostgreSQL)...');

    const demoPassword = process.env.SEED_DEMO_PASSWORD;
    const adminPasswordPlain = process.env.SEED_ADMIN_PASSWORD;
    if (!demoPassword || !adminPasswordPlain) {
        throw new Error('SEED_DEMO_PASSWORD et SEED_ADMIN_PASSWORD sont requis pour lancer le seed.');
    }
    if (demoPassword.length < 8 || adminPasswordPlain.length < 12) {
        throw new Error('SEED_DEMO_PASSWORD doit faire au moins 8 caractères, SEED_ADMIN_PASSWORD au moins 12.');
    }

    const hashedPassword = await bcrypt.hash(demoPassword, 10);
    const adminPassword = await bcrypt.hash(adminPasswordPlain, 10);

    // 1. Utilisateurs (idempotent via upsert sur email)
    const agent1 = await ensureUser({
        email: 'moussa.diop@diwaan.sn',
        name: 'Moussa Diop',
        password: hashedPassword,
        role: 'AGENT',
        phone: '77 555 01 01',
        avatar: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=256&q=80',
    });

    const agent2 = await ensureUser({
        email: 'aissatou.fall@immo-dakar.sn',
        name: 'Aïssatou Fall',
        password: hashedPassword,
        role: 'AGENT',
        phone: '76 222 02 02',
        avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=256&q=80',
    });

    const owner1 = await ensureUser({
        email: 'ibrahima.sow@gmail.com',
        name: 'Ibrahima Sow',
        password: hashedPassword,
        role: 'OWNER',
        phone: '70 333 03 03',
    });

    const owner2 = await ensureUser({
        email: 'sokhna.dieng@gmail.com',
        name: 'Sokhna Dieng',
        password: hashedPassword,
        role: 'OWNER',
        phone: '77 444 04 04',
        avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=256&q=80',
    });

    const owner3 = await ensureUser({
        email: 'cheikh.ndiaye@outlook.com',
        name: 'Cheikh Ndiaye',
        password: hashedPassword,
        role: 'OWNER',
        phone: '78 555 05 05',
    });

    await ensureUser({
        email: 'fatou.konate@yahoo.fr',
        name: 'Fatou Konaté',
        password: hashedPassword,
        role: 'USER',
    });

    await ensureUser({
        email: 'admin@noorimmo.sn',
        name: 'Admin NOUR IMMO',
        password: adminPassword,
        role: 'ADMIN',
        phone: '+221 77 000 00 00',
    });

    const promoteurUser = await ensureUser({
        email: 'promoteur@noorimmo.sn',
        name: 'M. Diop (Sénégal Bâtir)',
        password: hashedPassword,
        role: 'DEVELOPER',
        phone: '+221 77 540 22 10',
    });

    const extraAdminEmail = process.env.EXTRA_ADMIN_EMAIL?.trim();
    const extraAdminPassword = process.env.EXTRA_ADMIN_PASSWORD;
    if (extraAdminEmail && extraAdminPassword && extraAdminPassword.length >= 6) {
        const extraAdminHash = await bcrypt.hash(extraAdminPassword, 10);
        await prisma.user.upsert({
            where: { email: extraAdminEmail },
            update: { password: extraAdminHash, role: 'ADMIN' },
            create: {
                email: extraAdminEmail,
                name: 'Admin NOUR IMMO',
                password: extraAdminHash,
                role: 'ADMIN',
                phone: '+221 77 000 00 00',
            },
        });
    }

    // 2. Catalogue public des propriétés (si vide uniquement)
    const existingPropCount = await prisma.property.count();
    if (existingPropCount === 0) {
        const propertiesData = [
            {
                title: 'Villa R+2 de Prestige aux Almadies',
                description: 'Exceptionnelle villa contemporaine située dans la zone la plus prisée des Almadies. 5 chambres avec salles de bain attenantes, piscine à débordement, groupe électrogène, finitions marbre. Titre Foncier individuel.',
                type: 'VILLA',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 425000000,
                surface: 650,
                bedrooms: 5,
                bathrooms: 6,
                floor: 0,
                yearBuilt: 2022,
                address: 'Route des Almadies, Derrière Philip Morris',
                city: 'Dakar',
                neighborhood: 'Almadies',
                postalCode: '12000',
                latitude: 14.7456,
                longitude: -17.5144,
                images: [
                    'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1613545325278-f24b0cae1224?auto=format&fit=crop&w=800&q=80',
                ],
                features: ['Piscine', 'Groupe Électrogène', 'Cuisine Équipée', 'Videophone', 'Garage Double'],
                featured: true,
                verified: true,
                ownerId: agent1.id,
                views: 1540,
            },
            {
                title: 'Appartement F4 Standing à Sacré-Cœur 3',
                description: 'Bel appartement spacieux au 2ème étage d’un immeuble calme et sécurisé. 3 chambres, grand salon, cuisine placardée, chauffe-eau. Proche de la VDN et des écoles.',
                type: 'APARTMENT',
                transactionType: 'RENT',
                status: 'ACTIVE',
                price: 225000,
                surface: 140,
                bedrooms: 3,
                bathrooms: 2,
                floor: 2,
                yearBuilt: 2018,
                address: 'Sacré-Cœur 3 Extension',
                city: 'Dakar',
                neighborhood: 'Sacré-Cœur',
                postalCode: '11500',
                latitude: 14.7167,
                longitude: -17.4667,
                images: [
                    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
                ],
                features: ['Gardiennage 24/7', 'Surpresseur', 'Balcon'],
                featured: true,
                verified: true,
                ownerId: agent2.id,
                views: 890,
            },
            {
                title: 'Terrains Viabilisés à Diamniadio (Pôle Urbain)',
                description: 'Terrains de 300m² viabilisés (eau, électricité) situés au cœur du Pôle Urbain de Diamniadio, à 5min de la gare TER.',
                type: 'LAND',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 9000000,
                surface: 300,
                bedrooms: 0,
                bathrooms: 0,
                address: 'Cité des Fonctionnaires',
                city: 'Diamniadio',
                neighborhood: 'Diamniadio Nord',
                postalCode: '20000',
                latitude: 14.725,
                longitude: -17.21,
                images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
                features: ['Titre Foncier', 'Viabilisé'],
                featured: false,
                verified: true,
                ownerId: owner1.id,
                views: 2100,
            },
            {
                title: 'Studio Meublé Ouest Foire',
                description: 'Joli studio américain meublé : lit double, frigo bar, TV, Wifi, climatisation. Quartier calme et accessible, proche de l’aéroport.',
                type: 'STUDIO',
                transactionType: 'RENT',
                status: 'ACTIVE',
                price: 100000,
                surface: 35,
                bedrooms: 1,
                bathrooms: 1,
                floor: 1,
                address: 'Ouest Foire, derrière la brioche dorée',
                city: 'Dakar',
                neighborhood: 'Ouest Foire',
                postalCode: '11000',
                latitude: 14.73,
                longitude: -17.48,
                images: ['https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80'],
                features: ['Meublé', 'Wifi', 'Climatisation'],
                featured: false,
                verified: false,
                ownerId: owner1.id,
                views: 1200,
            },
            {
                title: 'Maison R+1 à rénover Sicap Liberté 6',
                description: 'Maison d’angle R+1 sur 200m². Gros potentiel après rénovation. Proche du Terminus Liberté 5.',
                type: 'HOUSE',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 42500000,
                surface: 200,
                bedrooms: 4,
                bathrooms: 2,
                address: 'Liberté 6 Extension',
                city: 'Dakar',
                neighborhood: 'Sicap Liberté',
                postalCode: '11000',
                latitude: 14.72,
                longitude: -17.45,
                images: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'],
                features: ['Cour', 'Angle de rue', 'Proche Transport'],
                featured: false,
                verified: true,
                ownerId: agent2.id,
                views: 650,
            },
            {
                title: 'Appartement Vue Mer Plateau',
                description: 'Magnifique F5 au Plateau, étage élevé avec ascenseur. Vue imprenable sur Gorée. Sécurité 24h, parking sous-sol.',
                type: 'APARTMENT',
                transactionType: 'RENT',
                status: 'ACTIVE',
                price: 650000,
                surface: 220,
                bedrooms: 3,
                bathrooms: 3,
                floor: 8,
                address: 'Avenue Pasteur',
                city: 'Dakar',
                neighborhood: 'Dakar Plateau',
                postalCode: '10000',
                latitude: 14.665,
                longitude: -17.43,
                images: [
                    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1484154218962-a1c002085d2f?auto=format&fit=crop&w=800&q=80',
                ],
                features: ['Vue Mer', 'Ascenseur', 'Parking Sous-sol', 'Groupe'],
                featured: true,
                verified: true,
                ownerId: agent1.id,
                views: 2200,
            },
            {
                title: 'Villa de Vacances à Saly Niakhniakhal',
                description: 'Charmante villa pied dans l’eau à Saly. Piscine privative, jardin tropical. Vendue meublée.',
                type: 'VILLA',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 110000000,
                surface: 800,
                bedrooms: 4,
                bathrooms: 4,
                address: 'Route des Hôtels',
                city: 'Saly',
                neighborhood: 'Saly Niakhniakhal',
                postalCode: '23000',
                latitude: 14.44,
                longitude: -16.99,
                images: ['https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&w=800&q=80'],
                features: ['Pied dans l’eau', 'Piscine', 'Meublé'],
                featured: false,
                verified: true,
                ownerId: owner1.id,
                views: 1800,
            },
            {
                title: 'Appartement Neuf VDN Mermoz',
                description: 'Programme neuf sur la VDN. Appartement F4 de standing avec domotique. Livraison fin 2026.',
                type: 'APARTMENT',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 82500000,
                surface: 180,
                bedrooms: 3,
                bathrooms: 3,
                floor: 5,
                yearBuilt: 2024,
                address: 'VDN Mermoz',
                city: 'Dakar',
                neighborhood: 'Mermoz',
                postalCode: '11000',
                latitude: 14.71,
                longitude: -17.47,
                images: ['/images/hero-dakar.png'],
                features: ['Domotique', 'Ascenseur', 'Salle de Sport'],
                featured: true,
                verified: true,
                ownerId: agent1.id,
                views: 3100,
            },
            {
                title: 'Penthouse de Luxe Point E',
                description: 'Penthouse unique au dernier étage. Vue panoramique sur Dakar. Jacuzzi, terrasse de 100m².',
                type: 'APARTMENT',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 225000000,
                surface: 350,
                bedrooms: 3,
                bathrooms: 3,
                floor: 10,
                address: 'Rue de Kaolack',
                city: 'Dakar',
                neighborhood: 'Point E',
                postalCode: '11000',
                latitude: 14.695,
                longitude: -17.46,
                images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80'],
                features: ['Penthouse', 'Jacuzzi', 'Terrasse'],
                featured: true,
                verified: true,
                ownerId: agent1.id,
                views: 2900,
            },
            {
                title: 'Terrain Bambilor - Lac Rose',
                description: 'Parcelle de 500m² titrée à Bambilor, à proximité du Lac Rose.',
                type: 'LAND',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 3750000,
                surface: 500,
                bedrooms: 0,
                bathrooms: 0,
                address: 'Bambilor Centre',
                city: 'Rufisque',
                neighborhood: 'Lac Rose',
                postalCode: '20000',
                latitude: 14.78,
                longitude: -17.25,
                images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
                features: ['Titre Foncier', 'Avenir'],
                featured: false,
                verified: true,
                ownerId: owner3.id,
                views: 560,
            },
            {
                title: 'Villa avec Piscine aux Mamelles',
                description: 'Superbe villa moderne 4 chambres, jardin arboré et piscine, proche du Phare.',
                type: 'VILLA',
                transactionType: 'RENT',
                status: 'ACTIVE',
                price: 750000,
                surface: 300,
                bedrooms: 4,
                bathrooms: 4,
                address: 'Cité Cheminots, Mamelles',
                city: 'Dakar',
                neighborhood: 'Mamelles',
                postalCode: '12000',
                latitude: 14.735,
                longitude: -17.5,
                images: ['/images/guide-achat-villa.jpg'],
                features: ['Piscine', 'Jardin', 'Calme'],
                featured: true,
                verified: true,
                ownerId: owner2.id,
                views: 1100,
            },
            {
                title: 'Bureaux Open Space Plateau',
                description: 'Surface de bureau 200m² aménageable en plein centre ville. Fibre optique, sécurité, groupe électrogène.',
                type: 'COMMERCIAL',
                transactionType: 'RENT',
                status: 'ACTIVE',
                price: 500000,
                surface: 200,
                bedrooms: 0,
                bathrooms: 2,
                floor: 4,
                address: 'Avenue Pompidou',
                city: 'Dakar',
                neighborhood: 'Dakar Plateau',
                postalCode: '10000',
                latitude: 14.67,
                longitude: -17.435,
                images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'],
                features: ['Bureaux', 'Centre Ville', 'Fibre'],
                featured: false,
                verified: true,
                ownerId: agent2.id,
                views: 800,
            },
        ];

        for (const prop of propertiesData) {
            await prisma.property.create({ data: prop });
        }
        console.log(`${propertiesData.length} propriétés publiques créées.`);
    }

    // 2b. Terrains spécialisés (Résidentiel, Commercial, Agricole) - idempotent
    const existingLandCount = await prisma.property.count({ where: { type: 'LAND' } });
    if (existingLandCount < 4) {
        const extraLands = [
            {
                title: 'Terrain résidentiel de 500 m² aux Almadies',
                description: 'Terrain résidentiel viabilisé de 500 m² aux Almadies avec Titre Foncier individuel, prêt à bâtir.',
                type: 'LAND',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 85000000,
                surface: 500,
                bedrooms: 0,
                bathrooms: 0,
                address: 'Zone résidentielle des Almadies',
                city: 'Dakar',
                neighborhood: 'Almadies',
                postalCode: '12000',
                latitude: 14.7465,
                longitude: -17.5132,
                images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
                features: ['Titre Foncier', 'Viabilisé', 'Résidentiel'],
                featured: true,
                verified: true,
                ownerId: agent1.id,
                views: 980,
            },
            {
                title: 'Terrain de 1 000 m² à Diamniadio',
                description: 'Terrain résidentiel et lotissement de 1 000 m² à Diamniadio, proche gare TER. TF en cours, zone viabilisée.',
                type: 'LAND',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 32000000,
                surface: 1000,
                bedrooms: 0,
                bathrooms: 0,
                address: 'Pôle Urbain de Diamniadio',
                city: 'Diamniadio',
                neighborhood: 'Diamniadio',
                postalCode: '20000',
                latitude: 14.725,
                longitude: -17.21,
                images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
                features: ['TF en cours', 'Viabilisé', 'Résidentiel'],
                featured: true,
                verified: true,
                ownerId: owner1.id,
                views: 760,
            },
            {
                title: 'Terrain commercial de 1 200 m² Route de Rufisque',
                description: 'Parcelle commerciale stratégique en bordure d’axe principal pour entrepôt, showroom ou bureaux.',
                type: 'LAND',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 65000000,
                surface: 1200,
                bedrooms: 0,
                bathrooms: 0,
                address: 'Route de Rufisque, Km 18',
                city: 'Dakar',
                neighborhood: 'Rufisque',
                postalCode: '11000',
                latitude: 14.738,
                longitude: -17.345,
                images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
                features: ['Titre Foncier', 'Viabilisé', 'Commercial'],
                featured: false,
                verified: true,
                ownerId: agent2.id,
                views: 540,
            },
            {
                title: 'Terrain agricole de 2 500 m² Zone des Niayes',
                description: 'Terrain agricole fertile de 2 500 m² dans la zone des Niayes à Thiès Nord avec accès eau et forage.',
                type: 'LAND',
                transactionType: 'SALE',
                status: 'ACTIVE',
                price: 18000000,
                surface: 2500,
                bedrooms: 0,
                bathrooms: 0,
                address: 'Thiès Nord, Zone des Niayes',
                city: 'Thiès',
                neighborhood: 'Niayes',
                postalCode: '21000',
                latitude: 14.8234,
                longitude: -16.9123,
                images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80'],
                features: ['Délibération', 'Viabilisé', 'Agricole'],
                featured: false,
                verified: true,
                ownerId: owner1.id,
                views: 410,
            },
        ];

        for (const land of extraLands) {
            const exists = await prisma.property.findFirst({ where: { title: land.title } });
            if (!exists) {
                await prisma.property.create({ data: land });
            }
        }
        console.log('Terrains spécialisés vérifiés/ajoutés.');
    }

    // 3. Espace Promoteur NOUR IMMO (si aucun promoteur présent)
    const existingDevCount = await prisma.developer.count();
    if (existingDevCount === 0) {
        const dev = await prisma.developer.create({
            data: {
                legalName: 'Sénégal Bâtir SARL',
                tradeName: 'Sénégal Bâtir',
                rccm: 'SN-DKR-2021-B-14892',
                ninea: '008492104-2G3',
                address: 'Route des Almadies, Dakar',
                city: 'Dakar',
                phone: '+221 77 540 22 10',
                email: 'contact@senegalbatir.sn',
                representativeName: 'M. Diop',
                representativeTitle: 'Directeur Général',
                representativePhone: '+221 77 540 22 10',
                representativeEmail: 'promoteur@noorimmo.sn',
                status: 'ACTIVE',
                verified: true,
                verifiedAt: new Date(),
            },
        });

        await prisma.user.update({
            where: { id: promoteurUser.id },
            data: { developerId: dev.id },
        });

        const alizes = await prisma.developerProject.create({
            data: {
                developerId: dev.id,
                name: 'Résidence Les Alizés',
                description: 'Résidence moderne de 40 appartements (F2, F3, F4), avec piscine, salle de sport, parking et sécurité 24h/24.',
                category: 'PROGRAM',
                subType: 'Résidence',
                location: 'Dakar, Almadies',
                commune: 'Ngor - Almadies',
                city: 'Dakar',
                region: 'Dakar',
                totalPlots: 8,
                availablePlots: 5,
                reservedPlots: 2,
                soldPlots: 1,
                progressPercent: 65,
                priceFrom: 35000000,
                surfaceRange: 'de 65 à 150 m²',
                unitTypesSummary: 'F2 – F3 – F4',
                amenities: ['Piscine', 'Salle de sport', 'Parking', 'Sécurité 24h/24', 'Ascenseur', 'Espace vert'],
                coverImage: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop&q=80',
                gallery: [
                    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop&q=80',
                ],
                status: 'ACTIVE',
                verified: true,
                published: true,
                deliveryDate: new Date('2026-12-15'),
            },
        });

        const noura = await prisma.developerProject.create({
            data: {
                developerId: dev.id,
                name: 'Villas Noura',
                description: 'Ensemble exclusif de 3 villas contemporaines avec piscine privative à Ngor.',
                category: 'INDIVIDUAL',
                subType: 'Villa',
                location: 'Dakar, Ngor',
                commune: 'Ngor',
                city: 'Dakar',
                region: 'Dakar',
                totalPlots: 1,
                availablePlots: 1,
                reservedPlots: 0,
                soldPlots: 0,
                progressPercent: 85,
                priceFrom: 145000000,
                surfaceRange: '295 m²',
                unitTypesSummary: 'Villa R+1',
                amenities: ['Piscine', 'Parking', 'Sécurité 24h/24', 'Espace vert'],
                coverImage: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&h=800&fit=crop&q=80',
                gallery: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&h=800&fit=crop&q=80'],
                status: 'ACTIVE',
                verified: true,
                published: true,
                deliveryDate: new Date('2026-09-30'),
            },
        });

        await prisma.developerProject.create({
            data: {
                developerId: dev.id,
                name: 'Lotissement Diamant',
                description: '100 parcelles viabilisées avec titre foncier individuel et voirie bitumée.',
                category: 'PROGRAM',
                subType: 'Lotissement',
                location: 'Dakar, Tivaouane Peulh',
                commune: 'Tivaouane Peulh',
                city: 'Dakar',
                region: 'Dakar',
                totalPlots: 100,
                availablePlots: 82,
                reservedPlots: 10,
                soldPlots: 8,
                progressPercent: 15,
                priceFrom: 9500000,
                surfaceRange: 'de 150 à 300 m²',
                unitTypesSummary: 'Parcelles viabilisées',
                amenities: ['Parking', 'Espace vert', 'Sécurité 24h/24'],
                coverImage: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=800&fit=crop&q=80',
                gallery: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&h=800&fit=crop&q=80'],
                status: 'PLANNING',
                verified: true,
                published: false,
                plannedStartDate: new Date('2026-10-01'),
            },
        });

        const lotA101 = await prisma.developerPlot.create({
            data: {
                projectId: alizes.id,
                developerId: dev.id,
                plotNumber: 'A101',
                building: 'Bât. A',
                floor: 'Étage 1',
                unitType: 'F3',
                surfaceArea: 98,
                price: 45000000,
                bedrooms: 2,
                bathrooms: 2,
                livingRooms: 1,
                kitchens: 1,
                balconies: 1,
                parking: true,
                hasElevator: true,
                hasAC: true,
                status: 'AVAILABLE',
                images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&fit=crop'],
                features: ['2 chambres', '2 salles d’eau', 'Parking', 'Ascenseur'],
                documents: ['Plan_A101.pdf'],
            },
        });

        await prisma.developerPlot.createMany({
            data: [
                {
                    projectId: alizes.id,
                    developerId: dev.id,
                    plotNumber: 'A102',
                    building: 'Bât. A',
                    floor: 'Étage 1',
                    unitType: 'F3',
                    surfaceArea: 98,
                    price: 45000000,
                    status: 'RESERVED',
                    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&fit=crop'],
                    features: ['2 chambres', 'Parking'],
                    documents: ['Plan_A102.pdf'],
                },
                {
                    projectId: alizes.id,
                    developerId: dev.id,
                    plotNumber: 'A103',
                    building: 'Bât. A',
                    floor: 'Étage 1',
                    unitType: 'F4',
                    surfaceArea: 128,
                    price: 60000000,
                    bedrooms: 3,
                    bathrooms: 2,
                    status: 'SOLD',
                    images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&fit=crop'],
                    features: ['3 chambres', 'Parking', 'Ascenseur', 'Climatisation'],
                    documents: ['Acte_Vente_A103.pdf'],
                },
                {
                    projectId: alizes.id,
                    developerId: dev.id,
                    plotNumber: 'A104',
                    building: 'Bât. A',
                    floor: 'Étage 2',
                    unitType: 'F2',
                    surfaceArea: 72,
                    price: 35000000,
                    bedrooms: 1,
                    bathrooms: 1,
                    status: 'AVAILABLE',
                    images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&fit=crop'],
                    features: ['1 chambre', 'Balcon'],
                    documents: ['Plan_A104.pdf'],
                },
                {
                    projectId: noura.id,
                    developerId: dev.id,
                    plotNumber: 'Villa 2',
                    building: 'Îlot Ngor',
                    floor: 'R+1',
                    unitType: 'Villa',
                    surfaceArea: 295,
                    price: 145000000,
                    bedrooms: 4,
                    bathrooms: 4,
                    status: 'AVAILABLE',
                    images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900&fit=crop'],
                    features: ['Piscine privée', 'Jardin'],
                    documents: ['Titre_Foncier_Villa2.pdf'],
                },
            ],
        });

        await prisma.constructionStage.createMany({
            data: [
                { projectId: alizes.id, developerId: dev.id, name: 'Préparation', order: 1, status: 'COMPLETED', progressPercent: 100 },
                { projectId: alizes.id, developerId: dev.id, name: 'Fondations', order: 2, status: 'COMPLETED', progressPercent: 100 },
                { projectId: alizes.id, developerId: dev.id, name: 'Gros œuvre', order: 3, status: 'IN_PROGRESS', progressPercent: 65 },
                { projectId: alizes.id, developerId: dev.id, name: 'Finitions', order: 4, status: 'PENDING', progressPercent: 0 },
                { projectId: alizes.id, developerId: dev.id, name: 'Livraison', order: 5, status: 'PENDING', progressPercent: 0 },
            ],
        });

        await prisma.constructionUpdate.create({
            data: {
                projectId: alizes.id,
                developerId: dev.id,
                title: 'Avancement du gros œuvre : 65 %',
                description: 'Pose des menuiseries entamée aux niveaux R+1 et R+2 du Bâtiment A.',
                progressPercent: 65,
                photos: ['https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&fit=crop'],
                authorName: 'Ing. Moussa Ndiaye',
            },
        });

        await prisma.promoteurReservation.createMany({
            data: [
                {
                    reference: 'RES-2026-0142',
                    developerId: dev.id,
                    projectId: alizes.id,
                    plotId: lotA101.id,
                    operationType: 'SALE',
                    status: 'PENDING',
                    clientName: 'Awa Ndiaye',
                    clientEmail: 'awa.ndiaye@exemple.sn',
                    clientPhone: '+221 77 312 45 90',
                    amount: 45000000,
                    documents: ['CNI_Awa_Ndiaye.pdf', 'Justificatif_Apport.pdf'],
                    notes: 'Souhaite un échéancier sur 18 mois.',
                },
                {
                    reference: 'RES-2026-0141',
                    developerId: dev.id,
                    projectId: noura.id,
                    operationType: 'SALE',
                    status: 'PENDING',
                    clientName: 'Cheikh Fall',
                    clientEmail: 'cheikh.fall@diaspora.fr',
                    clientPhone: '+33 6 42 88 19 04',
                    amount: 145000000,
                    documents: ['Passeport_Cheikh_Fall.pdf'],
                    notes: 'Client diaspora prêt à signer sous 10 jours.',
                },
            ],
        });

        await prisma.prospect.createMany({
            data: [
                {
                    developerId: dev.id,
                    projectId: alizes.id,
                    plotId: lotA101.id,
                    firstName: 'Ousmane',
                    lastName: 'Diallo',
                    email: 'ousmane.diallo@banque.sn',
                    phone: '+221 77 401 23 89',
                    searchType: 'SALE',
                    targetLabel: 'Résidence Les Alizés — Lot A101 (F3)',
                    estimatedBudget: 48000000,
                    status: 'NEGOTIATION',
                    assignedAgent: 'Khadija Mbaye',
                    notes: 'Demande de simulation paiement échelonné.',
                },
                {
                    developerId: dev.id,
                    projectId: noura.id,
                    firstName: 'Aminata',
                    lastName: 'Gueye',
                    email: 'aminata.gueye@diaspora.com',
                    phone: '+1 514 882 3490',
                    searchType: 'SALE',
                    targetLabel: 'Villas Noura',
                    estimatedBudget: 150000000,
                    status: 'INTERESTED',
                    assignedAgent: 'Mamadou Seck',
                    notes: 'Brochure envoyée par e-mail.',
                },
            ],
        });

        await prisma.projectComplianceDocument.createMany({
            data: [
                {
                    projectId: alizes.id,
                    title: 'Permis de construire.pdf',
                    category: 'JURIDIQUE',
                    status: 'VALIDATED',
                    authority: 'Ministère de l’Urbanisme',
                    fileUrl: 'https://res.cloudinary.com/df4ukakpy/raw/upload/permis.pdf',
                    fileSize: 2.4,
                    uploadedBy: promoteurUser.id,
                },
                {
                    projectId: alizes.id,
                    title: 'Titre foncier.pdf',
                    category: 'JURIDIQUE',
                    status: 'VALIDATED',
                    authority: 'Direction des Domaines',
                    fileUrl: 'https://res.cloudinary.com/df4ukakpy/raw/upload/titre.pdf',
                    fileSize: 1.8,
                    uploadedBy: promoteurUser.id,
                },
            ],
        });

        console.log('Espace Promoteur NOUR IMMO peuplé avec succès.');
    }

    // Réparation idempotente des anciennes URLs Unsplash dépréciées en base
    const brokenReplacements = [
        ['https://images.unsplash.com/photo-1502005229766-93976a171f2d?auto=format&fit=crop&w=800&q=80', '/images/hero-dakar.png'],
        ['https://images.unsplash.com/photo-1600596542815-e325098d8521?auto=format&fit=crop&w=800&q=80', '/images/guide-achat-villa.jpg'],
    ];
    for (const [brokenUrl, fixedUrl] of brokenReplacements) {
        const outdated = await prisma.property.findMany({ where: { images: { has: brokenUrl } }, select: { id: true, images: true } });
        for (const row of outdated) {
            await prisma.property.update({
                where: { id: row.id },
                data: { images: row.images.map((u) => (u === brokenUrl ? fixedUrl : u)) },
            });
        }
    }

    const summary = {
        users: await prisma.user.count(),
        properties: await prisma.property.count(),
        developers: await prisma.developer.count(),
        projects: await prisma.developerProject.count(),
        plots: await prisma.developerPlot.count(),
        reservations: await prisma.promoteurReservation.count(),
        prospects: await prisma.prospect.count(),
    };
    console.log('SEED_SUMMARY:', JSON.stringify(summary));
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
