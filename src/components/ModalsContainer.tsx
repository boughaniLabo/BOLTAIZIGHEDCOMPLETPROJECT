import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Key, 
  MapPin, 
  Settings, 
  ShoppingCart, 
  Home, 
  Building2, 
  Languages, 
  MessageSquare, 
  CreditCard, 
  CheckCircle, 
  Coins, 
  Camera, 
  User, 
  Trash2, 
  Plus, 
  Minus, 
  Calendar, 
  Zap,
  Upload,
  Shield
} from 'lucide-react';
import { CartItem, Address, UserInfo, Order, PaymentMethod, LanguageCode } from '../types';
import { calculateOrderSummary, getStatusColor } from '../utils/orderUtils';
import { languages } from '../constants/config';
import { toast } from 'sonner';

interface ModalsContainerProps {
  // États des modales
  changePasswordOpen: boolean;
  setChangePasswordOpen: (open: boolean) => void;
  addressesOpen: boolean;
  setAddressesOpen: (open: boolean) => void;
  preferencesOpen: boolean;
  setPreferencesOpen: (open: boolean) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  paymentOpen: boolean;
  setPaymentOpen: (open: boolean) => void;
  orderCompleteOpen: boolean;
  setOrderCompleteOpen: (open: boolean) => void;
  storeOpen: boolean;
  setStoreOpen: (open: boolean) => void;
  accountInfoOpen: boolean;
  setAccountInfoOpen: (open: boolean) => void;

  // Données
  personalAddress: Address;
  setPersonalAddress: (address: Address | ((prev: Address) => Address)) => void;
  billingAddress: Address;
  setBillingAddress: (address: Address | ((prev: Address) => Address)) => void;
  siteLanguage: LanguageCode;
  setSiteLanguage: (lang: LanguageCode) => void;
  chatLanguage: LanguageCode;
  setChatLanguage: (lang: LanguageCode) => void;
  cart: CartItem[];
  userInfo: UserInfo;
  setUserInfo: (user: UserInfo | ((prev: UserInfo) => UserInfo)) => void;
  currentOrder: Order | null;
  selectedPaymentMethod: PaymentMethod;
  setSelectedPaymentMethod: (method: PaymentMethod) => void;

  // Actions
  handleChangePassword: () => void;
  handleSaveAddresses: () => void;
  handleSavePreferences: () => void;
  handleSaveAccountInfo: () => void;
  updateCartItemQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  processOrder: () => void;
  addToCart: (type: 'subscription' | 'tokens', quantity: number) => void;

  // Traductions
  t: any;
}

