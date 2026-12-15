export interface GuideItem {
    id: string;
    category: number;
    title: string;
    description: string;
    image: string;
    readTime: string;
    minutes: number;
    legalRef: string;
    featured?: boolean;
    steps?: string[];
    documents?: string[];
    tips?: string[];
}

export const categories = [
    'Achat',
    'Location',
    'Investissement',
    'Procédures et démarches',
    'Droit immobilier',
    'Foncier et terrain',
    'Construction et BTP',
    'Conseils pratiques',
];

export const guides: GuideItem[] = [
    {
        id: 'acheteur',
        category: 0,
        title: 'Comment acheter un bien immobilier au Sénégal ?',
        description: 'Étapes clés, vérifications notariales, coûts globaux et conseils pratiques pour sécuriser votre acquisition.',
        image: '/images/guide-achat-villa.jpg',
        readTime: '15 min',
        minutes: 15,
        legalRef: 'Code Civil & Notariat',
        featured: true,
    },
    {
        id: 'foncier',
        category: 5,
        title: 'Comprendre les titres fonciers et vérifier un terrain',
        description: 'Différences entre Titre Foncier, bail et délibération, bornage, cadastre et vérifications avant achat.',
        image: '/images/terrain-noor.png',
        readTime: '10 min',
        minutes: 10,
        legalRef: 'DGID & Conservation Foncière',
        featured: true,
        steps: [
            'Comparez précisément la parcelle visitée avec le plan NICAD et les bornes géomètre sur place.',
            'Demandez l’état des droits réels auprès de la Conservation Foncière par l’intermédiaire de votre notaire.',
            'Vérifiez le statut foncier exact (Titre Foncier individuel, bail emphytéotique ou délibération en cours de régularisation).',
            'Contrôlez l’accès routier, le raccordement SENELEC / SEN’EAU et les servitudes ou zones inondables.',
            'Exigez une attestation écrite de mainlevée si le terrain faisait l’objet d’une hypothèque ou d’un lotissement en cours.',
        ],
        documents: [
            'Copie du Titre Foncier (TF) ou acte de bail / délibération',
            'Extrait de plan cadastral visé (NICAD)',
            'Certificat d’urbanisme ou attestation de viabilisation',
            'État de droits réels daté de moins de 3 mois',
        ],
        tips: [
            'Ne versez jamais d’acompte en espèces sans reçu officiel ni protocole signé devant notaire ou promoteur vérifié.',
        ],
    },
    {
        id: 'location',
        category: 1,
        title: 'Préparer sa location au Sénégal (bail & garanties)',
        description: 'Comparez les offres, encadrez la caution, les charges et rédigez un bail d’habitation conforme.',
        image: '/images/advertise/property_manager_building.png',
        readTime: '8 min',
        minutes: 8,
        legalRef: 'Code des Obligations (COCC)',
        featured: true,
        steps: [
            'Fixez un budget mensuel incluant le loyer, les charges communes, la TOM et le dépôt de garantie légal.',
            'Visitez le logement et demandez au bailleur ou à l’agence agréée de justifier son mandat de gestion.',
            'Lisez le projet de bail d’habitation : durée, révision du loyer, modalités de préavis et réparations locatives.',
            'Réalisez un état des lieux contradictoire détaillé avec photos datées avant toute remise des clés.',
            'Conservez le bail enregistré aux impôts, toutes les quittances de loyer et les reçus de paiement.',
        ],
        documents: [
            'Pièce d’identité ou passeport valide',
            'Contrat de bail signé et enregistré',
            'État des lieux d’entrée contradictoire',
            'Quittance du dépôt de garantie et premier loyer',
        ],
        tips: [
            'Vérifiez le fonctionnement des compteurs individuels SENELEC (Woyofal) et SEN’EAU avant la remise des clés.',
        ],
    },
    {
        id: 'financement',
        category: 2,
        title: 'Financer un investissement immobilier au Sénégal',
        description: 'Comparez l’apport personnel, les crédits bancaires UEMOA, les mensualités et la rentabilité locative.',
        image: '/images/advertise/lender_walking.png',
        readTime: '12 min',
        minutes: 12,
        legalRef: 'BCEAO & Banques UEMOA',
        featured: true,
    },
    {
        id: 'demarches',
        category: 3,
        title: 'Préparer son dossier et suivre les démarches officielles',
        description: 'Organisez vos pièces, vérifications DGID, enregistrement et mutation de propriété étape par étape.',
        image: '/images/help/real_estate_professional.png',
        readTime: '9 min',
        minutes: 9,
        legalRef: 'Procédures DGID & Notaire',
        featured: true,
        steps: [
            'Rassemblez les pièces d’identité certifiées des parties, le justificatif de domicile et l’origine des fonds.',
            'Transmettez le numéro de titre ou la référence de lot à votre notaire pour ouverture du dossier.',
            'Vérifiez la concordance exacte des noms, superficies en m² et prix avant signature du compromis.',
            'Prévoyez les droits d’enregistrement, la taxe de publicité foncière et les émoluments notariés.',
            'Récupérez la copie exécutoire de l’acte authentique et suivez l’inscription définitive au livre foncier.',
        ],
        documents: [
            'CNI ou passeport en cours de validité',
            'Compromis de vente ou contrat de réservation promoteur',
            'Quittances fiscales et attestation de non-imposition',
            'Justificatif de virement bancaire traçable',
        ],
        tips: [
            'Anticipez environ 10 % à 15 % de frais d’actes, d’enregistrement et d’honoraires en sus du prix net vendeur.',
        ],
    },
    {
        id: 'juridique',
        category: 4,
        title: 'Droit immobilier, OHADA et rôle du notaire',
        description: 'Comprenez la sécurité juridique OHADA, la publicité foncière et les garanties de l’acte authentique.',
        image: '/images/help/support_team.png',
        readTime: '10 min',
        minutes: 10,
        legalRef: 'Acte Uniforme OHADA',
        featured: true,
    },
    {
        id: 'construction',
        category: 6,
        title: 'Préparer et suivre un chantier de construction',
        description: 'Structurez votre projet du devis BTP et du permis de construire jusqu’à la réception des travaux.',
        image: '/images/construction-noor.png',
        readTime: '14 min',
        minutes: 14,
        legalRef: 'Code de l’Urbanisme',
        featured: true,
    },
    {
        id: 'vendeur',
        category: 7,
        title: 'Bien préparer et valoriser la vente de son bien',
        description: 'Estimez le prix juste, rassemblez le dossier technique et optimisez les visites pour vendre plus vite.',
        image: '/images/help/house_for_sale.png',
        readTime: '9 min',
        minutes: 9,
        legalRef: 'Bonnes pratiques NOOR IMMO',
        featured: true,
    },
    {
        id: 'diaspora-investir',
        category: 2,
        title: 'Investir depuis la diaspora en toute sécurité',
        description: 'Procuration notariale, achat sur plan (VEFA), transfert de fonds bancaire et gestion locative à distance.',
        image: '/images/corniche-dakar.jpg',
        readTime: '11 min',
        minutes: 11,
        legalRef: 'Réglementation UEMOA & VEFA',
        steps: [
            'Sélectionnez uniquement des biens ou programmes dont le promoteur et le titre foncier sont audités.',
            'Établissez une procuration authentique auprès du consulat du Sénégal ou de votre notaire local.',
            'Effectuez vos paiements exclusivement par virement bancaire sur le compte séquestre du notaire ou compte dédié.',
            'Exigez un suivi photo/vidéo mensuel par étape de construction pour tout achat en VEFA.',
            'Confiez la mise en location et la gestion à un administrateur de biens titulaire d’un mandat écrit.',
        ],
        documents: [
            'Procuration notariale ou consulaire apostillée',
            'Contrat VEFA ou acte de vente authentique',
            'RIB séquestre notarial certifié',
            'Rapports d’avancement et appels de fonds datés',
        ],
        tips: [
            'Privilégiez les échéanciers de paiement indexés sur l’avancement réel des travaux (fondations, gros œuvre, finitions).',
        ],
    },
    {
        id: 'bail-commercial-ohada',
        category: 4,
        title: 'Bail à usage professionnel et commercial (OHADA)',
        description: 'Durée, pas-de-porte, droit au renouvellement et obligations des parties dans l’espace OHADA.',
        image: '/images/advertise/brand_laptop.png',
        readTime: '8 min',
        minutes: 8,
        legalRef: 'AUDCG OHADA',
        steps: [
            'Vérifiez que l’affectation urbanistique du local autorise bien l’activité commerciale ou de bureau prévue.',
            'Précisez clairement la durée du bail commercial et la formule d’indexation des loyers.',
            'Encadrez les conditions d’obtention du droit au renouvellement après deux ans d’exploitation régulière.',
            'Détaillez les gros travaux à la charge du bailleur (art. 106 AUDCG) et l’entretien courant du preneur.',
        ],
        documents: [
            'Registre de commerce (RCCM) et NINEA du preneur',
            'Titre de propriété ou mandat du bailleur',
            'État des lieux et inventaire des équipements',
        ],
        tips: [
            'En cas de cession de bail commercial, respectez la notification écrite obligatoire au bailleur dans le délai légal.',
        ],
    },
    {
        id: 'permis-construire-senegal',
        category: 3,
        title: 'Obtenir son permis de construire au Sénégal',
        description: 'Constitution du dossier d’architecture, dépôt communal, délais d’instruction et affichage obligatoire.',
        image: '/images/advertise/builder_construction.png',
        readTime: '10 min',
        minutes: 10,
        legalRef: 'Code de l’Urbanisme du Sénégal',
        steps: [
            'Sollicitez un certificat d’urbanisme pour connaître la hauteur maximale et le coefficient d’occupation du sol.',
            'Faites établir les plans architecturaux, de structure et VRD par un architecte inscrit à l’Ordre (ODAS).',
            'Déposez le dossier complet via la plateforme TéléDAC / guichet d’urbanisme de votre commune.',
            'Attendez l’arrêté de permis de construire avant tout démarrage de terrassement ou de fondations.',
            'Affichez le panneau réglementaire mentionnant le numéro de permis sur le terrain pendant toute la durée du chantier.',
        ],
        documents: [
            'Titre de propriété (TF ou bail) et plan de situation',
            'Jeu de plans signés par un architecte agréé',
            'Étude de sol géotechnique et note de calcul béton pour R+2 et plus',
        ],
        tips: [
            'Pour les constructions R+2 et plus, une étude géotechnique (type G2) évite tout refus technique ou désordre structurel.',
        ],
    },
    {
        id: 'inspection-avant-achat',
        category: 7,
        title: 'Checklist de visite : inspecter un logement avant de signer',
        description: 'Les 12 points essentiels à contrôler sur place : humidité, électricité, plomberie, copropriété et voisinage.',
        image: '/images/help/owner_illustration.png',
        readTime: '6 min',
        minutes: 6,
        legalRef: 'Conseils pratiques NOOR IMMO',
        steps: [
            'Visitez le bien à deux moments différents de la journée pour tester la luminosité, le bruit et la circulation.',
            'Inspectez les plafonds, angles de murs et pièces d’eau pour détecter d’éventuelles infiltrations ou fissures.',
            'Testez la pression de l’eau, la ventilation, le tableau électrique et les menuiseries extérieures.',
            'Consultez les derniers procès-verbaux et appels de charges si le bien dépend d’une copropriété.',
        ],
        documents: [
            'Tableau comparatif des derniers appels de charges',
            'Plans de recollement et factures de gros travaux récents',
            'Règlement de copropriété',
        ],
        tips: [
            'Demandez toujours le montant exact des charges mensuelles (gardiennage, groupe électrogène, ascenseur, piscine).',
        ],
    },
];

export const normalizeSearch = (value: string) =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
