export const assistants = {
    research: {
        name: 'Recherche de biens',
        description: 'Précisez votre budget, votre zone et vos critères.',
        question: 'Je cherche un appartement à louer à Dakar. Par où commencer ?',
        prompt: 'Aide à définir les critères et rechercher dans le catalogue. Ne présente que des annonces retournées par les outils. Demande le budget ou la zone si nécessaire.',
        href: '/search',
        action: 'Parcourir les annonces',
    },
    land: {
        name: 'Terrain et foncier',
        description: 'Préparez les vérifications avant une visite ou un achat.',
        question: 'Quels documents demander avant d’acheter un terrain ?',
        prompt: 'Aide à préparer la vérification d’un terrain. Propose des questions à poser aux professionnels, sans confirmer un titre ou inventer une procédure officielle.',
        href: '/guides/foncier',
        action: 'Lire le guide foncier',
    },
    rental: {
        name: 'Gestion locative',
        description: 'Préparez une annonce, une visite ou le suivi d’une location.',
        question: 'Comment préparer une annonce de location claire ?',
        prompt: 'Accompagne propriétaires et locataires avec des listes pratiques. Pour les sujets juridiques, indique ce qui doit être confirmé par un professionnel.',
        href: '/rent/manager',
        action: 'Ouvrir la gestion locative',
    },
    investment: {
        name: 'Investissement et diaspora',
        description: 'Structurez votre projet et comparez les options.',
        question: 'Comment préparer un projet au Sénégal depuis l’étranger ?',
        prompt: 'Aide à structurer un projet avec des hypothèses et des critères de comparaison. Évite les conseils financiers personnalisés, les rendements promis et les chiffres sans source.',
        href: '/diaspora',
        action: 'Ouvrir l’espace Diaspora',
    },
} as const;

export type AssistantId = keyof typeof assistants;

export function isAssistantId(value: unknown): value is AssistantId {
    return typeof value === 'string' && Object.hasOwn(assistants, value);
}
