import { projectId, publicAnonKey } from './info';

// Fonction pour réinitialiser complètement la base de données
export async function resetMisanDatabase(): Promise<{ success: boolean; message: string; error?: string }> {
  try {
    console.log('🔥 RÉINITIALISATION COMPLÈTE DE LA BASE DE DONNÉES MISAN...');
    console.log('⚠️ ATTENTION : Toutes les données vont être supprimées !');
    console.log('📡 Project ID:', projectId);

    const url = `https://${projectId}.supabase.co/functions/v1/make-server-810b4099/reset-database`;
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
    console.log('📊 Données reçues:', data);

    if (data.success) {
      console.log('🔥 RÉINITIALISATION COMPLÈTE TERMINÉE');
      console.log('📋 Opérations effectuées:', data.operations_performed);
      
      if (data.warning) {
        console.log('⚠️ Avertissement:', data.warning);
      }
    } else {
      console.error('❌ Erreur réinitialisation:', data.error);
    }

    return {
      success: data.success,
      message: data.message || 'Réinitialisation terminée',
      error: data.error,
      ...data
    };

  } catch (error) {
    console.error('❌ Erreur réinitialisation base de données:', error);
    
    return {
      success: false,
      message: 'Erreur lors de la réinitialisation',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    };
  }
}