'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
    DEMO_DOCUMENTS,
    DEMO_PLOTS,
    DEMO_PROFILE,
    DEMO_PROJECTS,
    DEMO_PROSPECTS,
    DEMO_RESERVATIONS,
    DEMO_STAGES,
    DEMO_UPDATES,
} from '@/lib/promoteur-demo';
import type {
    ConstructionStageItem,
    ConstructionUpdateItem,
    PromoteurDocumentItem,
    PromoteurPlotItem,
    PromoteurProfileInfo,
    PromoteurProjectItem,
    PromoteurProspectItem,
    PromoteurReservationItem,
    ProspectStatusCode,
} from '@/lib/promoteur-types';

interface PromoteurContextValue {
    profile: PromoteurProfileInfo;
    projects: PromoteurProjectItem[];
    plots: PromoteurPlotItem[];
    reservations: PromoteurReservationItem[];
    stages: ConstructionStageItem[];
    updates: ConstructionUpdateItem[];
    prospects: PromoteurProspectItem[];
    documents: PromoteurDocumentItem[];
    isDemoMode: boolean;
    loading: boolean;
    refresh: () => Promise<void>;
    createProject: (payload: any) => Promise<PromoteurProjectItem>;
    duplicateProject: (id: string) => Promise<void>;
    archiveProject: (id: string) => Promise<void>;
    updateProject: (id: string, patch: Partial<PromoteurProjectItem>) => Promise<void>;
    createPlot: (payload: any) => Promise<PromoteurPlotItem>;
    updatePlot: (id: string, patch: Partial<PromoteurPlotItem>) => Promise<void>;
    archivePlot: (id: string) => Promise<void>;
    decideReservation: (id: string, action: 'ACCEPT' | 'REFUSE' | 'COMPLETE' | 'CANCEL', note?: string) => Promise<void>;
    addConstructionUpdate: (payload: {
        projectId: string;
        stageId?: string;
        title: string;
        description: string;
        progressPercent: number;
        photos: string[];
        videoUrl?: string;
    }) => Promise<void>;
    createProspect: (payload: any) => Promise<void>;
    updateProspect: (id: string, patch: Partial<PromoteurProspectItem> & { newActivity?: { type: string; summary: string } }) => Promise<void>;
    updateProfile: (patch: Partial<PromoteurProfileInfo>) => void;
    addDocument: (doc: Omit<PromoteurDocumentItem, 'id' | 'createdAt'>) => void;
}

const PromoteurContext = createContext<PromoteurContextValue | undefined>(undefined);

function getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