export function ModalsContainer({
  changePasswordOpen,
  setChangePasswordOpen,
  addressesOpen,
  setAddressesOpen,
  preferencesOpen,
  setPreferencesOpen,
  cartOpen,
  setCartOpen,
  checkoutOpen,
  setCheckoutOpen,
  paymentOpen,
  setPaymentOpen,
  orderCompleteOpen,
  setOrderCompleteOpen,
  storeOpen,
  setStoreOpen,
  accountInfoOpen,
  setAccountInfoOpen,
  personalAddress,
  setPersonalAddress,
  billingAddress,
  setBillingAddress,
  siteLanguage,
  setSiteLanguage,
  chatLanguage,
  setChatLanguage,
  cart,
  userInfo,
  setUserInfo,
  currentOrder,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  handleChangePassword,
  handleSaveAddresses,
  handleSavePreferences,
  handleSaveAccountInfo,
  updateCartItemQuantity,
  removeFromCart,
  processOrder,
  addToCart,
  t
}: ModalsContainerProps) {
  const avatarInputRef = React.useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Vérifier que c'est une image
      if (!file.type.startsWith('image/')) {
        toast.error('Veuillez sélectionner un fichier image');
        return;
      }

      // Vérifier la taille du fichier (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Le fichier doit faire moins de 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setUserInfo(prev => ({
          ...prev,
          avatar: imageUrl
        }));
        toast.success('Photo de profil mise à jour !');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarChange = () => {
    // Créer un menu contextuel pour choisir entre upload et avatars prédéfinis
    const choice = confirm('Voulez-vous charger une image depuis votre ordinateur ? Cliquez sur "OK" pour charger une image ou "Annuler" pour utiliser les avatars prédéfinis.');
    
    if (choice) {
      // Ouvrir le sélecteur de fichier
      avatarInputRef.current?.click();
    } else {
      // Faire défiler les avatars prédéfinis
      const avatars = [
        'https://images.unsplash.com/photo-1585972949711-9f29eab9b8b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzcyUyMGF2YXRhciUyMGhlYWRzaG90fGVufDF8fHx8MTc1NTk4MDkwMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        'https://images.unsplash.com/photo-1739298061757-7a3339cee982?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHByb2Zlc3Npb25hbCUyMGhlYWRzaG90fGVufDF8fHx8MTc1NTg4NjUzOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        'https://images.unsplash.com/photo-1610387694365-19fafcc86d86?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBwb3J0cmFpdCUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3NTU5ODA5NTV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
      ];
      const currentIndex = avatars.indexOf(userInfo.avatar);
      const nextIndex = (currentIndex + 1) % avatars.length;
      setUserInfo(prev => ({
        ...prev,
        avatar: avatars[nextIndex]
      }));
    }
  };

  return (
    <>
      {/* Input file caché pour l'upload d'avatar */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      {/* Modale de changement de mot de passe */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              {t.changePassword}
            </DialogTitle>
            <DialogDescription>
              Saisissez votre mot de passe actuel et le nouveau mot de passe
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="currentPassword">Mot de passe actuel</Label>
              <Input id="currentPassword" type="password" />
            </div>
            <div>
              <Label htmlFor="newPassword">Nouveau mot de passe</Label>
              <Input id="newPassword" type="password" />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
              <Input id="confirmPassword" type="password" />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleChangePassword} className="flex-1">
                {t.changePassword}
              </Button>
              <Button variant="outline" onClick={() => setChangePasswordOpen(false)}>
                {t.cancel}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale de gestion des adresses */}
      <Dialog open={addressesOpen} onOpenChange={setAddressesOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              {t.addresses}
            </DialogTitle>
            <DialogDescription>
              Gérez vos adresses personnelle et de facturation
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="personal">
                  <Home className="w-4 h-4 mr-2" />
                  Adresse personnelle
                </TabsTrigger>
                <TabsTrigger value="billing">
                  <Building2 className="w-4 h-4 mr-2" />
                  Adresse de facturation
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="personal" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="personalStreet">Rue</Label>
                    <Input
                      id="personalStreet"
                      value={personalAddress.street}
                      onChange={(e) => setPersonalAddress(prev => ({ ...prev, street: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="personalCity">Ville</Label>
                    <Input
                      id="personalCity"
                      value={personalAddress.city}
                      onChange={(e) => setPersonalAddress(prev => ({ ...prev, city: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="personalZip">Code postal</Label>
                    <Input
                      id="personalZip"
                      value={personalAddress.zipCode}
                      onChange={(e) => setPersonalAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="personalCountry">Pays</Label>
                    <Input
                      id="personalCountry"
                      value={personalAddress.country}
                      onChange={(e) => setPersonalAddress(prev => ({ ...prev, country: e.target.value }))}
                    />
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="billing" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="billingStreet">Rue</Label>
                    <Input
                      id="billingStreet"
                      value={billingAddress.street}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, street: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="billingCity">Ville</Label>
                    <Input
                      id="billingCity"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, city: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="billingZip">Code postal</Label>
                    <Input
                      id="billingZip"
                      value={billingAddress.zipCode}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="billingCountry">Pays</Label>
                    <Input
                      id="billingCountry"
                      value={billingAddress.country}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, country: e.target.value }))}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </ScrollArea>
          <div className="flex gap-2">
            <Button onClick={handleSaveAddresses} className="flex-1">
              {t.save}
            </Button>
            <Button variant="outline" onClick={() => setAddressesOpen(false)}>
              {t.cancel}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale des préférences */}
      <Dialog open={preferencesOpen} onOpenChange={setPreferencesOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              {t.preferences}
            </DialogTitle>
            <DialogDescription>
              Configurez les langues de l'interface et du chat
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="siteLanguage">{t.siteLanguage}</Label>
              <Select value={siteLanguage} onValueChange={(value: LanguageCode) => setSiteLanguage(value)}>
                <SelectTrigger>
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
            
            <div>
              <Label htmlFor="chatLanguage">{t.chatLanguage}</Label>
              <Select value={chatLanguage} onValueChange={(value: LanguageCode) => setChatLanguage(value)}>
                <SelectTrigger>
                  <MessageSquare className="w-4 h-4 mr-2" />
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
            
            <div className="flex gap-2">
              <Button onClick={handleSavePreferences} className="flex-1">
                {t.save}
              </Button>
              <Button variant="outline" onClick={() => setPreferencesOpen(false)}>
                {t.cancel}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale du panier */}
      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              {t.cart} ({cart.length})
            </DialogTitle>
            <DialogDescription>
              Gérez les articles dans votre panier
            </DialogDescription>
          </DialogHeader>
          
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <ShoppingCart className="w-12 h-12 mb-4 opacity-50" />
              <p>Votre panier est vide</p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setCartOpen(false);
                  setStoreOpen(true);
                }}
                className="mt-4"
              >
                Parcourir les produits
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <ScrollArea className="max-h-[40vh]">
                <div className="space-y-3">
                  {cart.map((item) => (
                    <Card key={item.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                                className="h-8 w-8 p-0"
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                              <span className="text-sm min-w-[2ch] text-center">{item.quantity}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                                className="h-8 w-8 p-0"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                            {item.tokensIncluded && (
                              <Badge variant="secondary" className="text-xs">
                                +{(item.tokensIncluded || 0).toLocaleString()} jetons
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{(item.totalPrice || 0).toLocaleString()} DA HT</p>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
              
              <Separator />
              
              <div className="space-y-2">
                {(() => {
                  const summary = calculateOrderSummary(cart);
                  if (!summary) return null;
                  return (
                    <>
                      <div className="flex justify-between text-sm">
                        <span>Sous-total HT:</span>
                        <span>{(summary.subtotalHT || 0).toLocaleString()} DA</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>TVA (20%):</span>
                        <span>{(summary.totalTVA || 0).toLocaleString()} DA</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Total TTC:</span>
                        <span>{(summary.totalTTC || 0).toLocaleString()} DA</span>
                      </div>
                      {(summary.totalTokens || 0) > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span>Jetons inclus:</span>
                          <span>+{(summary.totalTokens || 0).toLocaleString()}</span>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}
                  className="flex-1"
                >
                  Procéder au checkout
                </Button>
                <Button variant="outline" onClick={() => setCartOpen(false)}>
                  Continuer les achats
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modale de checkout */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Finaliser la commande</DialogTitle>
            <DialogDescription>
              Vérifiez votre commande avant le paiement
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-6">
              {/* Résumé de la commande */}
              <div>
                <h3 className="font-medium mb-3">Résumé de la commande</h3>
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.name} × {item.quantity}</span>
                      <span>{(item.totalPrice || 0).toLocaleString()} DA HT</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <Separator />
              
              {/* Adresse de facturation */}
              <div>
                <h3 className="font-medium mb-3">Adresse de facturation</h3>
                <Card className="p-3">
                  <p className="text-sm">
                    {billingAddress.street}<br />
                    {billingAddress.zipCode} {billingAddress.city}<br />
                    {billingAddress.country}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCheckoutOpen(false);
                      setAddressesOpen(true);
                    }}
                    className="mt-2"
                  >
                    Modifier
                  </Button>
                </Card>
              </div>
              
              <Separator />
              
              {/* Total */}
              <div className="space-y-2">
                {(() => {
                  const summary = calculateOrderSummary(cart);
                  if (!summary) return null;
                  return (
                    <>
                      <div className="flex justify-between">
                        <span>Sous-total HT:</span>
                        <span>{(summary.subtotalHT || 0).toLocaleString()} DA</span>
                      </div>
                      <div className="flex justify-between">
                        <span>TVA (20%):</span>
                        <span>{(summary.totalTVA || 0).toLocaleString()} DA</span>
                      </div>
                      <div className="flex justify-between font-medium text-lg">
                        <span>Total TTC:</span>
                        <span>{(summary.totalTTC || 0).toLocaleString()} DA</span>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </ScrollArea>
          
          <div className="flex gap-2">
            <Button 
              onClick={() => {
                setCheckoutOpen(false);
                setPaymentOpen(true);
              }}
              className="flex-1"
            >
              Procéder au paiement
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setCheckoutOpen(false);
                setCartOpen(true);
              }}
            >
              Retour au panier
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale de paiement */}
      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Paiement
            </DialogTitle>
            <DialogDescription>
              Choisissez votre mode de paiement
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-3">
              <Label>Mode de paiement</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="card_cib"
                    name="payment"
                    value="card_cib"
                    checked={selectedPaymentMethod === 'card_cib'}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                  />
                  <Label htmlFor="card_cib">Carte bancaire (CIB)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="paypal"
                    name="payment"
                    value="paypal"
                    checked={selectedPaymentMethod === 'paypal'}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                  />
                  <Label htmlFor="paypal">PayPal</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="bank_transfer"
                    name="payment"
                    value="bank_transfer"
                    checked={selectedPaymentMethod === 'bank_transfer'}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                  />
                  <Label htmlFor="bank_transfer">Virement bancaire</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="phone_payment"
                    name="payment"
                    value="phone_payment"
                    checked={selectedPaymentMethod === 'phone_payment'}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                  />
                  <Label htmlFor="phone_payment">Paiement téléphonique</Label>
                </div>
              </div>
            </div>
            
            <div className="p-3 bg-muted rounded-md">
              <div className="flex justify-between font-medium">
                <span>Montant à payer:</span>
                <span>{(() => {
                  const summary = calculateOrderSummary(cart);
                  return summary ? (summary.totalTTC || 0).toLocaleString() : '0';
                })()} DA TTC</span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={processOrder} className="flex-1">
                Confirmer le paiement
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setPaymentOpen(false);
                  setCheckoutOpen(true);
                }}
              >
                Retour
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale de commande terminée */}
      <Dialog open={orderCompleteOpen} onOpenChange={setOrderCompleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              Commande confirmée !
            </DialogTitle>
            <DialogDescription>
              Votre commande a été traitée avec succès
            </DialogDescription>
          </DialogHeader>
          
          {currentOrder && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="font-medium">Numéro de commande</p>
                <p className="text-2xl font-bold text-green-600">{currentOrder.id}</p>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Montant:</span>
                  <span>{(currentOrder.totalAmount || 0).toLocaleString()} DA TTC</span>
                </div>
                <div className="flex justify-between">
                  <span>Mode de paiement:</span>
                  <span>
                    {selectedPaymentMethod === 'card_cib' && 'Carte bancaire (CIB)'}
                    {selectedPaymentMethod === 'paypal' && 'PayPal'}
                    {selectedPaymentMethod === 'bank_transfer' && 'Virement bancaire'}
                    {selectedPaymentMethod === 'phone_payment' && 'Paiement téléphonique'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <Badge className={getStatusColor(currentOrder.status)}>
                    {currentOrder.status}
                  </Badge>
                </div>
              </div>
              
              {currentOrder.items.some(item => item.tokensIncluded) && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-700">
                    <Coins className="w-4 h-4 inline mr-1" />
                    Vos jetons ont été ajoutés à votre compte !
                  </p>
                </div>
              )}
              
              <Button 
                onClick={() => setOrderCompleteOpen(false)}
                className="w-full"
              >
                Fermer
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modale boutique/store */}
      <Dialog open={storeOpen} onOpenChange={setStoreOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Boutique Misan
            </DialogTitle>
            <DialogDescription>
              Abonnements et jetons pour alimenter votre IA
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh]">
            <Tabs defaultValue="subscriptions" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="subscriptions">
                  <Calendar className="w-4 h-4 mr-2" />
                  Abonnements
                </TabsTrigger>
                <TabsTrigger value="tokens">
                  <Coins className="w-4 h-4 mr-2" />
                  Jetons
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="subscriptions" className="space-y-4">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium">Abonnement Mensuel</h3>
                      <p className="text-sm text-muted-foreground">
                        Accès illimité avec 1 million de jetons inclus
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="secondary">
                          <Zap className="w-3 h-3 mr-1" />
                          1M jetons inclus
                        </Badge>
                        <Badge variant="outline">
                          <Calendar className="w-3 h-3 mr-1" />
                          Renouvelable
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">4,000 DA</p>
                      <p className="text-sm text-muted-foreground">HT/mois</p>
                      <Button 
                        onClick={() => addToCart('subscription', 1)}
                        className="mt-2"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </Card>
              </TabsContent>
              
              <TabsContent value="tokens" className="space-y-4">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium">Pack de Jetons</h3>
                      <p className="text-sm text-muted-foreground">
                        1 million de jetons pour alimenter vos interactions IA
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="secondary">
                          <Coins className="w-3 h-3 mr-1" />
                          1,000,000 jetons
                        </Badge>
                        <Badge variant="outline">
                          <Zap className="w-3 h-3 mr-1" />
                          Usage immédiat
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">1,000 DA</p>
                      <p className="text-sm text-muted-foreground">HT/million</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToCart('tokens', 1)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          1M
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToCart('tokens', 5)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          5M
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => addToCart('tokens', 10)}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          10M
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </ScrollArea>
          
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              <p>• Les abonnements incluent 1 million de jetons</p>
              <p>• Les jetons supplémentaires s'ajoutent à votre solde</p>
              <p>• Remises progressives disponibles</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={() => {
                  setStoreOpen(false);
                  setCartOpen(true);
                }}
                disabled={cart.length === 0}
              >
                Voir le panier ({cart.length})
              </Button>
              <Button variant="outline" onClick={() => setStoreOpen(false)}>
                Fermer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modale des informations de compte */}
      <Dialog open={accountInfoOpen} onOpenChange={setAccountInfoOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              {t.accountInfo}
            </DialogTitle>
            <DialogDescription>
              {userInfo.role === 'admin' 
                ? 'Gérez vos informations administrateur'
                : 'Gérez vos informations personnelles et votre abonnement'
              }
            </DialogDescription>
          </DialogHeader>
          
          {userInfo.role === 'admin' ? (
            /* Layout Administrateur */
            <div className="space-y-6">
              {/* Photo de profil */}
              <div className="flex flex-col items-center space-y-3">
                <div className="relative">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={userInfo.avatar} alt={userInfo.name} />
                    <AvatarFallback className="bg-red-100 text-red-600 text-2xl font-bold">
                      {userInfo.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Camera className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Cliquez sur l'icône caméra pour changer votre photo
                </p>
              </div>
              
              {/* Informations personnelles */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="adminFirstName">Prénom *</Label>
                    <Input
                      id="adminFirstName"
                      value={userInfo.name.split(' ')[0] || ''}
                      onChange={(e) => {
                        const lastName = userInfo.name.split(' ').slice(1).join(' ') || '';
                        const newName = lastName ? `${e.target.value} ${lastName}` : e.target.value;
                        setUserInfo(prev => ({ ...prev, name: newName }));
                      }}
                      placeholder="Votre prénom"
                    />
                  </div>
                  <div>
                    <Label htmlFor="adminLastName">Nom *</Label>
                    <Input
                      id="adminLastName"
                      value={userInfo.name.split(' ').slice(1).join(' ') || ''}
                      onChange={(e) => {
                        const firstName = userInfo.name.split(' ')[0] || '';
                        const newName = firstName ? `${firstName} ${e.target.value}` : e.target.value;
                        setUserInfo(prev => ({ ...prev, name: newName }));
                      }}
                      placeholder="Votre nom de famille"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="adminEmail">Email administrateur</Label>
                  <div className="relative">
                    <Input
                      id="adminEmail"
                      type="email"
                      value={userInfo.email}
                      disabled
                      className="bg-muted text-muted-foreground pr-20"
                    />
                    <Badge 
                      variant="outline" 
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-xs border-orange-300 text-orange-600"
                    >
                      Non modifiable
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    L'email administrateur ne peut pas être modifié pour des raisons de sécurité
                  </p>
                </div>
              </div>

              {/* Informations administrateur */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-5 h-5 text-red-600" />
                  <h4 className="font-semibold text-red-800">Privilèges Administrateur</h4>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Accès IA illimité</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Jetons illimités</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Gestion utilisateurs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Configuration système</span>
                   
                   <Button
                     variant="outline"
                     size="sm"
                     onClick={() => {
                       setAccountInfoOpen(false);
                       setTimeout(() => setStoreOpen(true), 100);
                     }}
                     className="flex items-center gap-2"
                   >
                     <Calendar className="w-4 h-4" />
                     Acheter des mois d'abonnement
                   </Button>
                  </div>
                </div>
              </div>

              {/* Actions administrateur */}
              <div className="space-y-3">
                <Button 
                  onClick={() => {
                    setAccountInfoOpen(false);
                    setChangePasswordOpen(true);
                  }}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Key className="w-4 h-4 mr-2" />
                  Changer le mot de passe administrateur
                </Button>
                
                <Button 
                  onClick={() => {
                    setAccountInfoOpen(false);
                    setPreferencesOpen(true);
                  }}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Préférences
                </Button>
                
                <Button 
                  onClick={() => {
                    setAccountInfoOpen(false);
                    // Aller vers la page admin si pas déjà dessus
                    if (typeof window !== 'undefined') {
                      toast.info('Redirection vers le panneau d\'administration...');
                    }
                  }}
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Accéder au panneau d'administration
                </Button>
              </div>
              
              {/* Actions de sauvegarde */}
              <div className="flex gap-2 pt-4 border-t">
                <Button onClick={handleSaveAccountInfo} className="flex-1">
                  <User className="w-4 h-4 mr-2" />
                  Sauvegarder les modifications
                </Button>
                <Button variant="outline" onClick={() => setAccountInfoOpen(false)}>
                  Annuler
                </Button>
              </div>
            </div>
          ) : (
            /* Layout Utilisateur Normal - Contenu actuel conservé */
            <div className="space-y-6">
              {/* Photo de profil */}
              <div className="flex flex-col items-center space-y-3">
                <div className="relative">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={userInfo.avatar} alt={userInfo.name} />
                    <AvatarFallback className="bg-primary/10 text-2xl">
                      {userInfo.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                    onClick={handleAvatarChange}
                  >
                    <Camera className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Cliquez sur l'icône pour charger une image ou utiliser les avatars prédéfinis
                </p>
              </div>
              
              {/* Informations personnelles */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Informations personnelles
                </h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="firstName">{t.firstName}</Label>
                      <Input
                        id="firstName"
                        value={userInfo.name.split(' ')[0] || ''}
                        onChange={(e) => {
                          const lastName = userInfo.name.split(' ').slice(1).join(' ') || '';
                          const newName = lastName ? `${e.target.value} ${lastName}` : e.target.value;
                          setUserInfo(prev => ({ ...prev, name: newName }));
                        }}
                        placeholder="Votre prénom"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">{t.lastName}</Label>
                      <Input
                        id="lastName"
                        value={userInfo.name.split(' ').slice(1).join(' ') || ''}
                        onChange={(e) => {
                          const firstName = userInfo.name.split(' ')[0] || '';
                          const newName = firstName ? `${firstName} ${e.target.value}` : e.target.value;
                          setUserInfo(prev => ({ ...prev, name: newName }));
                        }}
                        placeholder="Votre nom de famille"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="userEmail">{t.email}</Label>
                    <Input
                      id="userEmail"
                      type="email"
                      value={userInfo.email}
                      onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="userPhone">{t.phone}</Label>
                    <Input
                      id="userPhone"
                      type="tel"
                      value={userInfo.phone || ''}
                      onChange={(e) => setUserInfo(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+213 XX XX XX XX"
                    />
                  </div>
                </div>
              </Card>

              {/* Abonnement et accès */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Abonnement et accès
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Type d'abonnement:</span>
                    <Badge variant={userInfo.subscriptionType === 'premium' ? 'default' : 'secondary'}>
                      {userInfo.subscriptionType === 'premium' ? 'Premium' : 
                       userInfo.subscriptionType === 'pro' ? 'Pro' : 'Gratuit'}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Statut:</span>
                    <Badge variant={userInfo.subscription_status === 'active' ? 'default' : 'secondary'}>
                      {userInfo.subscription_status === 'active' ? 'Actif' : 
                       userInfo.subscription_status === 'expired' ? 'Expiré' : 'Inactif'}
                    </Badge>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Jetons disponibles:</span>
                    <span className="flex items-center gap-1 font-medium">
                      <Coins className="w-4 h-4 text-yellow-600" />
                      {(userInfo.tokens || 0).toLocaleString()}
                    </span>
                  </div>
                  
                  {userInfo.subscriptionStart && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Début d'abonnement:</span>
                      <span className="text-sm">
                        {new Date(userInfo.subscriptionStart).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  )}
                  
                  {(userInfo.subscriptionEnd || userInfo.subscription_end) && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Fin d'abonnement:</span>
                      <span className="text-sm font-medium">
                        {new Date(userInfo.subscriptionEnd || userInfo.subscription_end).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  )}
                  
                  {(() => {
                    const endDate = userInfo.subscriptionEnd || userInfo.subscription_end;
                    if (!endDate) return null;
                    const daysLeft = Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Jours restants:</span>
                        <Badge variant={daysLeft > 7 ? 'default' : daysLeft > 0 ? 'secondary' : 'destructive'}>
                          {daysLeft > 0 ? `${daysLeft} jour${daysLeft > 1 ? 's' : ''}` : 'Expiré'}
                        </Badge>
                      </div>
                    );
                  })()}
                </div>
              </Card>

              {/* Adresses */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Adresses
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAccountInfoOpen(false);
                      setAddressesOpen(true);
                    }}
                  >
                    Modifier
                  </Button>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium text-muted-foreground">Adresse personnelle:</p>
                    <p>{personalAddress.street}</p>
                    <p>{personalAddress.postalCode} {personalAddress.city}</p>
                    <p>{personalAddress.country}</p>
                  </div>
                  
                  {(personalAddress.street !== billingAddress.street || 
                    personalAddress.city !== billingAddress.city) && (
                    <div>
                      <p className="font-medium text-muted-foreground">Adresse de facturation:</p>
                      <p>{billingAddress.street}</p>
                      <p>{billingAddress.postalCode} {billingAddress.city}</p>
                      <p>{billingAddress.country}</p>
                    </div>
                  )}
                  
                  {personalAddress.street === billingAddress.street && 
                   personalAddress.city === billingAddress.city && (
                    <p className="text-xs text-muted-foreground italic">
                      Les adresses personnelle et de facturation sont identiques
                    </p>
                  )}
                </div>
              </Card>

              {/* Actions rapides */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Actions rapides
                </h4>
                <div className="space-y-2">
                  <Button 
                    onClick={() => {
                      setAccountInfoOpen(false);
                      setChangePasswordOpen(true);
                    }}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Key className="w-4 h-4 mr-2" />
                    {t.changePassword}
                  </Button>
                  
                  <Button 
                    onClick={() => {
                      setAccountInfoOpen(false);
                      setPreferencesOpen(true);
                    }}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Languages className="w-4 h-4 mr-2" />
                    {t.preferences}
                  </Button>
                  
                  <Button 
                    onClick={() => {
                      setAccountInfoOpen(false);
                      setStoreOpen(true);
                    }}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Coins className="w-4 h-4 mr-2" />
                    {t.buyTokens}
                  </Button>
                </div>
              </Card>
              
              {/* Actions de sauvegarde */}
              <div className="flex gap-2 pt-4 border-t">
                <Button onClick={handleSaveAccountInfo} className="flex-1">
                  <User className="w-4 h-4 mr-2" />
                  Sauvegarder les modifications
                </Button>
                <Button variant="outline" onClick={() => setAccountInfoOpen(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}