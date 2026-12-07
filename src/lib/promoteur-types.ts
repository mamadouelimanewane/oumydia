export type ProjectCategory = 'PROGRAM' | 'INDIVIDUAL';

export type ProjectStatusCode =
    | 'PLANNING'
    | 'APPROVED'
    | 'ACTIVE'
    | 'SUSPENDED'
    | 'COMPLETED'
    | 'CANCELLED';

export type PlotStatusCode = 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'WITHDRAWN' | 'CANCELLED';

export type ReservationStatusCode = 'PENDING' | 'ACCEPTED' | 'REFUSED' | 'CANCELLED' | 'COMPLETED';

export type ProspectStatusCode =
    | 'NEW'
    | 'INTERESTED'
    | 'FOLLOW_UP'
    | 'NEGOTIATION'
    | 'CONVERTED'
    | 'LOST';

export interface PromoteurProjectItem {
    id: string;
    name: string;
    description: string;
    category: ProjectCategory;
    subType: string;
    location: string;
    commune: string;
    city: string;
    region: string;
    totalPlots: number;
    availablePlots: number;
    reservedPlots: number;
    soldPlots: number;
    progressPercent: number;
    priceFrom: number;
    surfaceRange: string;
    unitTypesSummary: string;
    amenities: string[];
    coverImage: string;
    gallery: string[];
    videoUrl?: string | null;
    status: ProjectStatusCode;
    verified: boolean;
    published: boolean;
    plannedStartDate?: string | null;
    deliveryDate?: string | null;
    archivedAt?: string | null;
    updatedAt: string;
}

export interface PromoteurPlotItem {
    id: string;
    projectId: string;
    projectName: string;
    plotNumber: string;
    building: string;
    floor: string;
    unitType: string;
    surfaceArea: number;
    price: number;
    bedrooms: number;
    bathrooms: number;
    livingRooms: number;
    kitchens: number;
    balconies: number;
    parking: boolean;
    hasElevator: boolean;
    hasAC: boolean;
    status: PlotStatusCode;
    images: string[];
    features: string[];
    documents: string[];
    archivedAt?: string | null;
    updatedAt: string;
}

export interface PromoteurReservationItem {
    id: string;
    reference: string;
    projectId?: string | null;
    projectName: string;
    plotId?: string | null;
    unitLabel: string;
    location: string;
    operationType: 'SALE' | 'RENT';
    status: ReservationStatusCode;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    clientAddress?: string | null;
    clientCIN?: string | null;
    amount: number;
    documents: string[];
    notes?: string | null;
    decisionNote?: string | null;
    createdAt: string;
    decidedAt?: string | null;
}

export interface ConstructionStageItem {
    id: string;
    projectId: string;
    projectName: string;
    name: string;
    order: number;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    progressPercent: number;
    targetDate?: string | null;
    completedAt?: string | null;
    notes?: string | null;
}

export interface ConstructionUpdateItem {
    id: string;
    projectId: string;
    projectName: string;
    stageName?: string;
    title: string;
    description: string;
    progressPercent: number;
    photos: string[];
    videoUrl?: string | null;
    authorName: string;
    createdAt: string;
}

export interface ProspectActivityItem {
    id: string;
    date: string;
    type: 'CALL' | 'EMAIL' | 'VISIT' | 'NOTE' | 'STATUS';
    summary: string;
    author: string;
}

export interface PromoteurProspectItem {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    searchType: 'SALE' | 'RENT';
    projectId?: string | null;
    plotId?: string | null;
    targetLabel: string;
    estimatedBudget: number;
    status: ProspectStatusCode;
    assignedAgent: string;
    contactDate: string;
    notes: string;
    activities: ProspectActivityItem[];
}

export interface PromoteurDocumentItem {
    id: string;
    projectId: string;
    projectName: string;
    title: string;
    category: 'JURIDIQUE' | 'TECHNIQUE' | 'ENVIRONNEMENTAL' | 'FINANCIER';
    status: 'PENDING' | 'VALIDATED' | 'REJECTED' | 'EXPIRED';
    authority?: string | null;
    fileUrl: string;
    fileSize?: number | null;
    createdAt: string;
}

export interface PromoteurProfileInfo {
    id: string;
    legalName: string;
    tradeName?: string | null;
    representativeName: string;
    representativeTitle: string;
    rccm: string;
    ninea: string;
    city: string;
    email: string;
    phone: string;
    verified: boolean;
    checks: {
        rccm: boolean;
        ninea: boolean;
        representativeId: boolean;
        landTitle: boolean;
        buildingPermit: boolean;
        technicalPlans: boolean;
    };
}
