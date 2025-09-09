import { projectId, publicAnonKey } from './info';
import { resetMisanDatabase } from './reset-database';

// Fonction pour initialiser la base de données Misan
export async function initializeMisanDatabase(): Promise<{ success: boolean; message: string; error?: string }> {
  try {
    console.log('🚀 Initialisation de la base de données Misan...');
    console.log('📡 Project ID:', projectId);
    console.log('🔑 Anon Key présente:', publicAnonKey ? 'Oui' : 'Non');

    const url = `https://${projectId}.supabase.co/functions/v1/make-server-810b4099/init-database`;
    console.log('🌐 URL appelée:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('📡 Statut de la réponse:', response.status);
    console.log('📡 Headers de la réponse:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Erreur HTTP:', response.status, errorText);
      throw new Error(`Erreur HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    console.log('📊 Données reçues:', data);

    if (data.success) {
      console.log('✅ Base de données initialisée avec succès');
      console.log('📋 Stockage:', data.storage);
      console.log('👤 Utilisateur admin:', data.admin_user);
      console.log('🎯 Fonctionnalités:', data.features);
      
      if (data.next_steps) {
        console.log('📋 Prochaines étapes:', data.next_steps);
      }
    } else {
      console.error('❌ Erreur initialisation:', data.error);
    }

    return {
      success: data.success,
      message: data.message || 'Initialisation terminée',
      error: data.error,
      ...data
    };

  } catch (error) {
    console.error('❌ Erreur initialisation base de données:', error);
    
    // Analyse plus détaillée de l'erreur
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        message: 'Erreur de connexion - Edge Functions probablement non déployées',
        error: 'Les Supabase Edge Functions ne semblent pas être disponibles. Veuillez vérifier le déploiement.'
      };
    }
    
    return {
      success: false,
      message: 'Erreur lors de l\'initialisation',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    };
  }
}

// Fonction pour vérifier l'état du serveur
export async function checkServerHealth(): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('❌ Erreur vérification serveur:', error);
    return {
      success: false,
      message: 'Serveur inaccessible'
    };
  }
}

// Fonction pour créer/réactiver l'utilisateur admin
export async function createAdminUser(): Promise<{ success: boolean; message: string; error?: string; admin_user?: any }> {
  try {
    console.log('👑 Création/Réactivation du compte administrateur...');

    const url = `https://${projectId}.supabase.co/functions/v1/make-server-810b4099/create-admin-user`;
    console.log('🌐 URL appelée:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('📡 Statut de la réponse:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Erreur HTTP:', response.status, errorText);
      throw new Error(`Erreur HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    console.log('📊 Données reçues:', data);

    if (data.success) {
      console.log('✅ Compte administrateur créé/réactivé avec succès');
      console.log('👤 Admin:', data.admin_user);
      console.log('🔍 Vérification:', data.verification);
    } else {
      console.error('❌ Erreur création admin:', data.error);
    }

    return {
      success: data.success,
      message: data.message || 'Opération terminée',
      error: data.error,
      admin_user: data.admin_user,
      ...data
    };

  } catch (error) {
    console.error('❌ Erreur création admin:', error);
    
    return {
      success: false,
      message: 'Erreur lors de la création/réactivation',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    };
  }
}