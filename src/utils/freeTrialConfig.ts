// Configuration de l'essai gratuit par défaut
export interface FreeTrialConfig {
  duration_days: number;
  tokens_amount: number;
  subscription_type: 'premium';
  enabled: boolean;
}

// Valeurs par défaut pour l'essai gratuit
export const DEFAULT_FREE_TRIAL_CONFIG: FreeTrialConfig = {
  duration_days: 7,           // 7 jours d'essai gratuit
  tokens_amount: 100000,      // 100 000 jetons offerts
  subscription_type: 'premium',
  enabled: true
};

// Fonction pour récupérer la configuration depuis l'admin ou utiliser les valeurs par défaut
export async function getFreeTrialConfig(): Promise<FreeTrialConfig> {
  try {
    // Tenter de récupérer la configuration depuis les paramètres système
    // (implémenté côté serveur via le KV store)
    const response = await fetch('/api/system/free-trial-config');
    
    if (response.ok) {
      const config = await response.json();
      return {
        duration_days: config.duration_days || DEFAULT_FREE_TRIAL_CONFIG.duration_days,
        tokens_amount: config.tokens_amount || DEFAULT_FREE_TRIAL_CONFIG.tokens_amount,
        subscription_type: 'premium',
        enabled: config.enabled !== undefined ? config.enabled : DEFAULT_FREE_TRIAL_CONFIG.enabled
      };
    }
  } catch (error) {
    console.warn('Impossible de récupérer la configuration d\'essai gratuit, utilisation des valeurs par défaut');
  }
  
  // En cas d'erreur ou d'absence de configuration, utiliser les valeurs par défaut
  return DEFAULT_FREE_TRIAL_CONFIG;
}

// Fonction pour calculer la date de fin d'abonnement
export function calculateTrialEndDate(durationDays: number): string {
  const now = new Date();
  const endDate = new Date(now.getTime() + (durationDays * 24 * 60 * 60 * 1000));
  return endDate.toISOString();
}

// Fonction pour formater la configuration pour l'affichage
export function formatTrialConfig(config: FreeTrialConfig): string {
  return `${config.duration_days} jour${config.duration_days > 1 ? 's' : ''} Premium + ${config.tokens_amount.toLocaleString()} jetons`;
}