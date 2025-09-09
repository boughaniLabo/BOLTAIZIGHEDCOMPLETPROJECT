// Configuration des produits (future configuration admin)
export const SUBSCRIPTION_CONFIG = {
  pricePerMonthHT: 4000, // DA HT
  tokensPerMonth: 1000000, // 1 million de jetons par mois
  discounts: {
    6: 0.07, // 7% pour 6 mois
    12: 0.20 // 20% pour 12 mois
  }
};

export const TOKENS_CONFIG = {
  pricePerMillionHT: 1000, // DA HT pour 1 million de jetons
  discounts: {
    10: 0.10, // 10% pour 10 millions
    20: 0.20 // 20% pour 20 millions
  }
};

export const VAT_RATE = 0.20; // 20% TVA

export const languages = {
  fr: { name: 'Français', dir: 'ltr' },
  en: { name: 'English', dir: 'ltr' },
  ar: { name: 'العربية', dir: 'rtl' }
} as const;

// Données utilisateur mock étendues
export const MOCK_USER_INFO = {
  id: 'admin-dev-001',
  name: 'Administrateur Misan',
  email: 'zighed@zighed.com',
  avatar: 'https://images.unsplash.com/photo-1585972949711-9f29eab9b8b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx8MTc1NTk4MDkwMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  subscriptionStart: '2024-01-01',
  subscriptionEnd: '2025-12-31',
  subscriptionType: 'admin' as const,
  tokens: 1000000,
  role: 'admin' as const
};

// Données fictives de facturation
export const MOCK_INVOICES = [
  {
    id: 'INV-2024-001',
    date: '2024-03-15',
    amount: 29.99,
    status: 'paid',
    type: 'subscription',
    description: 'Abonnement mensuel Premium',
    paymentMethod: 'Carte bancaire'
  },
  {
    id: 'INV-2024-002',
    date: '2024-03-20',
    amount: 9.99,
    status: 'paid',
    type: 'tokens',
    description: 'Pack de 1000 jetons',
    paymentMethod: 'PayPal'
  },
  {
    id: 'INV-2024-003',
    date: '2024-04-15',
    amount: 29.99,
    status: 'pending',
    type: 'subscription',
    description: 'Abonnement mensuel Premium',
    paymentMethod: 'Virement bancaire'
  }
] as const;

// Adresses par défaut
export const MOCK_ADDRESSES = {
  personal: {
    street: '123 Rue de la Liberté',
    city: 'Alger',
    postalCode: '16000',
    country: 'Algérie'
  },
  billing: {
    street: '123 Rue de la Liberté',
    city: 'Alger',
    postalCode: '16000',
    country: 'Algérie'
  }
} as const;