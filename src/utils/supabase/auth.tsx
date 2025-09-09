import React from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Client Supabase pour l'authentification frontend
const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Types pour l'application Misan
export interface MisanUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'pro' | 'premium';
  subscription_type: 'admin' | 'pro' | 'premium';
  subscription_status: 'active' | 'inactive' | 'expired';
  subscription_end: string;
  tokens_balance: number;
  trial_used: boolean;
  created_at: string;
}

export interface UserAccess {
  can_access_ai: boolean;
  needs_upgrade: boolean;
  message: string;
}

export interface UserAlert {
  type: 'subscription' | 'tokens' | 'payment' | 'system';
  level: 'info' | 'warning' | 'error';
  message: string;
}

export interface AuthResponse {
  success: boolean;
  user?: MisanUser;
  access?: UserAccess;
  alerts?: UserAlert[];
  error?: string;
  redirect_to_pricing?: boolean;
}

// Classe pour gérer l'authentification Misan
export class MisanAuth {
  private static instance: MisanAuth;
  private currentUser: MisanUser | null = null;
  private accessInfo: UserAccess | null = null;
  private alerts: UserAlert[] = [];

  static getInstance(): MisanAuth {
    if (!MisanAuth.instance) {
      MisanAuth.instance = new MisanAuth();
    }
    return MisanAuth.instance;
  }

  // Inscription avec gestion de l'essai gratuit
  async signUp(email: string, password: string, name: string): Promise<AuthResponse> {
    try {
      console.log('📝 Tentative d\'inscription:', email);

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ 
          email, 
          password, 
          name,
          grant_free_trial: true  // Indiquer que l'utilisateur doit recevoir l'essai gratuit
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erreur HTTP inscription:', response.status, errorText);
        
        if (response.status === 404) {
          return {
            success: false,
            error: 'Service d\'inscription non disponible. Veuillez contacter l\'administrateur.'
          };
        }
        
        return {
          success: false,
          error: `Erreur serveur: ${response.status}`
        };
      }

      const data = await response.json();

      if (!data.success) {
        console.log('❌ Erreur inscription:', data.error);
        return {
          success: false,
          error: data.error,
          redirect_to_pricing: data.redirect_to_pricing
        };
      }

      console.log('✅ Inscription réussie avec abonnement gratuit accordé');
      
      // Connecter automatiquement l'utilisateur
      const signInResult = await this.signIn(email, password);
      
      // Ajouter une alerte de bienvenue pour l'essai gratuit
      if (signInResult.success && signInResult.user) {
        signInResult.alerts = signInResult.alerts || [];
        signInResult.alerts.unshift({
          type: 'subscription',
          level: 'info',
          message: `Bienvenue ! Votre abonnement Premium gratuit de 7 jours a été activé avec 100 000 jetons. Profitez-en pour découvrir toutes les fonctionnalités de Misan !`
        });
      }
      
      return signInResult;

    } catch (error) {
      console.error('❌ Erreur réseau inscription:', error);
      return {
        success: false,
        error: 'Erreur de connexion au serveur'
      };
    }
  }

  // Vérifier si le serveur est disponible
  private async checkServerAvailability(): Promise<boolean> {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Connexion utilisateur
  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      console.log('🔑 Tentative de connexion:', email);

      // Authentification via Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        console.log('❌ Erreur auth Supabase:', authError.message);
        return {
          success: false,
          error: 'Email ou mot de passe incorrect'
        };
      }

      if (!authData.session?.access_token) {
        console.log('❌ Token d\'accès manquant');
        return {
          success: false,
          error: 'Impossible d\'obtenir le token d\'accès'
        };
      }

      console.log('✅ Auth Supabase réussie, vérification du statut utilisateur...');

      // Vérifier le statut utilisateur via le serveur
      const statusResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/check-user-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authData.session.access_token}`
        }
      });

      if (!statusResponse.ok) {
        const errorText = await statusResponse.text();
        console.error('❌ Erreur vérification statut:', statusResponse.status, errorText);
        return {
          success: false,
          error: 'Erreur lors de la vérification du profil utilisateur'
        };
      }

      const statusData = await statusResponse.json();

      if (!statusData.success) {
        console.log('❌ Erreur vérification statut serveur:', statusData.error);
        return {
          success: false,
          error: statusData.error || 'Erreur de vérification du profil utilisateur'
        };
      }

      // Stocker les informations utilisateur
      this.currentUser = statusData.user;
      this.accessInfo = statusData.access;
      this.alerts = statusData.alerts || [];

      console.log('✅ Connexion réussie:', this.currentUser.name);
      console.log('🔐 Accès IA:', this.accessInfo.can_access_ai);

      return {
        success: true,
        user: this.currentUser,
        access: this.accessInfo,
        alerts: this.alerts
      };

    } catch (error) {
      console.error('❌ Erreur connexion (catch):', error);
      console.error('❌ Stack trace:', error.stack);
      return {
        success: false,
        error: 'Erreur de connexion au serveur'
      };
    }
  }

  // Déconnexion
  async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
      this.currentUser = null;
      this.accessInfo = null;
      this.alerts = [];
      console.log('✅ Déconnexion réussie');
    } catch (error) {
      console.error('❌ Erreur déconnexion:', error);
    }
  }

  // Vérifier la session active
  async checkSession(): Promise<AuthResponse | null> {
    try {
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session?.access_token) {
        return null;
      }

      // Vérifier le statut utilisateur
      const statusResponse = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/check-user-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.session.access_token}`
        }
      });

      if (!statusResponse.ok) {
        console.log('❌ Erreur vérification session:', statusResponse.status);
        return null;
      }

      const statusData = await statusResponse.json();

      if (!statusData.success) {
        return null;
      }

      this.currentUser = statusData.user;
      this.accessInfo = statusData.access;
      this.alerts = statusData.alerts || [];

      return {
        success: true,
        user: this.currentUser,
        access: this.accessInfo,
        alerts: this.alerts
      };

    } catch (error) {
      console.error('❌ Erreur vérification session:', error);
      return null;
    }
  }

  // Consommer des jetons pour l'utilisation de l'IA
  async consumeTokens(amount: number): Promise<{ success: boolean; remaining?: number; error?: string }> {
    try {
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session?.access_token) {
        return { success: false, error: 'Session expirée' };
      }

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/consume-tokens`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.session.access_token}`
        },
        body: JSON.stringify({ amount })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erreur consommation jetons:', response.status, errorText);
        return { success: false, error: 'Erreur serveur' };
      }

      const data = await response.json();

      if (data.success && this.currentUser) {
        // Mettre à jour le solde local
        this.currentUser.tokens_balance = data.remaining_balance;
      }

      return data;

    } catch (error) {
      console.error('❌ Erreur consommation jetons:', error);
      return { success: false, error: 'Erreur serveur' };
    }
  }

  // Getters pour l'état actuel
  getCurrentUser(): MisanUser | null {
    return this.currentUser;
  }

  getAccessInfo(): UserAccess | null {
    return this.accessInfo;
  }

  getAlerts(): UserAlert[] {
    return this.alerts;
  }

  // Vérifier si l'utilisateur peut accéder à l'IA
  canAccessAI(): boolean {
    return this.accessInfo?.can_access_ai || false;
  }

  // Vérifier si l'utilisateur a besoin d'un upgrade
  needsUpgrade(): boolean {
    return this.accessInfo?.needs_upgrade || false;
  }

  // Obtenir le token d'accès actuel
  async getAccessToken(): Promise<string | null> {
    try {
      const { data: session } = await supabase.auth.getSession();
      return session.session?.access_token || null;
    } catch {
      return null;
    }
  }
}

