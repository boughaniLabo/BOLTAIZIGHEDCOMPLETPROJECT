import { projectId, publicAnonKey } from './info';

export interface CompleteResetResult {
  success: boolean;
  message: string;
  operations_performed: string[];
  admin_user?: {
    id: string;
    email: string;
    name: string;
    role: string;
    tokens: number;
  };
  verification?: {
    table_accessible: boolean;
    record_count: number;
    admin_exists: boolean;
    auth_user_exists: boolean;
  };
  error?: string;
  warning?: string;
}

// Fonction pour effectuer une réinitialisation complète de la base de données
export async function performCompleteReset(): Promise<CompleteResetResult> {
  try {
    console.log('🔥 LANCEMENT DE LA RÉINITIALISATION COMPLÈTE...');
    console.log('⚠️ ATTENTION : Toutes les données vont être supprimées !');
    console.log('📡 Project ID:', projectId);

    const url = `https://${projectId}.supabase.co/functions/v1/make-server-810b4099/complete-reset`;
    console.log('🌐 URL appelée:', url);

    const response = await fetch(url, {
      method: 'GET',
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
    console.log('📊 Résultat de la réinitialisation:', data);

    if (data.success) {
      console.log('🎉 RÉINITIALISATION COMPLÈTE RÉUSSIE !');
      console.log('📋 Opérations effectuées:', data.operations_performed);
      console.log('👤 Utilisateur admin:', data.admin_user);
      console.log('🔍 Vérification:', data.verification);
    } else {
      console.error('❌ Erreur lors de la réinitialisation:', data.error);
      if (data.warning) {
        console.log('⚠️ Avertissement:', data.warning);
      }
    }

    return data;

  } catch (error) {
    console.error('💥 ERREUR CRITIQUE lors de la réinitialisation:', error);
    
    return {
      success: false,
      message: 'Erreur critique lors de la réinitialisation complète',
      operations_performed: ['Erreur de connexion au serveur'],
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    };
  }
}

// Fonction pour vérifier l'état de la base après réinitialisation
export async function verifyResetSuccess(): Promise<{
  success: boolean;
  details: string[];
  canProceed: boolean;
}> {
  try {
    console.log('🔍 Vérification post-réinitialisation...');

    // Test 1: Vérifier que le serveur répond
    const healthUrl = `https://${projectId}.supabase.co/functions/v1/make-server-810b4099/health`;
    const healthResponse = await fetch(healthUrl, {
      headers: { 'Authorization': `Bearer ${publicAnonKey}` }
    });

    const details: string[] = [];
    let canProceed = true;

    if (healthResponse.ok) {
      details.push('✅ Serveur accessible');
    } else {
      details.push('❌ Serveur inaccessible');
      canProceed = false;
    }

    // Test 2: Vérifier la table KV store
    try {
      const listUrl = `https://${projectId}.supabase.co/functions/v1/make-server-810b4099/list-users`;
      const listResponse = await fetch(listUrl, {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` }
      });

      if (listResponse.ok) {
        const listData = await listResponse.json();
        details.push('✅ Table KV store accessible');
        details.push(`📊 Utilisateurs trouvés: ${listData.summary?.total_auth_users || 0}`);
      } else {
        details.push('❌ Table KV store inaccessible');
        canProceed = false;
      }
    } catch (error) {
      details.push('❌ Erreur test table KV store');
      canProceed = false;
    }

    return {
      success: canProceed,
      details,
      canProceed
    };

  } catch (error) {
    return {
      success: false,
      details: [`❌ Erreur vérification: ${error.message}`],
      canProceed: false
    };
  }
}