export interface ZoneBenchmark {
    zone: string;
    city: string;
    landPricePerSqm: number;
    builtPricePerSqm: number;
    minSqm: number;
    maxSqm: number;
    appreciation5yPercent: number;
    infrastructure: string[];
    highlight: string;
}

export const SENEGAL_ZONE_BENCHMARKS: ZoneBenchmark[] = [
    {
        zone: 'Almadies',
        city: 'Dakar',
        landPricePerSqm: 720000,
        builtPricePerSqm: 1450000,
        minSqm: 580000,
        maxSqm: 2200000,
        appreciation5yPercent: 28,
        infrastructure: ['Corniche Ouest', 'Ambassades', 'Cliniques privées'],
        highlight: 'Forte demande locative expatriée & rendement haut standing.',
    },
    {
        zone: 'Ngor',
        city: 'Dakar',
        landPricePerSqm: 540000,
        builtPricePerSqm: 1180000,
        minSqm: 420000,
        maxSqm: 1600000,
        appreciation5yPercent: 31,
        infrastructure: ['Corniche Nord', 'Accès plage & île de Ngor', 'VDN 3'],
        highlight: 'Très forte valorisation résidentielle et meublée.',
    },
    {
        zone: 'Mermoz',
        city: 'Dakar',
        landPricePerSqm: 590000,
        builtPricePerSqm: 1050000,
        minSqm: 480000,
        maxSqm: 1450000,
        appreciation5yPercent: 24,
        infrastructure: ['VDN', 'BRT Dakar', 'Universités & commerces'],
        highlight: 'Liquidité maximale sur les appartements F3/F4.',
    },
    {
        zone: 'Point E',
        city: 'Dakar',
        landPricePerSqm: 620000,
        builtPricePerSqm: 1120000,
        minSqm: 500000,
        maxSqm: 1550000,
        appreciation5yPercent: 22,
        infrastructure: ['BRT', 'UCAD', 'Centres d’affaires'],
        highlight: 'Zone mixte bureaux et résidentiel très recherchée.',
    },
    {
        zone: 'Plateau',
        city: 'Dakar',
        landPricePerSqm: 850000,
        builtPricePerSqm: 1380000,
        minSqm: 650000,
        maxSqm: 2000000,
        appreciation5yPercent: 20,
        infrastructure: ['Gare TER Dakar', 'Port Autonome', 'Ministères & Banques'],
        highlight: 'Cœur administratif et tertiaire du Sénégal.',
    },
    {
        zone: 'Mamelles',
        city: 'Dakar',
        landPricePerSqm: 480000,
        builtPricePerSqm: 980000,
        minSqm: 380000,
        maxSqm: 1350000,
        appreciation5yPercent: 29,
        infrastructure: ['Monument Renaissance', 'Route des Almadies', 'Corniche Ouest'],
        highlight: 'Fort potentiel sur villas familiales et résidences vue mer.',
    },
    {
        zone: 'Diamniadio',
        city: 'Dakar',
        landPricePerSqm: 42000,
        builtPricePerSqm: 460000,
        minSqm: 28000,
        maxSqm: 590000,
        appreciation5yPercent: 52,
        infrastructure: ['Gare TER Diamniadio', 'Autoroute à péage', 'Pôle Urbain & AIBD 15 min'],
        highlight: 'Zone n°1 de plus-value foncière à 5 ans autour du TER.',
    },
    {
        zone: 'Tivaouane Peulh',
        city: 'Dakar',
        landPricePerSqm: 35000,
        builtPricePerSqm: 380000,
        minSqm: 22000,
        maxSqm: 450000,
        appreciation5yPercent: 44,
        infrastructure: ['VDN Prolongée', 'Lac Rose', 'Nouvelle route Niayes'],
        highlight: 'Lotissements viabilisés accessibles pour la diaspora.',
    },
    {
        zone: 'Lac Rose',
        city: 'Rufisque',
        landPricePerSqm: 32000,
        builtPricePerSqm: 360000,
        minSqm: 18000,
        maxSqm: 440000,
        appreciation5yPercent: 48,
        infrastructure: ['Autoroute côtière', 'Route de Bambilor', 'Zone écotouristique'],
        highlight: 'Forte dynamique sur résidences secondaires et terrains titrés.',
    },
    {
        zone: 'Saly',
        city: 'Mbour',
        landPricePerSqm: 82000,
        builtPricePerSqm: 620000,
        minSqm: 50000,
        maxSqm: 980000,
        appreciation5yPercent: 34,
        infrastructure: ['Autoroute Mbour', 'AIBD 25 min', 'Port de Ndayane'],
        highlight: 'Capitale touristique avec forte rentabilité Airbnb / saisonnière.',
    },
    {
        zone: 'Somone',
        city: 'Mbour',
        landPricePerSqm: 76000,
        builtPricePerSqm: 590000,
        minSqm: 45000,
        maxSqm: 880000,
        appreciation5yPercent: 38,
        infrastructure: ['Lagune de Somone', 'AIBD', 'Échangeur Saly'],
        highlight: 'Forte demande de villas contemporaines et parcelles résidentielles.',
    },
    {
        zone: 'Mbour',
        city: 'Thiès',
        landPricePerSqm: 58000,
        builtPricePerSqm: 470000,
        minSqm: 30000,
        maxSqm: 750000,
        appreciation5yPercent: 36,
        infrastructure: ['Autoroute Ila Touba / Mbour', 'Port de Ndayane', 'AIBD'],
        highlight: 'Pôle économique Petite Côte en croissance continue.',
    },
];

