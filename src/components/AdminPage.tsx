import React, { useState, useEffect } from 'react';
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
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { Footer } from './Footer';
import { NewUserModal } from './modals/NewUserModal';
import { UserEditModal } from './modals/UserEditModal';
import { UserDetailModal } from './modals/UserDetailModal';
import { OrderEditModal } from './modals/OrderEditModal';
import { OrderInvoiceModal } from './modals/OrderInvoiceModal';
import { UserImportModal } from './modals/UserImportModal';
import { EmailUserModal } from './modals/EmailUserModal';
import { AdminPageOrdersSection } from './AdminPageOrdersSection';
import { LLMManagement } from './AdminPageLLM';
import { FreeTrialSettings } from './admin/FreeTrialSettings';
import type { 
  UserInfo, 
  AdminUser, 
  AdminOrder, 
  SiteSettings, 
  PricingSettings, 
  SubscriptionSettings,
  LLMSettings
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
  Cpu,
  Loader2,
  UserPlus
} from 'lucide-react';
import { toast } from 'sonner';

interface AdminPageProps {
  userInfo: UserInfo;
  onBackToMain: () => void;
  onProfileMenuClick: (action: string) => void;
}

// Hook pour récupérer les vrais utilisateurs depuis la BD
const useRealUsers = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-810b4099/list-users`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Erreur ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success && data.users) {
        // Convertir les données en format AdminUser
        const adminUsers: AdminUser[] = data.users
          .filter((u: any) => u.kv_profile)
          .map((u: any) => ({
            id: u.auth_user.id,
            name: u.kv_profile.name,
            email: u.kv_profile.email,
            avatar: '',
            role: u.kv_profile.role,
            status: u.kv_profile.subscription_status === 'active' ? 'active' : 'inactive',
            subscriptionType: u.kv_profile.subscription_type,
            subscriptionStart: u.kv_profile.created_at?.split('T')[0] || '',
            subscriptionEnd: u.kv_profile.subscription_end?.split('T')[0] || '',
            tokens: u.kv_profile.tokens_balance || 0,
            createdAt: u.auth_user.created_at?.split('T')[0] || '',
            lastLogin: u.auth_user.last_sign_in_at?.split('T')[0] || '',
            totalOrders: 0,
            totalSpent: 0
          }));
        
        setUsers(adminUsers);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error('Erreur récupération utilisateurs:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return { users, loading, error, refetch: fetchUsers };
};

// Hook pour récupérer les vraies commandes depuis la BD
const useRealOrders = () => {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Pour l'instant, pas de commandes réelles
      // TODO: Implémenter l'endpoint pour récupérer les commandes
      setOrders([]);
    } catch (err) {
      console.error('Erreur récupération commandes:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return { orders, loading, error, refetch: fetchOrders };
};

export function AdminPage({ userInfo, onBackToMain, onProfileMenuClick }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [usersFilter, setUsersFilter] = useState('all');
  const [ordersFilter, setOrdersFilter] = useState('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('all');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage] = useState(10);

  // États pour les modales
  const [newUserModalOpen, setNewUserModalOpen] = useState(false);
  const [userEditModalOpen, setUserEditModalOpen] = useState(false);
  const [userDetailModalOpen, setUserDetailModalOpen] = useState(false);
  const [orderEditModalOpen, setOrderEditModalOpen] = useState(false);
  const [orderInvoiceModalOpen, setOrderInvoiceModalOpen] = useState(false);
  const [userImportModalOpen, setUserImportModalOpen] = useState(false);
  const [emailUserModalOpen, setEmailUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  // Utiliser les hooks pour récupérer les vraies données
  const { users, loading: usersLoading, error: usersError, refetch: refetchUsers } = useRealUsers();
  const { orders, loading: ordersLoading, error: ordersError, refetch: refetchOrders } = useRealOrders();

  // États pour les paramètres
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: 'Misan',
    siteDescription: 'Assistant IA Juridique',
    supportEmail: 'support@misan.dz',
    maintenanceMode: false,
    registrationEnabled: true,
    freeTrialDays: 7,
    freeTrialTokens: 100000
  });

  const [pricingSettings, setPricingSettings] = useState<PricingSettings>({
    subscription: {
      monthlyPrice: 4000,
      monthlyTokens: 1000000,
      currency: 'DA'
    },
    tokens: {
      pricePerMillion: 1000,
      currency: 'DA'
    },
    discounts: [
      { threshold: 6, percentage: 7 },
      { threshold: 12, percentage: 20 },
      { threshold: 10000000, percentage: 10 },
      { threshold: 20000000, percentage: 20 }
    ],
    vat: {
      enabled: true,
      rate: 20
    }
  });

  const [llmSettings, setLlmSettings] = useState<LLMSettings>({
    models: {},
    defaultModels: ['gpt35'],
    maxSimultaneousModels: 3,
    apiKeys: {},
    globalSettings: {
      allowUserOverrides: true,
      defaultTimeout: 30000,
      maxRetries: 3,
      enableCaching: true
    }
  });

  // Filtrage des utilisateurs
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = usersFilter === 'all' || 
                         (usersFilter === 'active' && user.status === 'active') ||
                         (usersFilter === 'inactive' && user.status === 'inactive') ||
                         (usersFilter === 'premium' && user.subscriptionType === 'premium') ||
                         (usersFilter === 'admin' && user.role === 'admin');
    return matchesSearch && matchesFilter;
  });

  // Statistiques du tableau de bord
  const dashboardStats = {
    totalUsers: users.length,
    activeUsers: users.filter(u => u.status === 'active').length,
    premiumUsers: users.filter(u => u.subscriptionType === 'premium').length,
    totalOrders: orders.length,
    monthlyRevenue: orders.reduce((sum, order) => sum + (order.summary?.totalTTC || 0), 0),
    pendingOrders: orders.filter(o => o.status === 'pending').length
  };

  // Fonctions de gestion des utilisateurs
  const handleUserAction = (userId: string, action: 'suspend' | 'activate' | 'delete' | 'make_admin') => {
    toast.success(`Action "${action}" appliquée à l'utilisateur ${userId}`);
    refetchUsers();
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    setSelectedUserIds(prev => 
      checked 
        ? [...prev, userId]
        : prev.filter(id => id !== userId)
    );
  };

  const handleSelectAllUsers = (checked: boolean) => {
    setSelectedUserIds(checked ? filteredUsers.map(u => u.id) : []);
  };

  // Fonctions de gestion des commandes
  const handleOrderAction = (orderId: string, action: 'refund' | 'cancel' | 'approve') => {
    toast.success(`Action "${action}" appliquée à la commande ${orderId}`);
    refetchOrders();
  };

  const handleSelectOrder = (orderId: string, checked: boolean) => {
    setSelectedOrderIds(prev => 
      checked 
        ? [...prev, orderId]
        : prev.filter(id => id !== orderId)
    );
  };

  const handleSelectAllOrders = (checked: boolean) => {
    setSelectedOrderIds(checked ? orders.map(o => o.id) : []);
  };

  // Fonctions de sauvegarde des paramètres
  const handleSaveSettings = (type: 'site' | 'pricing' | 'subscription') => {
    toast.success(`Paramètres ${type} sauvegardés`);
  };

  const handleSaveLLMSettings = () => {
    toast.success('Paramètres LLM sauvegardés');
  };

  // Fonctions pour les modales
  const handleEditUser = (user: AdminUser) => {
    setSelectedUser(user);
    setUserEditModalOpen(true);
  };

  const handleViewUser = (user: AdminUser) => {
    setSelectedUser(user);
    setUserDetailModalOpen(true);
  };

  const handleEditOrder = (order: AdminOrder) => {
    setSelectedOrder(order);
    setOrderEditModalOpen(true);
  };

  const handleViewInvoice = (order: AdminOrder) => {
    setSelectedOrder(order);
    setOrderInvoiceModalOpen(true);
  };

  const handleExportOrders = () => {
    toast.success('Export des commandes en cours...');
  };

  const handleBulkAction = (action: string, ids: string[]) => {
    toast.success(`Action groupée "${action}" sur ${ids.length} élément(s)`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'paid': case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'inactive': case 'cancelled': case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      case 'suspended': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header Admin */}
      <div className="flex items-center justify-between px-6 py-3 text-white border-b-2 border-red-700" style={{ backgroundColor: '#006A35' }}>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackToMain}
            className="text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <div className="text-2xl font-bold">Administration Misan</div>
          <Badge variant="secondary" className="text-xs bg-red-500/80 text-white border-red-400">
            <Shield className="w-3 h-3 mr-1" />
            Admin
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span className="text-sm">{dashboardStats.totalUsers} utilisateurs</span>
          </div>
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm">{dashboardStats.totalOrders} commandes</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            <span className="text-sm">{dashboardStats.monthlyRevenue.toLocaleString()} DA</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Avatar className="w-6 h-6 mr-2">
                  <AvatarImage src={userInfo.avatar} />
                  <AvatarFallback className="bg-white/20 text-white text-xs">
                    {userInfo.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {userInfo.name}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Administration</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onProfileMenuClick('preferences')}>
                <Settings className="w-4 h-4 mr-2" />
                Préférences
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onProfileMenuClick('logout')} className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex-1 p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Tableau de bord
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Utilisateurs
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Commandes
            </TabsTrigger>
            <TabsTrigger value="pricing" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Tarification
            </TabsTrigger>
            <TabsTrigger value="llm" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              LLM
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Paramètres
            </TabsTrigger>
          </TabsList>

          {/* Tableau de bord */}
          <TabsContent value="dashboard" className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Utilisateurs Total</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-green-600">+{dashboardStats.activeUsers} actifs</span>
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Abonnés Premium</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.premiumUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    {dashboardStats.totalUsers > 0 ? Math.round((dashboardStats.premiumUsers / dashboardStats.totalUsers) * 100) : 0}% du total
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenus Mensuels</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardStats.monthlyRevenue.toLocaleString()} DA</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-orange-600">{dashboardStats.pendingOrders} en attente</span>
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Activité récente */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Utilisateurs Récents</CardTitle>
                  <CardDescription>Derniers utilisateurs inscrits</CardDescription>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : users.length > 0 ? (
                    <div className="space-y-4">
                      {users.slice(0, 5).map((user) => (
                        <div key={user.id} className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={user.avatar} alt={user.name} />
                            <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                          <Badge 
                            className={`text-xs border ${getStatusColor(user.status)}`}
                          >
                            {user.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Aucun utilisateur</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Statistiques Système</CardTitle>
                  <CardDescription>État général de la plateforme</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Mode maintenance</span>
                      <Badge variant={siteSettings.maintenanceMode ? 'destructive' : 'default'}>
                        {siteSettings.maintenanceMode ? 'Activé' : 'Désactivé'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Inscriptions</span>
                      <Badge variant={siteSettings.registrationEnabled ? 'default' : 'secondary'}>
                        {siteSettings.registrationEnabled ? 'Ouvertes' : 'Fermées'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Période d'essai</span>
                      <span className="text-sm font-medium">{siteSettings.freeTrialDays} jours</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Jetons d'essai</span>
                      <span className="text-sm font-medium">{siteSettings.freeTrialTokens.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Gestion des utilisateurs */}
          <TabsContent value="users" className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher utilisateurs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 w-80"
                  />
                </div>
                <Select value={usersFilter} onValueChange={setUsersFilter}>
                  <SelectTrigger className="w-48">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les utilisateurs</SelectItem>
                    <SelectItem value="active">Actifs</SelectItem>
                    <SelectItem value="inactive">Inactifs</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="admin">Administrateurs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setUserImportModalOpen(true)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Importer
                </Button>
                <Button variant="outline" onClick={refetchUsers}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Actualiser
                </Button>
                <Button onClick={() => setNewUserModalOpen(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nouvel utilisateur
                </Button>
              </div>
            </div>

            {usersLoading ? (
              <Card className="p-8">
                <div className="flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  <span>Chargement des utilisateurs...</span>
                </div>
              </Card>
            ) : usersError ? (
              <Card className="p-8">
                <div className="text-center space-y-4">
                  <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
                  <div>
                    <h3 className="font-medium text-red-600">Erreur de chargement</h3>
                    <p className="text-sm text-muted-foreground">{usersError}</p>
                  </div>
                  <Button onClick={refetchUsers} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Réessayer
                  </Button>
                </div>
              </Card>
            ) : filteredUsers.length === 0 ? (
              <Card className="p-8">
                <div className="text-center space-y-4">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                  <div>
                    <h3 className="font-medium">Aucun utilisateur trouvé</h3>
                    <p className="text-sm text-muted-foreground">
                      {searchTerm || usersFilter !== 'all' 
                        ? 'Essayez de modifier vos critères de recherche.'
                        : 'Aucun utilisateur enregistré pour le moment.'
                      }
                    </p>
                  </div>
                  <Button onClick={() => setNewUserModalOpen(true)}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Créer le premier utilisateur
                  </Button>
                </div>
              </Card>
            ) : (
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0}
                          onCheckedChange={handleSelectAllUsers}
                        />
                      </TableHead>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Abonnement</TableHead>
                      <TableHead>Jetons</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow 
                        key={user.id}
                        className={selectedUserIds.includes(user.id) ? 'bg-blue-50 border-blue-200' : ''}
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedUserIds.includes(user.id)}
                            onCheckedChange={(checked) => handleSelectUser(user.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={user.avatar} alt={user.name} />
                              <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium flex items-center gap-2">
                                {user.name}
                                {user.role === 'admin' && (
                                  <Badge className="text-xs bg-red-500">Admin</Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-xs ${
                            user.role === 'admin' ? 'bg-red-500 text-white' : 'bg-gray-500 text-white'
                          }`}>
                            {user.role === 'admin' ? 'Admin' : 'Utilisateur'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-xs border ${getStatusColor(user.status)}`}>
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.subscriptionType === 'premium' ? 'default' : 'secondary'} className="text-xs">
                            {user.subscriptionType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Coins className="w-4 h-4 text-yellow-600" />
                            <span>{user.tokens.toLocaleString()}</span>
                          </div>
                        </TableCell>
                        <TableCell>{user.createdAt}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewUser(user)}>
                                <Eye className="w-4 h-4 mr-2" />
                                Voir détails
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditUser(user)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Modifier
                              </DropdownMenuItem>
                              {user.status === 'active' ? (
                                <DropdownMenuItem onClick={() => handleUserAction(user.id, 'suspend')}>
                                  <UserX className="w-4 h-4 mr-2" />
                                  Suspendre
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleUserAction(user.id, 'activate')}>
                                  <UserCheck className="w-4 h-4 mr-2" />
                                  Activer
                                </DropdownMenuItem>
                              )}
                              {user.role !== 'admin' && (
                                <DropdownMenuItem onClick={() => handleUserAction(user.id, 'make_admin')}>
                                  <Shield className="w-4 h-4 mr-2" />
                                  Promouvoir admin
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => handleUserAction(user.id, 'delete')}>
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </TabsContent>

          {/* Gestion des commandes */}
          <TabsContent value="orders" className="flex-1 space-y-4">
            {ordersLoading ? (
              <Card className="p-8">
                <div className="flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  <span>Chargement des commandes...</span>
                </div>
              </Card>
            ) : ordersError ? (
              <Card className="p-8">
                <div className="text-center space-y-4">
                  <AlertTriangle className="w-12 h-12 mx-auto text-red-500" />
                  <div>
                    <h3 className="font-medium text-red-600">Erreur de chargement</h3>
                    <p className="text-sm text-muted-foreground">{ordersError}</p>
                  </div>
                  <Button onClick={refetchOrders} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Réessayer
                  </Button>
                </div>
              </Card>
            ) : orders.length === 0 ? (
              <Card className="p-8">
                <div className="text-center space-y-4">
                  <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                  <div>
                    <h3 className="font-medium">Aucune commande</h3>
                    <p className="text-sm text-muted-foreground">
                      Les commandes apparaîtront ici une fois que les utilisateurs commenceront à acheter des abonnements ou des jetons.
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
                    💡 <strong>Info :</strong> Actuellement {users.length} utilisateur(s) dans la base, aucune commande enregistrée.
                  </div>
                </div>
              </Card>
            ) : (
              <AdminPageOrdersSection
                orders={orders}
                searchTerm={searchTerm}
                onSearchTermChange={setSearchTerm}
                ordersFilter={ordersFilter}
                onOrdersFilterChange={setOrdersFilter}
                orderTypeFilter={orderTypeFilter}
                onOrderTypeFilterChange={setOrderTypeFilter}
                orderPaymentFilter={orderPaymentFilter}
                onOrderPaymentFilterChange={setOrderPaymentFilter}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                ordersPerPage={ordersPerPage}
                onEditOrder={handleEditOrder}
                onViewInvoice={handleViewInvoice}
                onExportOrders={handleExportOrders}
                selectedOrderIds={selectedOrderIds}
                onSelectOrder={handleSelectOrder}
                onSelectAllOrders={handleSelectAllOrders}
                onClearSelection={() => setSelectedOrderIds([])}
                onBulkMarkPaid={(ids) => handleBulkAction('mark_paid', ids)}
                onBulkMarkCompleted={(ids) => handleBulkAction('mark_completed', ids)}
                onBulkMarkCancelled={(ids) => handleBulkAction('mark_cancelled', ids)}
                onBulkDelete={(ids) => handleBulkAction('delete', ids)}
                onBulkExport={(ids) => handleBulkAction('export', ids)}
              />
            )}
          </TabsContent>

          {/* Gestion de la tarification */}
          <TabsContent value="pricing" className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Abonnement Premium</CardTitle>
                  <CardDescription>
                    Configuration des prix et fonctionnalités de l'abonnement mensuel
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="monthly-price">Prix mensuel (DA)</Label>
                      <Input
                        id="monthly-price"
                        type="number"
                        value={pricingSettings.subscription.monthlyPrice}
                        onChange={(e) => setPricingSettings(prev => ({
                          ...prev,
                          subscription: {
                            ...prev.subscription,
                            monthlyPrice: parseInt(e.target.value) || 0
                          }
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="monthly-tokens">Jetons inclus</Label>
                      <Input
                        id="monthly-tokens"
                        type="number"
                        value={pricingSettings.subscription.monthlyTokens}
                        onChange={(e) => setPricingSettings(prev => ({
                          ...prev,
                          subscription: {
                            ...prev.subscription,
                            monthlyTokens: parseInt(e.target.value) || 0
                          }
                        }))}
                      />
                    </div>
                  </div>
                  <Button onClick={() => handleSaveSettings('pricing')}>
                    <Save className="w-4 h-4 mr-2" />
                    Sauvegarder Abonnement
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Jetons Supplémentaires</CardTitle>
                  <CardDescription>
                    Prix des jetons à l'achat séparé
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="token-price">Prix par million de jetons (DA)</Label>
                    <Input
                      id="token-price"
                      type="number"
                      value={pricingSettings.tokens.pricePerMillion}
                      onChange={(e) => setPricingSettings(prev => ({
                        ...prev,
                        tokens: {
                          ...prev.tokens,
                          pricePerMillion: parseInt(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                  <Button onClick={() => handleSaveSettings('pricing')}>
                    <Save className="w-4 h-4 mr-2" />
                    Sauvegarder Jetons
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Remises Automatiques</CardTitle>
                <CardDescription>
                  Configuration des remises pour abonnements et achats de jetons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Remises par Durée d'Abonnement
                      </h4>
                      <div className="space-y-2">
                        {pricingSettings.discounts.filter(d => d.threshold <= 12).map((discount, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <Badge variant="outline">{discount.threshold} mois</Badge>
                            <span>→ {discount.percentage}% de remise</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Coins className="w-4 h-4" />
                        Remises par Volume de Jetons
                      </h4>
                      <div className="space-y-2">
                        {pricingSettings.discounts.filter(d => d.threshold > 12).map((discount, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <Badge variant="outline">{(discount.threshold / 1000000).toFixed(0)}M jetons</Badge>
                            <span>→ {discount.percentage}% de remise</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Percent className="w-4 h-4" />
                      <Label htmlFor="vat-enabled">TVA activée ({pricingSettings.vat.rate}%)</Label>
                    </div>
                    <Switch
                      id="vat-enabled"
                      checked={pricingSettings.vat.enabled}
                      onCheckedChange={(enabled) => setPricingSettings(prev => ({
                        ...prev,
                        vat: { ...prev.vat, enabled }
                      }))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Gestion des LLM */}
          <TabsContent value="llm" className="flex-1">
            <LLMManagement
              llmSettings={llmSettings}
              setLlmSettings={setLlmSettings}
              onSave={handleSaveLLMSettings}
            />
          </TabsContent>

          {/* Paramètres généraux */}
          <TabsContent value="settings" className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Paramètres du Site</CardTitle>
                  <CardDescription>
                    Configuration générale de l'application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="site-name">Nom du site</Label>
                    <Input
                      id="site-name"
                      value={siteSettings.siteName}
                      onChange={(e) => setSiteSettings(prev => ({ ...prev, siteName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="site-description">Description</Label>
                    <Textarea
                      id="site-description"
                      value={siteSettings.siteDescription}
                      onChange={(e) => setSiteSettings(prev => ({ ...prev, siteDescription: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="support-email">Email de support</Label>
                    <Input
                      id="support-email"
                      type="email"
                      value={siteSettings.supportEmail}
                      onChange={(e) => setSiteSettings(prev => ({ ...prev, supportEmail: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="maintenance-mode">Mode maintenance</Label>
                    <Switch
                      id="maintenance-mode"
                      checked={siteSettings.maintenanceMode}
                      onCheckedChange={(checked) => setSiteSettings(prev => ({ ...prev, maintenanceMode: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="registration-enabled">Inscription activée</Label>
                    <Switch
                      id="registration-enabled"
                      checked={siteSettings.registrationEnabled}
                      onCheckedChange={(checked) => setSiteSettings(prev => ({ ...prev, registrationEnabled: checked }))}
                    />
                  </div>
                  <Button onClick={() => handleSaveSettings('site')}>
                    <Save className="w-4 h-4 mr-2" />
                    Sauvegarder
                  </Button>
                </CardContent>
              </Card>

              <FreeTrialSettings />
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />

      {/* Modales */}
      <NewUserModal
        open={newUserModalOpen}
        onOpenChange={setNewUserModalOpen}
        onSave={(newUser) => {
          console.log('Nouvel utilisateur:', newUser);
          refetchUsers();
        }}
      />

      <UserEditModal
        open={userEditModalOpen}
        onOpenChange={setUserEditModalOpen}
        user={selectedUser}
        onSave={(updatedUser) => {
          console.log('Utilisateur modifié:', updatedUser);
          refetchUsers();
          setSelectedUser(null);
        }}
      />

      <UserDetailModal
        open={userDetailModalOpen}
        onOpenChange={setUserDetailModalOpen}
        user={selectedUser}
        onEdit={(user) => {
          setUserDetailModalOpen(false);
          setSelectedUser(user);
          setUserEditModalOpen(true);
        }}
      />

      <OrderEditModal
        open={orderEditModalOpen}
        onOpenChange={setOrderEditModalOpen}
        order={selectedOrder}
        onSave={(updatedOrder) => {
          console.log('Commande modifiée:', updatedOrder);
          refetchOrders();
          setSelectedOrder(null);
        }}
      />

      <OrderInvoiceModal
        open={orderInvoiceModalOpen}
        onOpenChange={setOrderInvoiceModalOpen}
        order={selectedOrder}
      />

      <UserImportModal
        open={userImportModalOpen}
        onOpenChange={setUserImportModalOpen}
        onImport={(importedUsers) => {
          console.log('Utilisateurs importés:', importedUsers);
          refetchUsers();
        }}
      />

      <EmailUserModal
        open={emailUserModalOpen}
        onOpenChange={setEmailUserModalOpen}
        selectedUsers={users.filter(u => selectedUserIds.includes(u.id))}
        onSendEmail={(emailData) => {
          console.log('Email envoyé:', emailData);
          toast.success(`Email envoyé à ${emailData.to.length} destinataire(s)`);
        }}
      />
    </div>
  );
}