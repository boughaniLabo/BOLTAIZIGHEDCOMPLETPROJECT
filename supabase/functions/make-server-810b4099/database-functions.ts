import { createClient } from 'npm:@supabase/supabase-js@2';

// Fonctions utilitaires pour la gestion de la base de données

export const createSupabaseAdmin = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  );
};

// Fonction pour exécuter les fonctions SQL d'initialisation
export const executeDatabaseFunctions = async (supabase: any): Promise<{ success: boolean; results: string[]; errors: string[] }> => {
  const results: string[] = [];
  const errors: string[] = [];

  try {
    console.log('🏗️ Exécution des fonctions de création de tables...');

    // Liste des fonctions SQL à exécuter
    const functions = [
      'create_user_profiles_table',
      'create_subscriptions_table', 
      'create_transactions_table',
      'create_alerts_table',
      'create_settings_table',
      'create_ai_usage_logs_table',
      'create_updated_at_triggers'
    ];

    for (const functionName of functions) {
      try {
        console.log(`📋 Exécution de ${functionName}...`);
        
        const { data, error } = await supabase.rpc(functionName);
        
        if (error) {
          console.error(`❌ Erreur ${functionName}:`, error.message);
          errors.push(`${functionName}: ${error.message}`);
        } else {
          console.log(`✅ ${functionName} réussie:`, data);
          results.push(`${functionName}: ${data || 'Succès'}`);
        }
      } catch (funcError) {
        console.error(`❌ Exception ${functionName}:`, funcError);
        errors.push(`${functionName}: ${funcError.message}`);
      }
    }

    return {
      success: errors.length === 0,
      results,
      errors
    };

  } catch (error) {
    console.error('❌ Erreur générale exécution fonctions:', error);
    return {
      success: false,
      results,
      errors: [...errors, `Erreur générale: ${error.message}`]
    };
  }
};

// Fonction pour initialiser les paramètres système
export const initializeSystemSettings = async (supabase: any): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('⚙️ Initialisation des paramètres système...');

    const settings = [
      // Paramètres d'essai gratuit
      { key: 'trial_duration_days', value: '7', description: 'Durée essai gratuit en jours' },
      { key: 'trial_tokens_amount', value: '100000', description: 'Jetons pour essai gratuit' },
      
      // Paramètres de tarification
      { key: 'monthly_subscription_price', value: '4000', description: 'Prix abonnement mensuel DA HT' },
      { key: 'tokens_pack_1m_price', value: '1000', description: 'Prix pack 1M jetons DA HT' },
      
      // Paramètres d'alertes Pro
      { key: 'alert_pro_subscription_20d', value: 'true', description: 'Alerte abonnement Pro 20 jours' },
      { key: 'alert_pro_subscription_7d', value: 'true', description: 'Alerte abonnement Pro 7 jours' },
      { key: 'alert_pro_subscription_2d', value: 'true', description: 'Alerte abonnement Pro 2 jours' },
      { key: 'alert_pro_subscription_0d', value: 'true', description: 'Alerte abonnement Pro jour J' },
      
      // Paramètres d'alertes jetons Pro
      { key: 'alert_pro_tokens_100k', value: 'true', description: 'Alerte tokens Pro 100k' },
      { key: 'alert_pro_tokens_50k', value: 'true', description: 'Alerte tokens Pro 50k' },
      { key: 'alert_pro_tokens_10k', value: 'true', description: 'Alerte tokens Pro 10k' },
      { key: 'alert_pro_tokens_0', value: 'true', description: 'Alerte tokens Pro 0' },
      
      // Paramètres d'alertes Premium
      { key: 'alert_premium_subscription_5d', value: 'true', description: 'Alerte essai gratuit 5 jours' },
      { key: 'alert_premium_subscription_3d', value: 'true', description: 'Alerte essai gratuit 3 jours' },
      { key: 'alert_premium_subscription_2d', value: 'true', description: 'Alerte essai gratuit 2 jours' },
      { key: 'alert_premium_subscription_0d', value: 'true', description: 'Alerte essai gratuit dernier jour' },
      
      // Paramètres d'alertes jetons Premium
      { key: 'alert_premium_tokens_50k', value: 'true', description: 'Alerte tokens Premium 50k' },
      { key: 'alert_premium_tokens_25k', value: 'true', description: 'Alerte tokens Premium 25k' },
      { key: 'alert_premium_tokens_10k', value: 'true', description: 'Alerte tokens Premium 10k' },
      { key: 'alert_premium_tokens_0', value: 'true', description: 'Alerte tokens Premium 0' },
      
      // Paramètres généraux
      { key: 'app_version', value: '1.0.0', description: 'Version de l\'application' },
      { key: 'support_email', value: 'support@misan.dz', description: 'Email de support' },
      { key: 'company_name', value: 'Misan Technologies', description: 'Nom de l\'entreprise' },
      { key: 'maintenance_mode', value: 'false', description: 'Mode maintenance' }
    ];

    let successCount = 0;
    let errorCount = 0;

    for (const setting of settings) {
      try {
        const { error } = await supabase
          .from('system_settings')
          .upsert({
            key: setting.key,
            value: setting.value,
            description: setting.description
          });

        if (error) {
          console.error(`❌ Erreur paramètre ${setting.key}:`, error.message);
          errorCount++;
        } else {
          console.log(`✅ Paramètre configuré: ${setting.key}`);
          successCount++;
        }
      } catch (settingError) {
        console.error(`❌ Exception paramètre ${setting.key}:`, settingError);
        errorCount++;
      }
    }

    console.log(`📊 Paramètres: ${successCount} réussis, ${errorCount} erreurs`);

    return {
      success: errorCount === 0,
      message: `Paramètres système initialisés: ${successCount} réussis, ${errorCount} erreurs`
    };

  } catch (error) {
    console.error('❌ Erreur initialisation paramètres:', error);
    return {
      success: false,
      message: `Erreur initialisation paramètres: ${error.message}`
    };
  }
};