const DEFAULT_BENCHMARK: ZoneBenchmark = {
    zone: 'Dakar Métropole',
    city: 'Dakar',
    landPricePerSqm: 120000,
    builtPricePerSqm: 680000,
    minSqm: 45000,
    maxSqm: 1200000,
    appreciation5yPercent: 30,
    infrastructure: ['TER / BRT', 'Autoroute à péage', 'SENELEC & SEN’EAU'],
    highlight: 'Référence moyenne du marché urbain sénégalais.',
};

export function findZoneBenchmark(locationText?: string | null): ZoneBenchmark {
    const normalized = (locationText || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    for (const item of SENEGAL_ZONE_BENCHMARKS) {
        const z = item.zone.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const c = item.city.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        if (normalized.includes(z)) return item;
        if (z === c && normalized.includes(c)) return item;
    }
    for (const item of SENEGAL_ZONE_BENCHMARKS) {
        const c = item.city.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        if (normalized.includes(c)) return item;
    }
    return DEFAULT_BENCHMARK;
}

export interface AcquisitionCostBreakdown {
    netPrice: number;
    registrationTax: number; // Droits d'enregistrement DGID (5% standard, 1% régime VEFA promotionnel)
    conservationFee: number; // Conservation foncière (1%)
    notaryFeesHT: number; // Émoluments notariés dégressifs
    notaryVAT: number; // TVA 18% sur émoluments
    stampAndMisc: number; // Timbres, état de droits réels, formalités
    totalClosingFees: number;
    totalAllInPrice: number;
    closingPercent: number;
}

export function calculateSenegalNotaryFees(netPrice: number, vefaRegime = false): AcquisitionCostBreakdown {
    const price = Math.max(0, Math.round(netPrice));
    const registrationRate = vefaRegime ? 0.015 : 0.05;
    const registrationTax = Math.round(price * registrationRate);
    const conservationFee = Math.round(price * 0.01);

    // Barème dégressif indicatif du notariat au Sénégal
    let notaryFeesHT = 0;
    const t1 = Math.min(price, 20_000_000);
    const t2 = Math.max(0, Math.min(price - 20_000_000, 30_000_000));
    const t3 = Math.max(0, Math.min(price - 50_000_000, 100_000_000));
    const t4 = Math.max(0, price - 150_000_000);
    notaryFeesHT = Math.round(t1 * 0.045 + t2 * 0.03 + t3 * 0.015 + t4 * 0.0075);

    const notaryVAT = Math.round(notaryFeesHT * 0.18);
    const stampAndMisc = price > 0 ? 150_000 : 0;
    const totalClosingFees = registrationTax + conservationFee + notaryFeesHT + notaryVAT + stampAndMisc;
    const totalAllInPrice = price + totalClosingFees;
    const closingPercent = price > 0 ? Number(((totalClosingFees / price) * 100).toFixed(1)) : 0;

    return {
        netPrice: price,
        registrationTax,
        conservationFee,
        notaryFeesHT,
        notaryVAT,
        stampAndMisc,
        totalClosingFees,
        totalAllInPrice,
        closingPercent,
    };
}

export const SENEGAL_BANK_RATES = [
    { bank: 'BHS Sénégal', rate: 6.25, maxYears: 20, minDownPercent: 10, badge: 'Spécial Diaspora & Primo-accédant' },
    { bank: 'BNDE', rate: 6.75, maxYears: 20, minDownPercent: 15, badge: 'Partenaire Promoteurs' },
    { bank: 'CBAO Attijariwafa', rate: 7.1, maxYears: 20, minDownPercent: 15, badge: 'Crédit Habitat Rapide' },
    { bank: 'Société Générale SN', rate: 7.35, maxYears: 18, minDownPercent: 20, badge: 'Pack Sérénité Expat' },
    { bank: 'Orabank Sénégal', rate: 7.5, maxYears: 15, minDownPercent: 20, badge: 'Financement Mixte' },
];

export function calculateMonthlyMortgage(principal: number, annualRatePercent: number, years: number): number {
    if (principal <= 0 || years <= 0) return 0;
    const monthlyRate = annualRatePercent / 100 / 12;
    const months = years * 12;
    if (monthlyRate === 0) return Math.round(principal / months);
    const factor = Math.pow(1 + monthlyRate, months);
    return Math.round((principal * (monthlyRate * factor)) / (factor - 1));
}

export interface TrustPillar {
    label: string;
    score: number;
    max: number;
    status: 'VERIFIED' | 'PENDING' | 'WARNING';
    detail: string;
}

export interface FoncierePassport {
    passportCode: string;
    totalScore: number;
    grade: 'OR — Certifié' | 'ARGENT — En cours' | 'BRONZE — À vérifier';
    tenureLabel: string;
    pillars: TrustPillar[];
    checkedAt: string;
}

export function buildFoncierePassport(input: {
    id: string;
    verified?: boolean;
    features?: string[];
    title?: string;
    city?: string;
    hasPermis?: boolean;
    hasNotary?: boolean;
}): FoncierePassport {
    const feats = (input.features || []).map((f) => f.toLowerCase());
    const hasTF = feats.some((f) => f.includes('titre foncier') || f === 'tf');
    const hasBailOrEnCours = feats.some((f) => f.includes('bail') || f.includes('tf en cours') || f.includes('délibération'));
    const isViabilise = feats.some((f) => f.includes('viabilis') || f.includes('senelec') || f.includes('eau') || f.includes('bitum'));

    const tenureLabel = hasTF
        ? 'Titre Foncier Individuel (TF)'
        : hasBailOrEnCours
            ? 'Bail / Délibération en régularisation'
            : 'Vérification cadastrale standard';

    const titleScore = hasTF ? 35 : hasBailOrEnCours ? 24 : input.verified ? 26 : 14;
    const rightsScore = input.verified ? 25 : 14;
    const urbanScore = isViabilise || input.hasPermis ? 22 : 14;
    const kycScore = input.verified || input.hasNotary ? 16 : 10;
    const totalScore = Math.min(99, titleScore + rightsScore + urbanScore + kycScore);

    const codeSuffix = (input.id || 'NOOR').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-6).padStart(6, '0');
    const passportCode = `PASS-SN-2026-${codeSuffix}`;

    return {
        passportCode,
        totalScore,
        grade: totalScore >= 85 ? 'OR — Certifié' : totalScore >= 65 ? 'ARGENT — En cours' : 'BRONZE — À vérifier',
        tenureLabel,
        pillars: [
            {
                label: 'Nature du titre & NICAD',
                score: titleScore,
                max: 35,
                status: hasTF ? 'VERIFIED' : hasBailOrEnCours ? 'PENDING' : 'WARNING',
                detail: tenureLabel,
            },
            {
                label: 'État des droits réels (DGID)',
                score: rightsScore,
                max: 25,
                status: input.verified ? 'VERIFIED' : 'PENDING',
                detail: input.verified ? 'Aucune hypothèque ou opposition détectée' : 'Vérification notariale recommandée avant acompte',
            },
            {
                label: 'Urbanisme & Viabilisation',
                score: urbanScore,
                max: 25,
                status: isViabilise || input.hasPermis ? 'VERIFIED' : 'PENDING',
                detail: isViabilise || input.hasPermis ? 'Accès VRD / Permis ou réseau identifié' : 'Contrôle raccordements SENELEC / SEN’EAU sur place',
            },
            {
                label: 'Identité Vendeur / Promoteur KYC',
                score: kycScore,
                max: 15,
                status: input.verified ? 'VERIFIED' : 'PENDING',
                detail: input.verified ? 'Identité & justificatifs validés par NOOR IMMO' : 'Contrôle pièces vendeur à finaliser chez notaire',
            },
        ],
        checkedAt: '2026-12-18',
    };
}

