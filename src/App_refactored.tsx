import React, { useState, useRef } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card } from './components/ui/card';
import { Separator } from './components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { ScrollArea } from './components/ui/scroll-area';
import { Checkbox } from './components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from './components/ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './components/ui/dropdown-menu';
import MarkdownToolbar from './components/MarkdownToolbar';
import MarkdownPreview from './components/MarkdownPreview';
import SaveFormatDialog from './components/SaveFormatDialog';
import ChatCopyControls from './components/ChatCopyControls';
import ChatInputControls from './components/ChatInputControls';
import LoadFromUrlDialog from './components/LoadFromUrlDialog';
import { InvoiceDetailModal } from './components/modals/InvoiceDetailModal';
import { PricingPage } from './components/PricingPage';
import { AdminPage } from './components/AdminPage';
import { HomePage } from './components/HomePage';
import { SimpleAuthPage } from './components/SimpleAuthPage';
import { MisanHeader } from './components/MisanHeader';
import { Footer } from './components/Footer';
import { ModalsContainer } from './components/ModalsContainer';
import { UserAlerts } from './components/UserAlerts';

// Imports des utilitaires refactorisés
import { createAIAgents, createLLMModels } from './constants/aiConfig';
import { generateUserAlerts } from './utils/alertUtils';
import { getSubscriptionExpiryInfo } from './utils/subscriptionUtils';
import { checkUserAccess } from './utils/accessControl';
import {
  handleCopyToEditor,
  handleFileLoadedFromUrl,
  handleFileLoadedToChat,
  handleNewDocument,
  handleOpenFile,
  handleInsertFile,
  saveWithFormat,
  handleLanguageChange,
  handleFullPathChange,
  insertMarkdown
} from './utils/documentUtils';
import {
  handleSendMessage,
  handleAgentChange,
  handleLLMToggle,
  handleClearChat
} from './utils/chatUtils';
import {
  createCartItem,
  updateCartItem,
  createOrder,
  calculateOrderSummary
} from './utils/orderUtils';
import { initializeMisanDatabase } from './utils/supabase/init-database';
import { resetMisanDatabase } from './utils/supabase/reset-database';

import {
  ChatMessage,
  DocumentState,
  AIAgentType,
  LLMType,
  UserInfo,
  Invoice,
  CartItem,
  Order,
  PaymentMethod,
  Address,
  LanguageCode
} from './types';
import {
  languages,
  MOCK_USER_INFO,
  MOCK_INVOICES,
  MOCK_ADDRESSES
} from './constants/config';
import { translations } from './locales/translations';
import {
  FolderOpen,
  FileText,
  Copy,
  Upload,
  Languages,
  Download,
  Info,
  Sparkles,
  Eye,
  Edit,
  Trash2,
  Globe,
  File,
  FolderIcon,
  Mic,
  Bot,
  CheckCircle,
  BookOpen,
  BrainCircuit,
  Zap,
  ChevronDown,
  Settings,
  Cpu,
  Brain,
  Home
} from 'lucide-react';
import { toast } from 'sonner';