// Fonction pour vérifier l'état de la base de données
export const checkDatabaseStatus = async (supabase: any): Promise<{
  tablesExist: boolean;
  userCount: number;
  adminExists: boolean;
  settingsCount: number;
  details: string[];
}> => {
  const details: string[] = [];
  let tablesExist = false;
  let userCount = 0;
  let adminExists = false;
  let settingsCount = 0;

  try {
    // Vérifier la table user_profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select('id, email, role')
      .limit(10);

    if (!profilesError) {
      tablesExist = true;
      userCount = profiles?.length || 0;
      adminExists = profiles?.some((p: any) => p.role === 'admin') || false;
      details.push(`✅ Table user_profiles: ${userCount} utilisateur(s)`);
      details.push(`👑 Admin existe: ${adminExists ? 'Oui' : 'Non'}`);
    } else {
      details.push(`❌ Table user_profiles: ${profilesError.message}`);
    }

    // Vérifier la table system_settings
    const { data: settings, error: settingsError } = await supabase
      .from('system_settings')
      .select('key')
      .limit(50);

    if (!settingsError) {
      settingsCount = settings?.length || 0;
      details.push(`✅ Table system_settings: ${settingsCount} paramètre(s)`);
    } else {
      details.push(`❌ Table system_settings: ${settingsError.message}`);
    }

    // Vérifier les autres tables
    const tablesToCheck = ['subscriptions', 'transactions', 'user_alerts', 'ai_usage_logs'];
    
    for (const tableName of tablesToCheck) {
      const { data, error } = await supabase
        .from(tableName)
        .select('id')
        .limit(1);

      if (!error) {
        details.push(`✅ Table ${tableName}: Accessible`);
      } else {
        details.push(`❌ Table ${tableName}: ${error.message}`);
      }
    }

  } catch (error) {
    details.push(`❌ Erreur vérification: ${error.message}`);
  }

  return {
    tablesExist,
    userCount,
    adminExists,
    settingsCount,
    details
  };
};

