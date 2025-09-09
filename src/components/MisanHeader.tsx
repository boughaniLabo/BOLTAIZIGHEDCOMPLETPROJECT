import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import {
  Bot,
  CreditCard,
  Coins,
  Calendar,
  ChevronDown,
  User,
  Receipt,
  Settings,
  Key,
  LogOut,
  ShoppingCart
} from 'lucide-react';
import { UserInfo, LanguageCode } from '../types';
import { translations } from '../locales/translations';

interface MisanHeaderProps {
  currentPage: 'home' | 'main' | 'pricing' | 'admin' | 'auth';
  isAuthenticated: boolean;
  userInfo: UserInfo;
  siteLanguage: LanguageCode;
  subscriptionInfo?: {
    date: string;
    isExpired: boolean;
    isExpiringSoon: boolean;
  };
  cartLength?: number;
  onNavigateHome: () => void;
  onNavigateMain: () => void;
  onNavigatePricing: () => void;
  onLogin: () => void;
  onProfileMenuClick: (action: string) => void;
  onSetCartOpen?: (open: boolean) => void;
  showReturnButton?: boolean;
  headerTitle?: string;
  headerBadge?: {
    text: string;
    className: string;
  };
}

export function MisanHeader({
  currentPage,
  isAuthenticated,
  userInfo,
  siteLanguage,
  subscriptionInfo,
  cartLength = 0,
  onNavigateHome,
  onNavigateMain,
  onNavigatePricing,
  onLogin,
  onProfileMenuClick,
  onSetCartOpen,
  showReturnButton = false,
  headerTitle = 'Misan',
  headerBadge
}: MisanHeaderProps) {
  const t = translations[siteLanguage];

  return (
    <div className="flex items-center justify-between px-6 py-3 text-white border-b-2 border-red-700" style={{ backgroundColor: '#006A35' }}>
      <div className="flex items-center gap-3">
        {showReturnButton && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onNavigateHome}
            className="text-white hover:bg-white/20 mr-2"
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m12 19-7-7 7-7"/>
              <path d="m19 12-7 7-7-7"/>
            </svg>
            Retour
          </Button>
        )}
        
        <button 
          onClick={onNavigateHome}
          className="text-2xl font-bold hover:opacity-80 transition-opacity cursor-pointer"
        >
          {headerTitle}
        </button>
        
        {headerBadge && (
          <Badge variant="secondary" className={headerBadge.className}>
            {headerBadge.text}
          </Badge>
        )}
        
        {/* Navigation principale - uniquement sur certaines pages */}
        {(currentPage === 'home' || currentPage === 'main') && (
          <div className="flex items-center gap-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={onNavigateMain}
              className="text-white hover:bg-white/20"
            >
              <Bot className="w-4 h-4 mr-2" />
              Assistant IA
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={onNavigatePricing}
              className="text-white hover:bg-white/20"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Tarifs
            </Button>
          </div>
        )}

        {/* Statistiques pour pages spéciales */}
        {currentPage === 'pricing' && onSetCartOpen && (
          <div className="flex items-center gap-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSetCartOpen(true)}
              className="text-white hover:bg-white/20 relative"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Panier
              {cartLength > 0 && (
                <Badge className="absolute -top-2 -right-2 w-5 h-5 text-xs bg-red-500 text-white">
                  {cartLength}
                </Badge>
              )}
            </Button>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">
                Abonnement jusqu'au {userInfo?.subscriptionEnd || 'N/A'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Informations utilisateur connecté (hors admin) */}
      <div className="flex items-center gap-3">
        {/* Informations utilisateur connecté (jetons et expiration) */}
        {isAuthenticated && userInfo.role !== 'admin' && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4" />
              <span className="text-sm font-medium">
                {userInfo.tokens.toLocaleString()} {t.tokens}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">
                {t.subscriptionUntil} {
                  userInfo.subscriptionEnd || userInfo.subscription_end 
                    ? new Date(userInfo.subscriptionEnd || userInfo.subscription_end).toLocaleDateString('fr-FR')
                    : 'N/A'
                }
              </span>
            </div>
          </div>
        )}

        {/* Menu profil pour utilisateurs connectés */}
        {isAuthenticated ? (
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
              <DropdownMenuLabel>
                {currentPage === 'admin' ? 'Administration' : 'Mon compte'}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onProfileMenuClick('accountInfo')}>
                <User className="w-4 h-4 mr-2" />
                Informations du compte
              </DropdownMenuItem>
              {currentPage !== 'admin' && userInfo.role !== 'admin' && (
                <>
                  <DropdownMenuItem onClick={() => onProfileMenuClick('billing')}>
                    <Receipt className="w-4 h-4 mr-2" />
                    Facturation
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onProfileMenuClick('preferences')}>
                    <Settings className="w-4 h-4 mr-2" />
                    Préférences
                  </DropdownMenuItem>
                </>
              )}
              {userInfo.role === 'admin' && currentPage !== 'admin' && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onProfileMenuClick('admin')}>
                    <Key className="w-4 h-4 mr-2" />
                    Administration
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onProfileMenuClick('logout')} className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogin}
            className="text-white hover:bg-green-500/20 border border-green-300/30 hover:border-green-400"
            title="Se connecter à Misan"
          >
            <User className="w-4 h-4 mr-2" />
            Connexion
          </Button>
        )}
      </div>
    </div>
  );
}