/**
 * Deterministic crisp 15x15 QR-inspired verification matrix SVG cells
 * so Passport certificates render with zero external network dependency.
 */
export function generateQrMatrix(seed: string): boolean[][] {
    const size = 15;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0: number, c0: number) => {
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
                const border = r === 0 || r === 4 || c === 0 || c === 4;
                const center = r === 2 && c === 2;
                grid[r0 + r][c0 + c] = border || center;
            }
        }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 5);
    drawFinder(size - 5, 0);

    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
        hash ^= seed.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const inTopLeft = r < 6 && c < 6;
            const inTopRight = r < 6 && c >= size - 6;
            const inBottomLeft = r >= size - 6 && c < 6;
            if (inTopLeft || inTopRight || inBottomLeft) continue;
            hash ^= (r * 31 + c * 17) & 0xff;
            hash = Math.imul(hash, 16777619);
            grid[r][c] = (hash >>> 24) % 2 === 0;
        }
    }
    return grid;
}

export interface ListingDealAnalysis {
    pricePerSqm: number;
    marketAvgPerSqm: number;
    diffPercent: number;
    verdict: 'BONNE_AFFAIRE' | 'PRIX_MARCHE' | 'PREMIUM' | 'ALERTE_SOUS_COTE';
    verdictLabel: string;
    benchmark: ZoneBenchmark;
}