// Instance singleton
export const misanAuth = MisanAuth.getInstance();

// Hooks React pour utiliser l'authentification
export function useMisanAuth() {
  const [user, setUser] = React.useState<MisanUser | null>(null);
  const [access, setAccess] = React.useState<UserAccess | null>(null);
  const [alerts, setAlerts] = React.useState<UserAlert[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Vérifier la session au chargement
    checkInitialSession();

    // Écouter les changements d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setAccess(null);
        setAlerts([]);
      } else if (event === 'SIGNED_IN' && session) {
        await refreshUserStatus();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkInitialSession = async () => {
    setLoading(true);
    const result = await misanAuth.checkSession();
    if (result) {
      setUser(result.user || null);
      setAccess(result.access || null);
      setAlerts(result.alerts || []);
    }
    setLoading(false);
  };

  const refreshUserStatus = async () => {
    const result = await misanAuth.checkSession();
    if (result) {
      setUser(result.user || null);
      setAccess(result.access || null);
      setAlerts(result.alerts || []);
    }
  };

  return {
    user,
    access,
    alerts,
    loading,
    signIn: misanAuth.signIn.bind(misanAuth),
    signUp: misanAuth.signUp.bind(misanAuth),
    signOut: misanAuth.signOut.bind(misanAuth),
    consumeTokens: misanAuth.consumeTokens.bind(misanAuth),
    refreshUserStatus
  };
}