export default function App() {
  // États d'authentification
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUser, setAuthUser] = useState<any>(null);
  const [authAccess, setAuthAccess] = useState<any>(null);
  const [authAlerts, setAuthAlerts] = useState<any[]>([]);
  const [isInitializingDB, setIsInitializingDB] = useState(false);
  const [userAlerts, setUserAlerts] = useState<any[]>([]);

  // États du chat et de l'IA
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [currentAgent, setCurrentAgent] = useState<AIAgentType>('conversation');
  const [selectedLLMs, setSelectedLLMs] = useState<LLMType[]>(['gpt4']);
  const [llmSelectorOpen, setLlmSelectorOpen] = useState(false);

  // États du document
  const [document, setDocument] = useState<DocumentState>({
    content: '',
    filename: 'nouveau_document.txt',
    fullPath: 'nouveau_document.txt',
    language: 'fr',
    isModified: false
  });
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

  // États de navigation
  const [currentPage, setCurrentPage] = useState<'home' | 'main' | 'pricing' | 'admin' | 'auth'>('home');

  // États des modales
  const [saveAsDialogOpen, setSaveAsDialogOpen] = useState(false);
  const [saveAsFilename, setSaveAsFilename] = useState('');
  const [loadFromUrlDialogOpen, setLoadFromUrlDialogOpen] = useState(false);
  const [accountInfoOpen, setAccountInfoOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [addressesOpen, setAddressesOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoiceDetailOpen, setInvoiceDetailOpen] = useState(false);

  // États du commerce
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [orderCompleteOpen, setOrderCompleteOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('card_cib');

  // Références
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const insertFileInputRef = useRef<HTMLInputElement>(null);

  // Données utilisateur
  const [userInfo, setUserInfo] = useState<UserInfo>(MOCK_USER_INFO);
  const [invoices] = useState<Invoice[]>(MOCK_INVOICES as any);
  const [personalAddress, setPersonalAddress] = useState<Address>(MOCK_ADDRESSES.personal);
  const [billingAddress, setBillingAddress] = useState<Address>(MOCK_ADDRESSES.billing);
  const [siteLanguage, setSiteLanguage] = useState<LanguageCode>('fr');
  const [chatLanguage, setChatLanguage] = useState<LanguageCode>('fr');

  // Configuration dérivée
  const t = translations[siteLanguage];
  const aiAgents = createAIAgents(t);
  const llmModels = createLLMModels(t);
  const activeAgent = aiAgents[currentAgent];
  const AgentIcon = activeAgent.icon;
  const subscriptionInfo = getSubscriptionExpiryInfo(userInfo) || undefined;

  // Fonctions de gestion du panier
  const addToCart = (item: any) => {
    const cartItem = createCartItem(item);
    setCart(prev => {
      const existingIndex = prev.findIndex(cartItem => cartItem.id === item.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = updateCartItem(updated[existingIndex], updated[existingIndex].quantity + 1);
        return updated;
      }
      return [...prev, cartItem];
    });
    toast.success(`${item.name} ajouté au panier`);
  };

  const updateCartItemQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(prev => prev.map(item => 
      item.id === id ? updateCartItem(item, quantity) : item
    ));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
    toast.success('Article retiré du panier');
  };

  const processOrder = (orderData: any) => {
    const order = createOrder(cart, orderData, userInfo);
    setCurrentOrder(order);
    setCart([]);
    setCheckoutOpen(false);
    setPaymentOpen(false);
    setOrderCompleteOpen(true);
    toast.success('Commande traitée avec succès !');
  };

  // Fonctions wrapper pour les handlers
  const wrappedHandlers = {
    // Document handlers
    handleCopyToEditor: (content: string) => 
      handleCopyToEditor(textareaRef, document, setDocument, content, t),
    
    handleNewDocument: () => 
      handleNewDocument(setDocument, setViewMode, document, t),
    
    handleOpenFile: (event: React.ChangeEvent<HTMLInputElement>) =>
      handleOpenFile(setDocument, setViewMode, event, t),
    
    handleInsertFile: (event: React.ChangeEvent<HTMLInputElement>) =>
      handleInsertFile(wrappedHandlers.handleCopyToEditor, event),
    
    handleFileLoadedFromUrl: (content: string, url: string) =>
      handleFileLoadedFromUrl(setDocument, setViewMode, content, url, t),
    
    handleFileLoadedToChat: (content: string, filename: string) =>
      handleFileLoadedToChat(setChatMessages, content, filename),
    
    handleLanguageChange: (newLanguage: LanguageCode) =>
      handleLanguageChange(textareaRef, setDocument, newLanguage),
    
    handleFullPathChange: (newPath: string) =>
      handleFullPathChange(setDocument, newPath),
    
    insertMarkdown: (markdown: string) =>
      insertMarkdown(textareaRef, document, setDocument, markdown, '', ''),
    
    // Chat handlers
    handleSendMessage: () =>
      handleSendMessage(chatInput, setChatInput, setChatMessages, selectedLLMs, currentAgent, llmModels, t, userInfo),
    
    handleAgentChange: (newAgent: AIAgentType) =>
      handleAgentChange(newAgent, setCurrentAgent, aiAgents, t),
    
    handleLLMToggle: (llmId: LLMType) =>
      handleLLMToggle(llmId, selectedLLMs, setSelectedLLMs, llmModels, t),
    
    handleClearChat: () =>
      handleClearChat(setChatMessages, t),
    
    // Commerce handlers
    addToCart,
    
    updateCartItemQuantity,
    
    removeFromCart,
    
    processOrder
  };

  // Génération des alertes utilisateur
  React.useEffect(() => {
    if (isAuthenticated && userInfo) {
      const alerts = generateUserAlerts(userInfo, setCurrentPage, setStoreOpen);
      setUserAlerts(alerts);
    } else {
      setUserAlerts([]);
    }
  }, [isAuthenticated, userInfo]);

  // Vérifier l'accès utilisateur et afficher des alertes si nécessaire
  React.useEffect(() => {
    if (isAuthenticated && userInfo && userInfo.role !== 'admin') {
      const accessCheck = checkUserAccess(userInfo);
      
      if (!accessCheck.canAccessAI) {
        const accessAlert = {
          id: 'access_restricted',
          type: 'subscription_expired' as const,
          title: 'Accès IA restreint',
          message: accessCheck.reason || 'Votre accès aux fonctionnalités IA est actuellement restreint.',
          action: accessCheck.upgradeRequired ? {
            label: 'Voir les tarifs',
            onClick: () => setCurrentPage('pricing')
          } : undefined,
          dismissible: false
        };
        
        setUserAlerts(prev => {
          const hasAccessAlert = prev.some(alert => alert.id === 'access_restricted');
          return hasAccessAlert ? prev : [accessAlert, ...prev];
        });
      }
    }
  }, [isAuthenticated, userInfo, setCurrentPage]);
  // Fonction pour dismisser une alerte
  const dismissAlert = (alertId: string) => {
    setUserAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  // Fonction de gestion du menu profil
  const handleProfileMenuClick = (action: string) => {
    switch (action) {
      case 'accountInfo':
        setAccountInfoOpen(true);
        break;
      case 'billing':
        setBillingOpen(true);
        break;
      case 'preferences':
        setPreferencesOpen(true);
        break;
      case 'buySubscription':
        setCurrentPage('pricing');
        break;
      case 'buyTokens':
        setStoreOpen(true);
        break;
      case 'admin':
        setCurrentPage('admin');
        break;
      case 'logout':
        handleLogout();
        break;
      default:
        console.log('Action de menu profil inconnue:', action);
    }
  };

  // Fonctions d'authentification et de navigation
  const checkExistingSession = async () => {
    try {
      const { misanAuth } = await import('./utils/supabase/auth');
      const result = await misanAuth.checkSession();

      if (result && result.success && result.user) {
        setAuthUser(result.user);
        setAuthAccess(result.access);
        setAuthAlerts(result.alerts || []);
        setUserInfo({
          ...result.user,
          tokens: result.user.tokens_balance || 0
        });
        setIsAuthenticated(true);
        setCurrentPage('home');
        toast.success(`Bienvenue ${result.user.name} !`);
      }
    } catch (error) {
      console.log('Aucune session active, affichage de la page d\'authentification');
    }
  };

  const handleInitializeDatabase = async () => {
    setIsInitializingDB(true);
    try {
      const result = await initializeMisanDatabase();
      if (result.success) {
        toast.success('Base de données initialisée avec succès !');
      } else {
        toast.error(result.error || 'Erreur lors de l\'initialisation');
      }
    } catch (error) {
      console.error('Erreur initialisation:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setIsInitializingDB(false);
    }
  };

  const handleResetDatabase = async () => {
    setIsInitializingDB(true);
    try {
      const result = await resetMisanDatabase();
      if (result.success) {
        toast.success('🔥 Base de données complètement réinitialisée !');
      } else {
        toast.error(result.error || 'Erreur lors de la réinitialisation');
      }
    } catch (error) {
      console.error('❌ Erreur réinitialisation:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setIsInitializingDB(false);
    }
  };

  const handleAuthSuccess = (authResult: any) => {
    setAuthUser(authResult.user);
    setAuthAccess(authResult.access);
    setAuthAlerts(authResult.alerts || []);
    setUserInfo({
      ...authResult.user,
      tokens: authResult.user.tokens_balance || 0
    });
    setIsAuthenticated(true);
    setCurrentPage('home');
    toast.success(`Bienvenue ${authResult.user.name} !`);
  };

  const handleLogout = async () => {
    try {
      const { misanAuth } = await import('./utils/supabase/auth');
      await misanAuth.signOut();
      setIsAuthenticated(false);
      setAuthUser(null);
      setAuthAccess(null);
      setAuthAlerts([]);
      setUserInfo(MOCK_USER_INFO);
      setCurrentPage('home');
      toast.success('Déconnexion réussie');
    } catch (error) {
      console.error('Erreur déconnexion:', error);
      toast.error('Erreur lors de la déconnexion');
    }
  };

  const handleLogin = () => setCurrentPage('auth');
  const handleStartFreeAccess = () => {
    if (isAuthenticated) {
      setCurrentPage('main');
      toast.success('Accès à l\'Assistant IA accordé !');
    } else {
      setCurrentPage('auth');
      toast.info('Connectez-vous ou créez un compte pour accéder gratuitement à Misan');
    }
  };

  // Fonctions de sauvegarde et de fichiers
  const handleSaveFile = () => {
    const blob = new Blob([document.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = document.filename;
    a.click();
    URL.revokeObjectURL(url);
    setDocument(prev => ({ ...prev, isModified: false }));
    toast.success(`Fichier "${document.filename}" sauvegardé`);
  };

  const handleSaveAs = () => {
    setSaveAsFilename(document.filename);
    setSaveAsDialogOpen(true);
  };

  const handleViewModeToggle = () => {
    setViewMode(prev => prev === 'edit' ? 'preview' : 'edit');
  };

  const resetFileInputs = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (insertFileInputRef.current) insertFileInputRef.current.value = '';
  };

  // Fonctions de gestion des modales profil
  const handleChangePassword = (data: any) => {
    console.log('Changement de mot de passe:', data);
    toast.success('Mot de passe mis à jour');
    setChangePasswordOpen(false);
  };

  const handleSaveAddresses = (personal: Address, billing: Address) => {
    setPersonalAddress(personal);
    setBillingAddress(billing);
    toast.success('Adresses mises à jour');
    setAddressesOpen(false);
  };

  const handleSavePreferences = (site: LanguageCode, chat: LanguageCode) => {
    setSiteLanguage(site);
    setChatLanguage(chat);
    toast.success('Préférences mises à jour');
    setPreferencesOpen(false);
  };

  const handleSaveAccountInfo = (info: any) => {
    setUserInfo(prev => ({ ...prev, ...info }));
    toast.success('Informations du compte mises à jour');
    setAccountInfoOpen(false);
  };

  // Vérifier la session au chargement
  React.useEffect(() => {
    checkExistingSession();
  }, []);

  // Configuration des props du header (doit être défini avant les returns conditionnels)
  const headerProps = {
    currentPage,
    isAuthenticated,
    userInfo,
    siteLanguage,
    subscriptionInfo,
    cartLength: cart.length,
    onNavigateHome: () => setCurrentPage('home'),
    onNavigateMain: () => setCurrentPage('main'),
    onNavigatePricing: () => setCurrentPage('pricing'),
    onLogin: handleLogin,
    onProfileMenuClick: handleProfileMenuClick,
    onSetCartOpen: setCartOpen
  };

  // Si on est sur la page d'authentification et pas connecté, afficher l'auth
  if (!isAuthenticated && currentPage === 'auth') {
    return (
      <>
        <MisanHeader {...headerProps} />
        <HomePage
          userInfo={userInfo}
          isAuthenticated={isAuthenticated}
          cartLength={cart.length}
          onProfileMenuClick={handleProfileMenuClick}
          onStartChat={() => setCurrentPage('main')}
          onNavigateToApp={() => setCurrentPage('main')}
          onNavigateToPricing={() => setCurrentPage('pricing')}
          onStartFreeAccess={handleStartFreeAccess}
          onSetCartOpen={setCartOpen}
          t={t}
        />
        <Footer />
        
        {/* Modal d'authentification */}
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <SimpleAuthPage
              onSuccess={handleAuthSuccess}
              onInitializeDatabase={handleInitializeDatabase}
              onResetDatabase={handleResetDatabase}
              isInitializingDB={isInitializingDB}
            />
          </div>
        </div>
      </>
    );
  }

  // Rendu conditionnel des pages
  if (currentPage === 'pricing') {
    return (
      <>
        <MisanHeader {...headerProps} />
        <PricingPage
          addToCart={wrappedHandlers.addToCart}
          setUserInfo={setUserInfo}
          setStoreOpen={setStoreOpen}
          setCartOpen={setCartOpen}
          cartLength={cart.length}
          userInfo={userInfo}
          onBackToMain={() => setCurrentPage('home')}
          onProfileMenuClick={handleProfileMenuClick}
          // Props pour les modales
          cartOpen={cartOpen}
          checkoutOpen={checkoutOpen}
          setCheckoutOpen={setCheckoutOpen}
          paymentOpen={paymentOpen}
          setPaymentOpen={setPaymentOpen}
          orderCompleteOpen={orderCompleteOpen}
          setOrderCompleteOpen={setOrderCompleteOpen}
          storeOpen={storeOpen}
          cart={cart}
          currentOrder={currentOrder}
          selectedPaymentMethod={selectedPaymentMethod}
          setSelectedPaymentMethod={setSelectedPaymentMethod}
          updateCartItemQuantity={wrappedHandlers.updateCartItemQuantity}
          removeFromCart={wrappedHandlers.removeFromCart}
          processOrder={wrappedHandlers.processOrder}
          changePasswordOpen={changePasswordOpen}
          setChangePasswordOpen={setChangePasswordOpen}
          addressesOpen={addressesOpen}
          setAddressesOpen={setAddressesOpen}
          preferencesOpen={preferencesOpen}
          setPreferencesOpen={setPreferencesOpen}
          accountInfoOpen={accountInfoOpen}
          setAccountInfoOpen={setAccountInfoOpen}
          personalAddress={personalAddress}
          setPersonalAddress={setPersonalAddress}
          billingAddress={billingAddress}
          setBillingAddress={setBillingAddress}
          siteLanguage={siteLanguage}
          setSiteLanguage={setSiteLanguage}
          chatLanguage={chatLanguage}
          setChatLanguage={setChatLanguage}
          handleChangePassword={handleChangePassword}
          handleSaveAddresses={handleSaveAddresses}
          handleSavePreferences={handleSavePreferences}
          handleSaveAccountInfo={handleSaveAccountInfo}
          t={t}
        />
      </>
    );
  }

  if (currentPage === 'auth') {
    return (
      <>
        <MisanHeader 
          {...headerProps}
          showReturnButton
          headerTitle="Misan"
        />
        <SimpleAuthPage
          onSuccess={handleAuthSuccess}
          onInitializeDatabase={handleInitializeDatabase}
          onResetDatabase={handleResetDatabase}
          isInitializingDB={isInitializingDB}
        />
      </>
    );
  }

  if (currentPage === 'admin') {
    return (
      <AdminPage
        onBackToMain={() => setCurrentPage('home')}
        userInfo={userInfo}
        onProfileMenuClick={handleProfileMenuClick}
      />
    );
  }

  if (currentPage === 'home') {
    return (
      <>
        <MisanHeader {...headerProps} />
        <HomePage
          userInfo={userInfo}
          isAuthenticated={isAuthenticated}
          cartLength={cart.length}
          onProfileMenuClick={handleProfileMenuClick}
          onStartChat={() => setCurrentPage('main')}
          onNavigateToApp={() => setCurrentPage('main')}
          onNavigateToPricing={() => setCurrentPage('pricing')}
          onStartFreeAccess={handleStartFreeAccess}
          onSetCartOpen={setCartOpen}
          t={t}
        />
        <Footer />
        <ModalsContainer
          changePasswordOpen={changePasswordOpen}
          setChangePasswordOpen={setChangePasswordOpen}
          addressesOpen={addressesOpen}
          setAddressesOpen={setAddressesOpen}
          preferencesOpen={preferencesOpen}
          setPreferencesOpen={setPreferencesOpen}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          checkoutOpen={checkoutOpen}
          setCheckoutOpen={setCheckoutOpen}
          paymentOpen={paymentOpen}
          setPaymentOpen={setPaymentOpen}
          orderCompleteOpen={orderCompleteOpen}
          setOrderCompleteOpen={setOrderCompleteOpen}
          storeOpen={storeOpen}
          setStoreOpen={setStoreOpen}
          accountInfoOpen={accountInfoOpen}
          setAccountInfoOpen={setAccountInfoOpen}
          personalAddress={personalAddress}
          setPersonalAddress={setPersonalAddress}
          billingAddress={billingAddress}
          setBillingAddress={setBillingAddress}
          siteLanguage={siteLanguage}
          setSiteLanguage={setSiteLanguage}
          chatLanguage={chatLanguage}
          setChatLanguage={setChatLanguage}
          cart={cart}
          userInfo={userInfo}
          setUserInfo={setUserInfo}
          currentOrder={currentOrder}
          selectedPaymentMethod={selectedPaymentMethod}
          setSelectedPaymentMethod={setSelectedPaymentMethod}
          handleChangePassword={handleChangePassword}
          handleSaveAddresses={handleSaveAddresses}
          handleSavePreferences={handleSavePreferences}
          handleSaveAccountInfo={handleSaveAccountInfo}
          updateCartItemQuantity={wrappedHandlers.updateCartItemQuantity}
          removeFromCart={wrappedHandlers.removeFromCart}
          processOrder={wrappedHandlers.processOrder}
          addToCart={wrappedHandlers.addToCart}
          t={t}
        />
      </>
    );
  }

  // Page principale (Assistant IA) - Nécessite une authentification
  if (currentPage === 'main') {
    if (!isAuthenticated) {
      // Rediriger vers l'authentification si pas connecté
      setCurrentPage('auth');
      toast.info('Connectez-vous pour accéder à l\'Assistant IA');
      return null;
    }

    // Vérifier l'accès IA
    const accessCheck = checkUserAccess(userInfo);
    if (!accessCheck.canAccessAI && userInfo.role !== 'admin') {
      toast.error('Accès IA restreint. Vérifiez votre abonnement et vos jetons.');
      setCurrentPage('home');
      return null;
    }

    return (
      <div className="h-screen flex flex-col bg-background">
        <MisanHeader {...headerProps} />

        {/* Alertes utilisateur */}
        {userAlerts.length > 0 && (
          <UserAlerts
            alerts={userAlerts}
            onDismiss={dismissAlert}
            userInfo={userInfo}
          />
        )}

        {/* Contenu principal */}
        <div className="flex-1 flex bg-background">
          {/* Panel Chatbot */}
          <div className="w-1/2 flex flex-col border-r border-border">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <AgentIcon className={`w-5 h-5 ${activeAgent.color}`} />
                  <h2>{t.chatTitle}</h2>
                  {chatMessages.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {chatMessages.length}
                    </Badge>
                  )}
                  
                  {/* Indicateur d'accès */}
                  {(() => {
                    const accessCheck = checkUserAccess(userInfo);
                    return !accessCheck.canAccessAI && userInfo.role !== 'admin' ? (
                      <Badge variant="destructive" className="text-xs">
                        Accès restreint
                      </Badge>
                    ) : null;
                  })()}
                </div>
                
                {chatMessages.length > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={wrappedHandlers.handleClearChat}
                    className="h-7 px-2"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    {t.clearChat}
                  </Button>
                )}
              </div>
              
              <div className="flex gap-2 mb-3">
                <Select value={currentAgent} onValueChange={wrappedHandlers.handleAgentChange}>
                  <SelectTrigger className="flex-1">
                    <Bot className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(aiAgents).map(([id, agent]) => {
                      const IconComponent = agent.icon;
                      return (
                        <SelectItem key={id} value={id}>
                          <div className="flex items-center gap-2">
                            <IconComponent className={`w-4 h-4 ${agent.color}`} />
                            <div className="flex flex-col">
                              <span className="font-medium">{agent.name}</span>
                              <span className="text-xs text-muted-foreground">{agent.description}</span>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                <Popover open={llmSelectorOpen} onValueChange={setLlmSelectorOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4" />
                        <span className="truncate">
                          {selectedLLMs.length === 0 
                            ? t.selectLLM
                            : selectedLLMs.length === 1 
                              ? llmModels[selectedLLMs[0]].name
                              : `${selectedLLMs.length} modèles`
                          }
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-0">
                    <div className="p-4">
                      <h4 className="font-medium mb-3">{t.selectLLMPrompt}</h4>
                      <div className="space-y-3">
                        {Object.entries(llmModels).map(([id, model]) => (
                          <div key={id} className="flex items-start gap-3">
                            <Checkbox
                              id={id}
                              checked={selectedLLMs.includes(id as LLMType)}
                              onCheckedChange={() => wrappedHandlers.handleLLMToggle(id as LLMType)}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <label 
                                  htmlFor={id} 
                                  className={`font-medium cursor-pointer ${model.color}`}
                                >
                                  {model.name}
                                </label>
                                {model.isPremium && (
                                  <Badge variant="outline" className="text-xs">
                                    {t.premium}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {model.provider} • {model.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={`text-xs ${activeAgent.color}`}>
                  <AgentIcon className="w-3 h-3 mr-1" />
                  {activeAgent.name}
                </Badge>
                
                {selectedLLMs.map(llmId => (
                  <Badge key={llmId} variant="secondary" className={`text-xs ${llmModels[llmId].color}`}>
                    <Brain className="w-3 h-3 mr-1" />
                    {llmModels[llmId].name}
                  </Badge>
                ))}
              </div>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              {chatMessages.length > 0 ? (
                <ChatCopyControls
                  messages={chatMessages}
                  onCopyToEditor={wrappedHandlers.handleCopyToEditor}
                  language={document.language}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <AgentIcon className={`w-12 h-12 mx-auto mb-4 opacity-50 ${activeAgent.color}`} />
                    <h3 className="font-medium mb-2">{activeAgent.name}</h3>
                    <p className="text-sm mb-2">{activeAgent.description}</p>
                    {selectedLLMs.length > 0 && (
                      <div className="flex items-center gap-1 justify-center mb-4">
                        <Brain className="w-4 h-4" />
                        <span className="text-xs">
                          {selectedLLMs.map(llm => llmModels[llm].name).join(', ')}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-col gap-2 text-xs">
                      <div className="flex items-center gap-2 justify-center">
                        <File className="w-3 h-3" />
                        <span>Ajoutez des références de fichiers</span>
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        <Globe className="w-3 h-3" />
                        <span>Incluez des URLs dans vos prompts</span>
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        <Download className="w-3 h-3" />
                        <span>Chargez des fichiers depuis internet</span>
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        <Mic className="w-3 h-3" />
                        <span>Utilisez la saisie vocale</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>

            <div className="p-4 border-t border-border">
              <ChatInputControls
                value={chatInput}
                onChange={setChatInput}
                onSend={wrappedHandlers.handleSendMessage}
                onFileLoadedToChat={wrappedHandlers.handleFileLoadedToChat}
                language={document.language}
                dir={languages[document.language].dir}
                placeholder={t.typeMessage}
              />
            </div>
          </div>

          {/* Panel Éditeur */}
          <div className="w-1/2 flex flex-col">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <h2 className="text-blue-600">{t.documentTitle}</h2>
                  <div className="flex items-center gap-1 text-blue-600">
                    <Info className="w-4 h-4" />
                    <span className="text-xs">{t.markdownSupport}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleViewModeToggle}
                    variant={viewMode === 'preview' ? 'default' : 'outline'}
                    size="sm"
                    className="transition-all"
                  >
                    {viewMode === 'edit' ? (
                      <>
                        <Eye className="w-4 h-4 mr-1" />
                        {t.switchToPreview}
                      </>
                    ) : (
                      <>
                        <Edit className="w-4 h-4 mr-1" />
                        {t.switchToEdit}
                      </>
                    )}
                  </Button>
                  
                  <Select 
                    value={document.language} 
                    onValueChange={wrappedHandlers.handleLanguageChange}
                  >
                    <SelectTrigger className="w-40">
                      <Languages className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(languages).map(([code, lang]) => (
                        <SelectItem key={code} value={code}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 relative">
                  <Input
                    value={document.fullPath}
                    onChange={(e) => wrappedHandlers.handleFullPathChange(e.target.value)}
                    className="pl-8"
                    placeholder={t.fullPath}
                    dir={languages[document.language].dir}
                  />
                  <FolderIcon className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>
                {document.isModified && (
                  <Badge variant="secondary">*</Badge>
                )}
                <Badge variant={viewMode === 'edit' ? 'secondary' : 'default'} className="text-xs">
                  {viewMode === 'edit' ? t.editMode : t.previewMode}
                </Badge>
              </div>

              <div className="flex gap-2 flex-wrap">
                <Button 
                  onClick={wrappedHandlers.handleNewDocument} 
                  variant="outline" 
                  size="sm"
                >
                  <FileText className="w-4 h-4 mr-1" />
                  {t.newDocument}
                </Button>
                
                <Button 
                  onClick={() => {
                    resetFileInputs();
                    fileInputRef.current?.click();
                  }} 
                  variant="outline" 
                  size="sm"
                >
                  <FolderOpen className="w-4 h-4 mr-1" />
                  {t.openFile}
                </Button>

                <Button 
                  onClick={() => setLoadFromUrlDialogOpen(true)} 
                  variant="outline" 
                  size="sm"
                >
                  <Globe className="w-4 h-4 mr-1" />
                  {t.loadFromUrl}
                </Button>
                
                <Button onClick={handleSaveFile} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-1" />
                  {t.saveFile}
                </Button>

                <Button onClick={handleSaveAs} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-1" />
                  {t.saveAs}
                </Button>

                <Button 
                  onClick={() => {
                    resetFileInputs();
                    insertFileInputRef.current?.click();
                  }} 
                  variant="outline" 
                  size="sm"
                >
                  <Upload className="w-4 h-4 mr-1" />
                  {t.insertFile}
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.rtf,.doc,.docx,.json"
                onChange={wrappedHandlers.handleOpenFile}
                className="hidden"
              />
              
              <input
                ref={insertFileInputRef}
                type="file"
                accept=".txt,.md,.rtf,.doc,.docx,.json"
                onChange={wrappedHandlers.handleInsertFile}
                className="hidden"
              />
            </div>

            {viewMode === 'edit' && (
              <MarkdownToolbar 
                onInsert={wrappedHandlers.insertMarkdown}
                language={document.language}
              />
            )}

            <div className="flex-1 relative">
              {viewMode === 'edit' ? (
                <div className="h-full p-4">
                  <textarea
                    ref={textareaRef}
                    value={document.content}
                    onChange={(e) => setDocument(prev => ({ ...prev, content: e.target.value, isModified: true }))}
                    className="w-full h-full resize-none border-0 focus:ring-0 bg-transparent outline-none focus:outline-none"
                    placeholder="# Mon Document\n\nCommencez à taper votre document avec le **formatage Markdown**..."
                    dir={languages[document.language].dir}
                    style={{ 
                      direction: languages[document.language].dir,
                      fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
                    }}
                  />
                </div>
              ) : (
                <MarkdownPreview 
                  content={document.content}
                  language={document.language}
                />
              )}
            </div>

            <div className="px-4 py-2 border-t border-border bg-muted/30">
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span>Caractères: {document.content.length}</span>
                  <span>Lignes: {document.content.split('\n').length}</span>
                  <span>Mode: {viewMode === 'edit' ? t.editMode : t.previewMode}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>Agent: {activeAgent.name}</span>
                  <span>•</span>
                  <span>LLM: {selectedLLMs.length === 0 ? 'Aucun' : selectedLLMs.length}</span>
                  <span>•</span>
                  <span>Langue: {languages[document.language].name}</span>
                  <span>•</span>
                  <span>Authentifié: {userInfo.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Footer />

        {/* Modales */}
        <SaveFormatDialog
          open={saveAsDialogOpen}
          onOpenChange={setSaveAsDialogOpen}
          filename={saveAsFilename}
          onFilenameChange={setSaveAsFilename}
          onSave={(filename, format) => saveWithFormat(document, setDocument, filename, format as 'txt' | 'rtf', t)}
          language={document.language}
        />

        <LoadFromUrlDialog
          open={loadFromUrlDialogOpen}
          onOpenChange={setLoadFromUrlDialogOpen}
          onFileLoaded={wrappedHandlers.handleFileLoadedFromUrl}
          language={document.language}
        />

        <InvoiceDetailModal
          open={invoiceDetailOpen}
          onOpenChange={setInvoiceDetailOpen}
          invoice={selectedInvoice}
          userInfo={userInfo}
          billingAddress={billingAddress}
          translations={t}
        />

        <ModalsContainer
          changePasswordOpen={changePasswordOpen}
          setChangePasswordOpen={setChangePasswordOpen}
          addressesOpen={addressesOpen}
          setAddressesOpen={setAddressesOpen}
          preferencesOpen={preferencesOpen}
          setPreferencesOpen={setPreferencesOpen}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          checkoutOpen={checkoutOpen}
          setCheckoutOpen={setCheckoutOpen}
          paymentOpen={paymentOpen}
          setPaymentOpen={setPaymentOpen}
          orderCompleteOpen={orderCompleteOpen}
          setOrderCompleteOpen={setOrderCompleteOpen}
          storeOpen={storeOpen}
          setStoreOpen={setStoreOpen}
          accountInfoOpen={accountInfoOpen}
          setAccountInfoOpen={setAccountInfoOpen}
          personalAddress={personalAddress}
          setPersonalAddress={setPersonalAddress}
          billingAddress={billingAddress}
          setBillingAddress={setBillingAddress}
          siteLanguage={siteLanguage}
          setSiteLanguage={setSiteLanguage}
          chatLanguage={chatLanguage}
          setChatLanguage={setChatLanguage}
          cart={cart}
          userInfo={userInfo}
          setUserInfo={setUserInfo}
          currentOrder={currentOrder}
          selectedPaymentMethod={selectedPaymentMethod}
          setSelectedPaymentMethod={setSelectedPaymentMethod}
          handleChangePassword={handleChangePassword}
          handleSaveAddresses={handleSaveAddresses}
          handleSavePreferences={handleSavePreferences}
          handleSaveAccountInfo={handleSaveAccountInfo}
          updateCartItemQuantity={wrappedHandlers.updateCartItemQuantity}
          removeFromCart={wrappedHandlers.removeFromCart}
          processOrder={wrappedHandlers.processOrder}
          addToCart={wrappedHandlers.addToCart}
          t={t}
        />
      </div>
    );
  }

  // Fallback - ne devrait jamais arriver
  return null;
}