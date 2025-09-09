import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import type { 
  UserInfo, 
  LLMSettings,
  LLMConfig,
  LLMType
} from '../types';
import { 
  ArrowLeft, 
  Users, 
  ShoppingCart, 
  Settings, 
  CreditCard, 
  Calendar,
  DollarSign,
  TrendingUp,
  UserCheck,
  UserX,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Phone,
  MapPin,
  Save,
  Shield,
  Database,
  Coins,
  Percent,
  Globe,
  Lock,
  Unlock,
  Plus,
  Minus,
  ChevronDown,
  User,
  LogOut,
  Brain,
  Key,
  TestTube,
  AlertCircle,
  Info,
  Copy,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

interface LLMManagementProps {
  llmSettings: LLMSettings;
  setLlmSettings: React.Dispatch<React.SetStateAction<LLMSettings>>;
  onSave: () => void;
}

export function LLMManagement({ llmSettings, setLlmSettings, onSave }: LLMManagementProps) {
  const [selectedModel, setSelectedModel] = useState<LLMType | null>(null);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [testingModel, setTestingModel] = useState<LLMType | null>(null);

  // Configuration par défaut pour tous les LLM
  const defaultLLMConfigs: Record<LLMType, Partial<LLMConfig>> = {
    gpt4: {
      name: 'GPT-4',
      provider: 'OpenAI',
      description: 'Modèle de langage le plus avancé d\'OpenAI',
      color: 'text-green-600',
      isPremium: true,
      requiresApiKey: true,
      apiKeyName: 'OPENAI_API_KEY',
      apiKeyDescription: 'Clé API OpenAI disponible sur platform.openai.com',
      baseUrl: 'https://api.openai.com/v1',
      maxTokensPerRequest: 8192,
      costPerToken: 0.00003,
      rateLimitPerMinute: 3500,
      temperature: 0.7,
      timeout: 30000,
      supportedFeatures: {
        streaming: true,
        functions: true,
        vision: true,
        embeddings: false
      },
      modelVariants: [
        { id: 'gpt-4', name: 'GPT-4', maxTokens: 8192, costMultiplier: 1 },
        { id: 'gpt-4-32k', name: 'GPT-4 32K', maxTokens: 32768, costMultiplier: 2 }
      ]
    },
    gpt35: {
      name: 'GPT-3.5 Turbo',
      provider: 'OpenAI',
      description: 'Modèle rapide et économique d\'OpenAI',
      color: 'text-blue-600',
      isPremium: false,
      requiresApiKey: true,
      apiKeyName: 'OPENAI_API_KEY',
      apiKeyDescription: 'Clé API OpenAI disponible sur platform.openai.com',
      baseUrl: 'https://api.openai.com/v1',
      maxTokensPerRequest: 4096,
      costPerToken: 0.0000015,
      rateLimitPerMinute: 3500,
      temperature: 0.7,
      timeout: 30000,
      supportedFeatures: {
        streaming: true,
        functions: true,
        vision: false,
        embeddings: false
      }
    },
    claude35sonnet: {
      name: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      description: 'Le modèle le plus performant d\'Anthropic',
      color: 'text-purple-600',
      isPremium: true,
      requiresApiKey: true,
      apiKeyName: 'ANTHROPIC_API_KEY',
      apiKeyDescription: 'Clé API Anthropic disponible sur console.anthropic.com',
      baseUrl: 'https://api.anthropic.com/v1',
      maxTokensPerRequest: 200000,
      costPerToken: 0.000003,
      rateLimitPerMinute: 4000,
      temperature: 0.7,
      timeout: 60000,
      supportedFeatures: {
        streaming: true,
        functions: false,
        vision: true,
        embeddings: false
      }
    },
    claude3haiku: {
      name: 'Claude 3 Haiku',
      provider: 'Anthropic',
      description: 'Modèle rapide et économique d\'Anthropic',
      color: 'text-indigo-600',
      isPremium: false,
      requiresApiKey: true,
      apiKeyName: 'ANTHROPIC_API_KEY',
      apiKeyDescription: 'Clé API Anthropic disponible sur console.anthropic.com',
      baseUrl: 'https://api.anthropic.com/v1',
      maxTokensPerRequest: 200000,
      costPerToken: 0.00000025,
      rateLimitPerMinute: 4000,
      temperature: 0.7,
      timeout: 45000,
      supportedFeatures: {
        streaming: true,
        functions: false,
        vision: true,
        embeddings: false
      }
    },
    gemini: {
      name: 'Gemini Pro',
      provider: 'Google',
      description: 'Modèle multimodal avancé de Google',
      color: 'text-yellow-600',
      isPremium: false,
      requiresApiKey: true,
      apiKeyName: 'GOOGLE_API_KEY',
      apiKeyDescription: 'Clé API Google AI disponible sur aistudio.google.com',
      baseUrl: 'https://generativelanguage.googleapis.com/v1',
      maxTokensPerRequest: 30720,
      costPerToken: 0.00000125,
      rateLimitPerMinute: 60,
      temperature: 0.7,
      timeout: 30000,
      supportedFeatures: {
        streaming: true,
        functions: true,
        vision: true,
        embeddings: false
      }
    },
    llama2: {
      name: 'Llama 2',
      provider: 'Meta',
      description: 'Modèle open source de Meta',
      color: 'text-orange-600',
      isPremium: false,
      requiresApiKey: false,
      baseUrl: 'http://localhost:11434/v1',
      maxTokensPerRequest: 4096,
      costPerToken: 0,
      rateLimitPerMinute: 1000,
      temperature: 0.7,
      timeout: 45000,
      supportedFeatures: {
        streaming: true,
        functions: false,
        vision: false,
        embeddings: true
      }
    },
    mistral: {
      name: 'Mistral Large',
      provider: 'Mistral AI',
      description: 'Modèle européen haute performance',
      color: 'text-red-600',
      isPremium: false,
      requiresApiKey: true,
      apiKeyName: 'MISTRAL_API_KEY',
      apiKeyDescription: 'Clé API Mistral AI disponible sur console.mistral.ai',
      baseUrl: 'https://api.mistral.ai/v1',
      maxTokensPerRequest: 32000,
      costPerToken: 0.000008,
      rateLimitPerMinute: 1000,
      temperature: 0.7,
      timeout: 30000,
      supportedFeatures: {
        streaming: true,
        functions: true,
        vision: false,
        embeddings: true
      }
    },
    palm2: {
      name: 'PaLM 2',
      provider: 'Google',
      description: 'Modèle de langage avancé de Google (Legacy)',
      color: 'text-gray-600',
      isPremium: false,
      requiresApiKey: true,
      apiKeyName: 'GOOGLE_API_KEY',
      apiKeyDescription: 'Clé API Google Cloud disponible sur console.cloud.google.com',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      maxTokensPerRequest: 8192,
      costPerToken: 0.000001,
      rateLimitPerMinute: 60,
      temperature: 0.7,
      timeout: 30000,
      supportedFeatures: {
        streaming: false,
        functions: false,
        vision: false,
        embeddings: true
      }
    }
  };

  // Initialiser les configurations par défaut si nécessaire
  React.useEffect(() => {
    const needsInitialization = Object.keys(llmSettings.models).length === 0;
    if (needsInitialization) {
      const initialModels: Record<LLMType, LLMConfig> = {} as Record<LLMType, LLMConfig>;
      
      Object.entries(defaultLLMConfigs).forEach(([id, config]) => {
        initialModels[id as LLMType] = {
          id: id as LLMType,
          isEnabled: id === 'gpt35' || id === 'claude3haiku', // Activer quelques modèles par défaut
          ...config
        } as LLMConfig;
      });

      setLlmSettings(prev => ({
        ...prev,
        models: initialModels
      }));
    }
  }, []);

  const handleModelToggle = (modelId: LLMType, enabled: boolean) => {
    setLlmSettings(prev => ({
      ...prev,
      models: {
        ...prev.models,
        [modelId]: {
          ...prev.models[modelId],
          isEnabled: enabled
        }
      }
    }));
  };

  const handleModelUpdate = (modelId: LLMType, field: keyof LLMConfig, value: any) => {
    setLlmSettings(prev => ({
      ...prev,
      models: {
        ...prev.models,
        [modelId]: {
          ...prev.models[modelId],
          [field]: value
        }
      }
    }));
  };

  const handleDefaultModelToggle = (modelId: LLMType) => {
    setLlmSettings(prev => {
      const isDefault = prev.defaultModels.includes(modelId);
      return {
        ...prev,
        defaultModels: isDefault
          ? prev.defaultModels.filter(id => id !== modelId)
          : [...prev.defaultModels, modelId]
      };
    });
  };

  const handleApiKeyUpdate = (apiKeyName: string, value: string) => {
    setLlmSettings(prev => ({
      ...prev,
      apiKeys: {
        ...prev.apiKeys,
        [apiKeyName]: {
          value,
          isConfigured: value.length > 0,
          lastTested: null,
          status: 'untested'
        }
      }
    }));
  };

  const testApiKey = async (apiKeyName: string) => {
    setTestingModel(apiKeyName as LLMType);
    
    // Simuler un test de clé API
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setLlmSettings(prev => ({
      ...prev,
      apiKeys: {
        ...prev.apiKeys,
        [apiKeyName]: {
          ...prev.apiKeys[apiKeyName],
          lastTested: new Date().toISOString(),
          status: Math.random() > 0.3 ? 'valid' : 'invalid'
        }
      }
    }));
    
    setTestingModel(null);
    toast.success('Test de clé API terminé');
  };

  const copyApiKeyVariable = (apiKeyName: string) => {
    navigator.clipboard.writeText(apiKeyName);
    toast.success('Variable copiée dans le presse-papier');
  };

  const enabledModels = Object.values(llmSettings.models || {}).filter(model => model && model.isEnabled);
  const premiumModels = enabledModels.filter(model => model && model.isPremium);
  const freeModels = enabledModels.filter(model => model && !model.isPremium);

  const uniqueApiKeys = Array.from(new Set(
    Object.values(llmSettings.models || {})
      .filter(model => model && model.isEnabled && model.requiresApiKey && model.apiKeyName)
      .map(model => model.apiKeyName)
      .filter(Boolean)
  ));

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modèles Actifs</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enabledModels.length}</div>
            <p className="text-xs text-muted-foreground">
              {premiumModels.length} premium • {freeModels.length} gratuits
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clés API Requises</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueApiKeys.length}</div>
            <p className="text-xs text-muted-foreground">
              Variables d'environnement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modèles par Défaut</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{llmSettings.defaultModels.length}</div>
            <p className="text-xs text-muted-foreground">
              Sélectionnés automatiquement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Limite Simultanée</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{llmSettings.maxSimultaneousModels}</div>
            <p className="text-xs text-muted-foreground">
              Modèles max par utilisateur
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Onglets de configuration */}
      <Tabs defaultValue="models" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="models">Modèles LLM</TabsTrigger>
          <TabsTrigger value="apikeys">Clés API</TabsTrigger>
          <TabsTrigger value="global">Configuration Globale</TabsTrigger>
          <TabsTrigger value="testing">Tests & Diagnostics</TabsTrigger>
        </TabsList>

        {/* Onglet Modèles LLM */}
        <TabsContent value="models" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration des Modèles</CardTitle>
              <CardDescription>
                Gérez l'activation, les paramètres et les coûts de chaque modèle LLM
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Modèle</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Coût/Token</TableHead>
                    <TableHead>Max Tokens</TableHead>
                    <TableHead>API</TableHead>
                    <TableHead>Par Défaut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.values(llmSettings.models).filter(model => model && model.id).map((model) => (
                    <TableRow key={model.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Brain className={`w-4 h-4 ${model.color || 'text-gray-600'}`} />
                          <div>
                            <div className="font-medium">{model.name || 'Sans nom'}</div>
                            <div className="text-sm text-muted-foreground">{model.provider || 'Inconnu'}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={model.isEnabled || false}
                            onCheckedChange={(enabled) => handleModelToggle(model.id, enabled)}
                          />
                          <Badge 
                            variant={model.isEnabled ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {model.isEnabled ? "Actif" : "Inactif"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={model.isPremium ? "default" : "outline"} className="text-xs">
                          {model.isPremium ? "Premium" : "Gratuit"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.000001"
                          value={model.costPerToken || 0}
                          onChange={(e) => handleModelUpdate(model.id, 'costPerToken', parseFloat(e.target.value) || 0)}
                          className="w-24 text-xs"
                          disabled={!model.isEnabled}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={model.maxTokensPerRequest || 0}
                          onChange={(e) => handleModelUpdate(model.id, 'maxTokensPerRequest', parseInt(e.target.value) || 0)}
                          className="w-24 text-xs"
                          disabled={!model.isEnabled}
                        />
                      </TableCell>
                      <TableCell>
                        {model.requiresApiKey && model.apiKeyName && (
                          <Badge variant="outline" className="text-xs">
                            {model.apiKeyName}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={llmSettings.defaultModels.includes(model.id)}
                          onCheckedChange={() => handleDefaultModelToggle(model.id)}
                          disabled={!model.isEnabled}
                        />
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedModel(model.id)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <Brain className={`w-5 h-5 ${model.color || 'text-gray-600'}`} />
                                Configuration {model.name || 'Modèle'}
                              </DialogTitle>
                              <DialogDescription>
                                Paramètres détaillés pour {model.provider || 'ce modèle'}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-4">
                                <div>
                                  <Label>URL de base</Label>
                                  <Input
                                    value={model.baseUrl || ''}
                                    onChange={(e) => handleModelUpdate(model.id, 'baseUrl', e.target.value)}
                                    placeholder="https://api.example.com/v1"
                                  />
                                </div>
                                <div>
                                  <Label>Température</Label>
                                  <Input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="2"
                                    value={model.temperature || 0.7}
                                    onChange={(e) => handleModelUpdate(model.id, 'temperature', parseFloat(e.target.value) || 0.7)}
                                  />
                                </div>
                                <div>
                                  <Label>Timeout (ms)</Label>
                                  <Input
                                    type="number"
                                    value={model.timeout || 30000}
                                    onChange={(e) => handleModelUpdate(model.id, 'timeout', parseInt(e.target.value) || 30000)}
                                  />
                                </div>
                                <div>
                                  <Label>Limite de débit (/min)</Label>
                                  <Input
                                    type="number"
                                    value={model.rateLimitPerMinute || 1000}
                                    onChange={(e) => handleModelUpdate(model.id, 'rateLimitPerMinute', parseInt(e.target.value) || 1000)}
                                  />
                                </div>
                              </div>
                              <div className="space-y-4">
                                <div>
                                  <Label>Fonctionnalités supportées</Label>
                                  <div className="space-y-2 mt-2">
                                    <div className="flex items-center space-x-2">
                                      <Switch
                                        checked={model.supportedFeatures?.streaming || false}
                                        onCheckedChange={(checked) => handleModelUpdate(model.id, 'supportedFeatures', {
                                          ...model.supportedFeatures,
                                          streaming: checked
                                        })}
                                      />
                                      <Label className="text-sm">Streaming</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Switch
                                        checked={model.supportedFeatures?.functions || false}
                                        onCheckedChange={(checked) => handleModelUpdate(model.id, 'supportedFeatures', {
                                          ...model.supportedFeatures,
                                          functions: checked
                                        })}
                                      />
                                      <Label className="text-sm">Function Calling</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Switch
                                        checked={model.supportedFeatures?.vision || false}
                                        onCheckedChange={(checked) => handleModelUpdate(model.id, 'supportedFeatures', {
                                          ...model.supportedFeatures,
                                          vision: checked
                                        })}
                                      />
                                      <Label className="text-sm">Vision</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Switch
                                        checked={model.supportedFeatures?.embeddings || false}
                                        onCheckedChange={(checked) => handleModelUpdate(model.id, 'supportedFeatures', {
                                          ...model.supportedFeatures,
                                          embeddings: checked
                                        })}
                                      />
                                      <Label className="text-sm">Embeddings</Label>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setSelectedModel(null)}>
                                Annuler
                              </Button>
                              <Button onClick={() => setSelectedModel(null)}>
                                Sauvegarder
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Clés API */}
        <TabsContent value="apikeys" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                Gestion des Clés API
              </CardTitle>
              <CardDescription>
                Configurez les clés API pour chaque fournisseur de modèles LLM
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert className="mb-6">
                <Info className="h-4 w-4" />
                <AlertTitle>Information importante</AlertTitle>
                <AlertDescription>
                  Les clés API sont stockées comme variables d'environnement serveur. Redémarrez le serveur après modification.
                </AlertDescription>
              </Alert>

              <div className="space-y-6">
                {uniqueApiKeys.map(apiKeyName => {
                  const modelsUsingKey = Object.values(llmSettings.models || {})
                    .filter(model => model && model.isEnabled && model.apiKeyName === apiKeyName);
                  const keyConfig = llmSettings.apiKeys?.[apiKeyName];
                  
                  return (
                    <Card key={apiKeyName}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{apiKeyName}</CardTitle>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyApiKeyVariable(apiKeyName)}
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Copier
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => testApiKey(apiKeyName)}
                              disabled={testingModel === apiKeyName}
                            >
                              {testingModel === apiKeyName ? (
                                <>
                                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                  Test en cours...
                                </>
                              ) : (
                                <>
                                  <TestTube className="w-4 h-4 mr-2" />
                                  Tester
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-sm text-muted-foreground">
                            Utilisé par {modelsUsingKey.length} modèle{modelsUsingKey.length > 1 ? 's' : ''}
                          </div>
                          {keyConfig && (
                            <Badge
                              variant={keyConfig.status === 'valid' ? 'default' : keyConfig.status === 'invalid' ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {keyConfig.status === 'valid' ? 'Valide' : keyConfig.status === 'invalid' ? 'Invalide' : 'Non testé'}
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <Label>Clé API</Label>
                            <Input
                              type="password"
                              value={keyConfig?.value || ''}
                              onChange={(e) => handleApiKeyUpdate(apiKeyName, e.target.value)}
                              placeholder="Saisissez votre clé API..."
                            />
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {modelsUsingKey[0]?.apiKeyDescription || 'Clé API requise pour ce fournisseur'}
                          </div>
                          {keyConfig?.lastTested && (
                            <div className="text-xs text-muted-foreground">
                              Dernière vérification: {new Date(keyConfig.lastTested).toLocaleString('fr-FR')}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Configuration Globale */}
        <TabsContent value="global" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres Globaux</CardTitle>
              <CardDescription>
                Configuration générale pour tous les modèles LLM
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Limite simultanée par utilisateur</Label>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={llmSettings.maxSimultaneousModels}
                      onChange={(e) => setLlmSettings(prev => ({
                        ...prev,
                        maxSimultaneousModels: parseInt(e.target.value) || 1
                      }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Permettre aux utilisateurs de modifier les paramètres</Label>
                    <Switch
                      checked={llmSettings.globalSettings.allowUserOverrides}
                      onCheckedChange={(checked) => setLlmSettings(prev => ({
                        ...prev,
                        globalSettings: {
                          ...prev.globalSettings,
                          allowUserOverrides: checked
                        }
                      }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Activer la mise en cache</Label>
                    <Switch
                      checked={llmSettings.globalSettings.enableCaching}
                      onCheckedChange={(checked) => setLlmSettings(prev => ({
                        ...prev,
                        globalSettings: {
                          ...prev.globalSettings,
                          enableCaching: checked
                        }
                      }))}
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label>Timeout par défaut (ms)</Label>
                    <Input
                      type="number"
                      value={llmSettings.globalSettings.defaultTimeout}
                      onChange={(e) => setLlmSettings(prev => ({
                        ...prev,
                        globalSettings: {
                          ...prev.globalSettings,
                          defaultTimeout: parseInt(e.target.value) || 30000
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label>Nombre de tentatives en cas d'échec</Label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={llmSettings.globalSettings.maxRetries}
                      onChange={(e) => setLlmSettings(prev => ({
                        ...prev,
                        globalSettings: {
                          ...prev.globalSettings,
                          maxRetries: parseInt(e.target.value) || 3
                        }
                      }))}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Tests & Diagnostics */}
        <TabsContent value="testing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="w-5 h-5" />
                Tests et Diagnostics
              </CardTitle>
              <CardDescription>
                Vérifiez le bon fonctionnement de vos modèles LLM
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Tests de connectivité</AlertTitle>
                <AlertDescription>
                  Ces tests vérifient la connectivité et la validité de vos clés API.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.values(llmSettings.models || {})
                    .filter(model => model && model.isEnabled)
                    .map(model => (
                      <Card key={model.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Brain className={`w-4 h-4 ${model.color}`} />
                              <span className="font-medium">{model.name}</span>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => testApiKey(model.apiKeyName || '')}
                              disabled={testingModel === model.id || !model.requiresApiKey}
                            >
                              {testingModel === model.id ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                              ) : (
                                <TestTube className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                          <div className="mt-2 text-sm text-muted-foreground">
                            {model.provider} • {model.requiresApiKey ? 'Clé API requise' : 'Aucune clé requise'}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Actions de sauvegarde */}
      <div className="flex justify-end">
        <Button onClick={onSave}>
          <Save className="w-4 h-4 mr-2" />
          Sauvegarder la configuration LLM
        </Button>
      </div>
    </div>
  );
}