export function PromoteurProvider({ children }: { children: React.ReactNode }) {
    const [profile, setProfile] = useState<PromoteurProfileInfo>(DEMO_PROFILE);
    const [projects, setProjects] = useState<PromoteurProjectItem[]>(DEMO_PROJECTS);
    const [plots, setPlots] = useState<PromoteurPlotItem[]>(DEMO_PLOTS);
    const [reservations, setReservations] = useState<PromoteurReservationItem[]>(DEMO_RESERVATIONS);
    const [stages, setStages] = useState<ConstructionStageItem[]>(DEMO_STAGES);
    const [updates, setUpdates] = useState<ConstructionUpdateItem[]>(DEMO_UPDATES);
    const [prospects, setProspects] = useState<PromoteurProspectItem[]>(DEMO_PROSPECTS);
    const [documents, setDocuments] = useState<PromoteurDocumentItem[]>(DEMO_DOCUMENTS);
    const [isDemoMode, setIsDemoMode] = useState(true);
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (!token) {
            setIsDemoMode(true);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch('/api/promoteur/overview', { headers: getAuthHeaders() });
            if (!res.ok) {
                setIsDemoMode(true);
                return;
            }
            const data = await res.json();
            if (data.success && data.hasDeveloperProfile && data.projects?.length) {
                setIsDemoMode(false);
                setProfile(data.profile);
                setProjects(
                    data.projects.map((p: any) => ({
                        ...p,
                        subType: p.subType || 'Résidence',
                        surfaceRange: p.surfaceRange || '',
                        unitTypesSummary: p.unitTypesSummary || '',
                        coverImage: p.coverImage || DEMO_PROJECTS[0].coverImage,
                        gallery: p.gallery || [],
                        amenities: p.amenities || [],
                        priceFrom: p.priceFrom || 0,
                    }))
                );
            } else {
                setIsDemoMode(true);
            }
        } catch {
            setIsDemoMode(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const recomputeProjectFromPlots = (projList: PromoteurProjectItem[], plotList: PromoteurPlotItem[], projectId: string) => {
        const projectPlots = plotList.filter((l) => l.projectId === projectId && !l.archivedAt);
        if (projectPlots.length === 0) return projList;
        return projList.map((proj) => {
            if (proj.id !== projectId) return proj;
            return {
                ...proj,
                totalPlots: projectPlots.length,
                availablePlots: projectPlots.filter((l) => l.status === 'AVAILABLE').length,
                reservedPlots: projectPlots.filter((l) => l.status === 'RESERVED').length,
                soldPlots: projectPlots.filter((l) => l.status === 'SOLD').length,
            };
        });
    };

    const createProject = async (payload: any): Promise<PromoteurProjectItem> => {
        if (!isDemoMode) {
            const res = await fetch('/api/promoteur/projects', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (data.success) {
                await refresh();
                return data.project;
            }
        }

        const newId = `proj-${Date.now()}`;
        const initialLots: any[] = payload.initialLots || [];
        const createdLots: PromoteurPlotItem[] = initialLots.map((lot, idx) => ({
            id: `lot-${Date.now()}-${idx}`,
            projectId: newId,
            projectName: payload.name,
            plotNumber: lot.plotNumber,
            building: lot.building || 'Bât. A',
            floor: lot.floor || 'Étage 1',
            unitType: lot.unitType || payload.subType || 'F3',
            surfaceArea: Number(lot.surfaceArea) || 90,
            price: Number(lot.price) || 40000000,
            bedrooms: 2,
            bathrooms: 2,
            livingRooms: 1,
            kitchens: 1,
            balconies: 1,
            parking: true,
            hasElevator: true,
            hasAC: true,
            status: 'AVAILABLE',
            images: payload.coverImage ? [payload.coverImage] : [],
            features: payload.amenities || [],
            documents: [],
            updatedAt: new Date().toISOString(),
        }));

        const total = createdLots.length > 0 ? createdLots.length : Number(payload.totalPlots) || 1;
        const canPublish = Boolean(payload.publishNow && profile.verified);

        const newProject: PromoteurProjectItem = {
            id: newId,
            name: payload.name,
            description: payload.description,
            category: payload.category || 'PROGRAM',
            subType: payload.subType || 'Résidence',
            location: `${payload.city}, ${payload.location}`,
            commune: payload.commune || payload.location,
            city: payload.city,
            region: payload.region || payload.city,
            totalPlots: total,
            availablePlots: total,
            reservedPlots: 0,
            soldPlots: 0,
            progressPercent: 0,
            priceFrom: Number(payload.priceFrom) || createdLots[0]?.price || 35000000,
            surfaceRange: payload.surfaceRange || 'de 70 à 140 m²',
            unitTypesSummary: payload.unitTypesSummary || payload.subType,
            amenities: payload.amenities || [],
            coverImage: payload.coverImage || DEMO_PROJECTS[0].coverImage,
            gallery: payload.gallery?.length ? payload.gallery : [payload.coverImage || DEMO_PROJECTS[0].coverImage],
            videoUrl: payload.videoUrl || null,
            status: canPublish ? 'ACTIVE' : 'PLANNING',
            verified: profile.verified,
            published: canPublish,
            plannedStartDate: payload.plannedStartDate || null,
            deliveryDate: payload.deliveryDate || null,
            updatedAt: new Date().toISOString(),
        };

        setProjects((prev) => [newProject, ...prev]);
        if (createdLots.length > 0) {
            setPlots((prev) => [...createdLots, ...prev]);
        }
        const defaultStages: ConstructionStageItem[] = ['Préparation', 'Fondations', 'Gros œuvre', 'Finitions', 'Livraison'].map(
            (name, idx) => ({
                id: `st-${newId}-${idx}`,
                projectId: newId,
                projectName: newProject.name,
                name,
                order: idx + 1,
                status: idx === 0 ? 'IN_PROGRESS' : 'PENDING',
                progressPercent: 0,
            })
        );
        setStages((prev) => [...prev, ...defaultStages]);
        return newProject;
    };

    const duplicateProject = async (id: string) => {
        const src = projects.find((p) => p.id === id);
        if (!src) return;
        const copy: PromoteurProjectItem = {
            ...src,
            id: `proj-copy-${Date.now()}`,
            name: `${src.name} (Copie)`,
            status: 'PLANNING',
            published: false,
            reservedPlots: 0,
            soldPlots: 0,
            availablePlots: src.totalPlots,
            updatedAt: new Date().toISOString(),
        };
        setProjects((prev) => [copy, ...prev]);
    };

    const archiveProject = async (id: string) => {
        setProjects((prev) => prev.filter((p) => p.id !== id));
        if (!isDemoMode) {
            await fetch(`/api/promoteur/projects/${id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ action: 'archive' }),
            });
        }
    };

    const updateProject = async (id: string, patch: Partial<PromoteurProjectItem>) => {
        setProjects((prev) =>
            prev.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p))
        );
        if (!isDemoMode) {
            await fetch(`/api/promoteur/projects/${id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify(patch),
            });
        }
    };

    const createPlot = async (payload: any): Promise<PromoteurPlotItem> => {
        const proj = projects.find((p) => p.id === payload.projectId);
        const newPlot: PromoteurPlotItem = {
            id: `lot-${Date.now()}`,
            projectId: payload.projectId,
            projectName: proj?.name || 'Projet',
            plotNumber: payload.plotNumber,
            building: payload.building || 'Bât. A',
            floor: payload.floor || 'Étage 1',
            unitType: payload.unitType || 'F3',
            surfaceArea: Number(payload.surfaceArea) || 95,
            price: Number(payload.price) || 45000000,
            bedrooms: Number(payload.bedrooms) || 2,
            bathrooms: Number(payload.bathrooms) || 2,
            livingRooms: 1,
            kitchens: 1,
            balconies: 1,
            parking: Boolean(payload.parking ?? true),
            hasElevator: Boolean(payload.hasElevator ?? true),
            hasAC: Boolean(payload.hasAC ?? true),
            status: 'AVAILABLE',
            images: payload.images?.length ? payload.images : [DEMO_PLOTS[0].images[0]],
            features: payload.features || ['2 chambres', '2 salles d’eau', '1 cuisine', '1 salon', 'Parking'],
            documents: [],
            updatedAt: new Date().toISOString(),
        };
        const nextPlots = [newPlot, ...plots];
        setPlots(nextPlots);
        setProjects((prev) => recomputeProjectFromPlots(prev, nextPlots, payload.projectId));

        if (!isDemoMode) {
            await fetch('/api/promoteur/plots', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload),
            });
        }
        return newPlot;
    };

    const updatePlot = async (id: string, patch: Partial<PromoteurPlotItem>) => {
        let targetProjectId = '';
        const nextPlots = plots.map((l) => {
            if (l.id === id) {
                targetProjectId = l.projectId;
                return { ...l, ...patch, updatedAt: new Date().toISOString() };
            }
            return l;
        });
        setPlots(nextPlots);
        if (targetProjectId) {
            setProjects((prev) => recomputeProjectFromPlots(prev, nextPlots, targetProjectId));
        }
        if (!isDemoMode) {
            await fetch(`/api/promoteur/plots/${id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify(patch),
            });
        }
    };

    const archivePlot = async (id: string) => {
        const target = plots.find((l) => l.id === id);
        const nextPlots = plots.filter((l) => l.id !== id);
        setPlots(nextPlots);
        if (target) {
            setProjects((prev) => recomputeProjectFromPlots(prev, nextPlots, target.projectId));
        }
        if (!isDemoMode) {
            await fetch(`/api/promoteur/plots/${id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ action: 'archive' }),
            });
        }
    };

    const decideReservation = async (
        id: string,
        action: 'ACCEPT' | 'REFUSE' | 'COMPLETE' | 'CANCEL',
        note?: string
    ) => {
        const target = reservations.find((r) => r.id === id);
        if (!target) return;

        const statusMap = {
            ACCEPT: 'ACCEPTED',
            REFUSE: 'REFUSED',
            COMPLETE: 'COMPLETED',
            CANCEL: 'CANCELLED',
        } as const;

        setReservations((prev) =>
            prev.map((r) =>
                r.id === id
                    ? {
                          ...r,
                          status: statusMap[action],
                          decisionNote: note ?? r.decisionNote,
                          decidedAt: new Date().toISOString(),
                      }
                    : r
            )
        );

        // Règle obligatoire : actualiser le statut du lot automatiquement
        if (target.plotId) {
            const nextPlotStatus =
                action === 'ACCEPT'
                    ? 'RESERVED'
                    : action === 'COMPLETE'
                    ? 'SOLD'
                    : 'AVAILABLE';
            await updatePlot(target.plotId, { status: nextPlotStatus });
        }

        if (!isDemoMode) {
            await fetch(`/api/promoteur/reservations/${id}/decision`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ action, decisionNote: note }),
            });
        }
    };

    const addConstructionUpdate = async (payload: {
        projectId: string;
        stageId?: string;
        title: string;
        description: string;
        progressPercent: number;
        photos: string[];
        videoUrl?: string;
    }) => {
        const proj = projects.find((p) => p.id === payload.projectId);
        const st = stages.find((s) => s.id === payload.stageId);
        const newUpd: ConstructionUpdateItem = {
            id: `upd-${Date.now()}`,
            projectId: payload.projectId,
            projectName: proj?.name || 'Projet',
            stageName: st?.name || 'Avancement',
            title: payload.title,
            description: payload.description,
            progressPercent: payload.progressPercent,
            photos: payload.photos,
            videoUrl: payload.videoUrl || null,
            authorName: profile.representativeName,
            createdAt: new Date().toISOString(),
        };
        setUpdates((prev) => [newUpd, ...prev]);
        setProjects((prev) =>
            prev.map((p) =>
                p.id === payload.projectId
                    ? {
                          ...p,
                          progressPercent: payload.progressPercent,
                          status: payload.progressPercent === 100 ? 'COMPLETED' : p.status,
                      }
                    : p
            )
        );
        if (payload.stageId) {
            setStages((prev) =>
                prev.map((s) =>
                    s.id === payload.stageId
                        ? {
                              ...s,
                              progressPercent: payload.progressPercent,
                              status:
                                  payload.progressPercent >= 100
                                      ? 'COMPLETED'
                                      : payload.progressPercent > 0
                                      ? 'IN_PROGRESS'
                                      : 'PENDING',
                          }
                        : s
                )
            );
        }

        if (!isDemoMode) {
            await fetch('/api/promoteur/construction', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload),
            });
        }
    };

    const createProspect = async (payload: any) => {
        const newProspect: PromoteurProspectItem = {
            id: `pros-${Date.now()}`,
            firstName: payload.firstName,
            lastName: payload.lastName,
            email: payload.email,
            phone: payload.phone,
            searchType: payload.searchType || 'SALE',
            projectId: payload.projectId || null,
            plotId: payload.plotId || null,
            targetLabel: payload.targetLabel || 'Projet NOUR IMMO',
            estimatedBudget: Number(payload.estimatedBudget) || 0,
            status: (payload.status as ProspectStatusCode) || 'NEW',
            assignedAgent: payload.assignedAgent || 'Khadija Mbaye',
            contactDate: new Date().toISOString().slice(0, 10),
            notes: payload.notes || '',
            activities: [
                {
                    id: `act-${Date.now()}`,
                    date: new Date().toISOString().slice(0, 10),
                    type: 'NOTE',
                    summary: 'Prospect ajouté dans le CRM NOUR IMMO.',
                    author: profile.representativeName,
                },
            ],
        };
        setProspects((prev) => [newProspect, ...prev]);
        if (!isDemoMode) {
            await fetch('/api/promoteur/prospects', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload),
            });
        }
    };

    const updateProspect = async (
        id: string,
        patch: Partial<PromoteurProspectItem> & { newActivity?: { type: string; summary: string } }
    ) => {
        setProspects((prev) =>
            prev.map((p) => {
                if (p.id !== id) return p;
                const activities = patch.newActivity
                    ? [
                          {
                              id: `act-${Date.now()}`,
                              date: new Date().toISOString().slice(0, 10),
                              type: (patch.newActivity.type as any) || 'NOTE',
                              summary: patch.newActivity.summary,
                              author: profile.representativeName,
                          },
                          ...p.activities,
                      ]
                    : p.activities;
                const { newActivity: _, ...rest } = patch;
                return { ...p, ...rest, activities };
            })
        );
        if (!isDemoMode) {
            await fetch(`/api/promoteur/prospects/${id}`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify(patch),
            });
        }
    };

    const updateProfile = (patch: Partial<PromoteurProfileInfo>) => {
        setProfile((prev) => ({ ...prev, ...patch }));
    };

    const addDocument = (doc: Omit<PromoteurDocumentItem, 'id' | 'createdAt'>) => {
        setDocuments((prev) => [
            { ...doc, id: `doc-${Date.now()}`, createdAt: new Date().toISOString() },
            ...prev,
        ]);
    };

    return (
        <PromoteurContext.Provider
            value={{
                profile,
                projects,
                plots,
                reservations,
                stages,
                updates,
                prospects,
                documents,
                isDemoMode,
                loading,
                refresh,
                createProject,
                duplicateProject,
                archiveProject,
                updateProject,
                createPlot,
                updatePlot,
                archivePlot,
                decideReservation,
                addConstructionUpdate,
                createProspect,
                updateProspect,
                updateProfile,
                addDocument,
            }}
        >
            {children}
        </PromoteurContext.Provider>
    );
}

export function usePromoteur() {
    const ctx = useContext(PromoteurContext);
    if (!ctx) {
        throw new Error('usePromoteur must be used inside PromoteurProvider');
    }
    return ctx;
}