export function analyzeListingPrice(params: {
    price: number;
    surface?: number | null;
    isLand?: boolean;
    locationText?: string | null;
}): ListingDealAnalysis {
    const benchmark = findZoneBenchmark(params.locationText);
    const refPerSqm = params.isLand ? benchmark.landPricePerSqm : benchmark.builtPricePerSqm;
    const area = params.surface && params.surface > 0 ? params.surface : params.isLand ? 300 : 120;
    const pricePerSqm = Math.round(params.price / area);
    const diffPercent = Math.round(((pricePerSqm - refPerSqm) / refPerSqm) * 100);

    let verdict: ListingDealAnalysis['verdict'] = 'PRIX_MARCHE';
    let verdictLabel = 'Dans la moyenne du quartier';

    if (diffPercent <= -42) {
        verdict = 'ALERTE_SOUS_COTE';
        verdictLabel = 'Prix très bas — vérification titre foncier indispensable';
    } else if (diffPercent <= -8) {
        verdict = 'BONNE_AFFAIRE';
        verdictLabel = `Bonne affaire (${Math.abs(diffPercent)}% sous la moyenne)`;
    } else if (diffPercent >= 18) {
        verdict = 'PREMIUM';
        verdictLabel = `Positionnement Haut Standing (+${diffPercent}%)`;
    }

    return {
        pricePerSqm,
        marketAvgPerSqm: refPerSqm,
        diffPercent,
        verdict,
        verdictLabel,
        benchmark,
    };
}