// Fonction pour créer un utilisateur avec essai gratuit
export const createUserWithFreeTrial = async (
  supabase: any,
  email: string,
  password: string,
  name: string
): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    console.log('👤 Création utilisateur avec essai gratuit:', email);

    // Créer l'utilisateur Auth
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true
    });

    if (authError || !authUser.user) {
      throw new Error(`Erreur Auth: ${authError?.message}`);
    }

    // Calculer la date de fin d'essai
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + 7);

    // Créer le profil utilisateur
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: authUser.user.id,
        email,
        name,
        role: 'premium',
        subscription_type: 'premium',
        subscription_status: 'active',
        subscription_end: trialEndDate.toISOString(),
        tokens_balance: 100000,
        trial_used: true
      });

    if (profileError) {
      // Supprimer l'utilisateur Auth en cas d'erreur
      await supabase.auth.admin.deleteUser(authUser.user.id);
      throw new Error(`Erreur profil: ${profileError.message}`);
    }

    console.log('✅ Utilisateur créé avec essai gratuit');

    return {
      success: true,
      user: {
        id: authUser.user.id,
        email,
        name,
        role: 'premium',
        subscription_type: 'premium',
        subscription_status: 'active',
        subscription_end: trialEndDate.toISOString(),
        tokens_balance: 100000,
        trial_used: true
      }
    };

  } catch (error) {
    console.error('❌ Erreur création utilisateur:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Fonction pour créer l'utilisateur admin
export const createAdminUser = async (supabase: any): Promise<{ success: boolean; user?: any; error?: string }> => {
  try {
    console.log('👑 Création utilisateur admin...');

    // Créer l'utilisateur Auth admin
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: 'a@a.a',
      password: 'admin',
      user_metadata: {
        name: 'Administrateur Misan',
        role: 'admin'
      },
      email_confirm: true
    });

    if (authError || !authUser.user) {
      throw new Error(`Erreur Auth admin: ${authError?.message}`);
    }

    // Créer le profil admin
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: authUser.user.id,
        email: 'a@a.a',
        name: 'Administrateur Misan',
        role: 'admin',
        subscription_type: 'admin',
        subscription_status: 'active',
        subscription_end: '2030-12-31T23:59:59Z',
        tokens_balance: 999999999,
        trial_used: false
      });

    if (profileError) {
      // Supprimer l'utilisateur Auth en cas d'erreur
      await supabase.auth.admin.deleteUser(authUser.user.id);
      throw new Error(`Erreur profil admin: ${profileError.message}`);
    }

    console.log('✅ Utilisateur admin créé');

    return {
      success: true,
      user: {
        id: authUser.user.id,
        email: 'a@a.a',
        name: 'Administrateur Misan',
        role: 'admin',
        subscription_type: 'admin',
        subscription_status: 'active',
        subscription_end: '2030-12-31T23:59:59Z',
        tokens_balance: 999999999,
        trial_used: false
      }
    };

  } catch (error) {
    console.error('❌ Erreur création admin:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Fonction pour vérifier et mettre à jour les abonnements expirés
export const checkExpiredSubscriptions = async (supabase: any): Promise<{ success: boolean; updated: number; message: string }> => {
  try {
    console.log('🔍 Vérification des abonnements expirés...');

    const { data, error } = await supabase.rpc('check_and_update_expired_subscriptions');

    if (error) {
      throw new Error(`Erreur vérification: ${error.message}`);
    }

    console.log('✅ Vérification terminée:', data);

    return {
      success: true,
      updated: 0, // Le nombre sera dans le message retourné par la fonction
      message: data || 'Vérification terminée'
    };

  } catch (error) {
    console.error('❌ Erreur vérification abonnements:', error);
    return {
      success: false,
      updated: 0,
      message: `Erreur: ${error.message}`
    };
  }
};

// Fonction pour générer les alertes automatiques
export const generateAutomaticAlerts = async (supabase: any): Promise<{ success: boolean; generated: number; message: string }> => {
  try {
    console.log('🔔 Génération des alertes automatiques...');

    const { data, error } = await supabase.rpc('generate_automatic_alerts');

    if (error) {
      throw new Error(`Erreur génération alertes: ${error.message}`);
    }

    console.log('✅ Alertes générées:', data);

    return {
      success: true,
      generated: 0, // Le nombre sera dans le message retourné par la fonction
      message: data || 'Alertes générées'
    };

  } catch (error) {
    console.error('❌ Erreur génération alertes:', error);
    return {
      success: false,
      generated: 0,
      message: `Erreur: ${error.message}`
    };
  }
};

// Fonction pour nettoyer les données expirées
export const cleanupExpiredData = async (supabase: any): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('🧹 Nettoyage des données expirées...');

    // Supprimer les alertes expirées
    const { error: alertsError } = await supabase
      .from('user_alerts')
      .delete()
      .lt('expires_at', new Date().toISOString());

    if (alertsError) {
      console.error('⚠️ Erreur nettoyage alertes:', alertsError.message);
    } else {
      console.log('✅ Alertes expirées supprimées');
    }

    // Supprimer les logs d'utilisation IA anciens (plus de 90 jours)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { error: logsError } = await supabase
      .from('ai_usage_logs')
      .delete()
      .lt('created_at', ninetyDaysAgo.toISOString());

    if (logsError) {
      console.error('⚠️ Erreur nettoyage logs:', logsError.message);
    } else {
      console.log('✅ Logs anciens supprimés');
    }

    return {
      success: true,
      message: 'Nettoyage des données expirées terminé'
    };

  } catch (error) {
    console.error('❌ Erreur nettoyage:', error);
    return {
      success: false,
      message: `Erreur nettoyage: ${error.message}`
    };
  }
};