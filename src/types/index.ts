export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  llmUsed?: string[];
  source?: {
    type: 'file' | 'url' | 'file_url' | 'voice';
    name: string;
    path?: string;
  };
}

export interface DocumentState {
  content: string;
  filename: string;
  fullPath: string;
  language: 'fr' | 'en' | 'ar';
  isModified: boolean;
  originalFilename?: string;
  originalFullPath?: string;
}

export type AIAgentType = 'conversation' | 'writing' | 'correction' | 'analysis' | 'creative' | 'technical';

export interface AIAgent {
  id: AIAgentType;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export type LLMType = 'gpt4' | 'gpt35' | 'claude35sonnet' | 'claude3haiku' | 'gemini' | 'llama2' | 'mistral' | 'palm2';

export interface LLMModel {
  id: LLMType;
  name: string;
  provider: string;
  description: string;
  color: string;
  isPremium?: boolean;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  avatar: string;
  subscriptionStart: string;
  subscriptionEnd: string;
  subscriptionType: 'free' | 'premium' | 'admin';
  tokens: number;
  role?: 'user' | 'admin';
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  type: 'subscription' | 'tokens';
  description: string;
  paymentMethod: string;
}

export interface CartItem {
  id: string;
  type: 'subscription' | 'tokens';
  name: string;
  description: string;
  quantity: number;
  unitPriceHT: number; // Prix unitaire Hors Taxe en DA
  totalHT: number; // Total HT pour cet item en DA
  discount?: number; // Pourcentage de remise appliquée
  tokensIncluded?: number; // Jetons inclus (pour abonnements)
}

export interface OrderSummary {
  subtotalHT: number; // Sous-total HT en DA
  totalDiscount: number; // Total des remises en DA
  discountedSubtotal: number; // Sous-total après remises HT en DA
  vat: number; // TVA en DA (20%)
  totalTTC: number; // Total TTC en DA
}

export type PaymentMethod = 'card_cib' | 'paypal' | 'bank_transfer' | 'mobile_payment';

export interface PaymentInfo {
  method: PaymentMethod;
  status: 'completed' | 'pending' | 'failed';
  transactionId?: string;
  operatorName?: string; // Pour les paiements mobiles
}

export interface Order {
  id: string;
  items: CartItem[];
  summary: OrderSummary;
  payment: PaymentInfo;
  billingInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  createdAt: Date;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
}

export interface Address {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Language {
  name: string;
  dir: 'ltr' | 'rtl';
}

export type LanguageCode = 'fr' | 'en' | 'ar';

// Nouveaux types pour l'administration
export interface AdminUser extends UserInfo {
  createdAt: string;
  lastLogin: string;
  totalOrders: number;
  totalSpent: number;
  status: 'active' | 'inactive' | 'suspended';
}

export interface AdminOrder extends Order {
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  supportEmail: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  freeTrialDays: number;
  freeTrialTokens: number;
}

export interface PricingSettings {
  subscription: {
    monthlyPrice: number;
    monthlyTokens: number;
    currency: string;
  };
  tokens: {
    pricePerMillion: number;
    currency: string;
  };
  discounts: {
    threshold: number;
    percentage: number;
  }[];
  vat: {
    enabled: boolean;
    rate: number;
  };
}

export interface SubscriptionSettings {
  free: {
    durationDays: number;
    tokensIncluded: number;
    features: string[];
  };
  premium: {
    monthlyPrice: number;
    tokensIncluded: number;
    features: string[];
  };
}

// Configuration LLM pour l'administration
export interface LLMConfig {
  id: LLMType;
  name: string;
  provider: string;
  description: string;
  color: string;
  isPremium: boolean;
  isEnabled: boolean;
  requiresApiKey: boolean;
  apiKeyName?: string;
  apiKeyDescription?: string;
  baseUrl?: string;
  maxTokensPerRequest: number;
  costPerToken: number;
  rateLimitPerMinute: number;
  temperature: number;
  timeout: number;
  supportedFeatures: {
    streaming: boolean;
    functions: boolean;
    vision: boolean;
    embeddings: boolean;
  };
  modelVariants?: {
    id: string;
    name: string;
    maxTokens: number;
    costMultiplier: number;
  }[];
}

export interface LLMSettings {
  models: Record<LLMType, LLMConfig>;
  defaultModels: LLMType[];
  maxSimultaneousModels: number;
  apiKeys: Record<string, {
    value: string;
    isConfigured: boolean;
    lastTested: string | null;
    status: 'valid' | 'invalid' | 'untested';
  }>;
  globalSettings: {
    allowUserOverrides: boolean;
    defaultTimeout: number;
    maxRetries: number;
    enableCaching: boolean;
  };
}