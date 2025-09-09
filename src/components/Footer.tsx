import React from 'react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  ExternalLink, 
  Sparkles,
  Heart,
  Shield,
  FileText,
  HelpCircle,
  Users,
  Globe
} from 'lucide-react';

interface FooterProps {
  className?: string;
}

export function Footer({ className = "" }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`bg-muted/30 border-t border-border ${className}`}>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* À propos de Misan */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-lg">Misan</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Gestionnaire et éditeur de documents intelligent alimenté par l'IA. 
              Créez, éditez et collaborez avec des agents IA spécialisés.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Heart className="w-4 h-4 text-red-500" />
              <span>Fait avec passion en Algérie</span>
            </div>
          </div>

          {/* Liens utiles */}
          <div className="space-y-4">
            <h4 className="font-semibold">Liens utiles</h4>
            <div className="space-y-2">
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <HelpCircle className="w-4 h-4 mr-2" />
                Centre d'aide
              </Button>
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <Users className="w-4 h-4 mr-2" />
                Communauté
              </Button>
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <FileText className="w-4 h-4 mr-2" />
                Documentation
              </Button>
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <Globe className="w-4 h-4 mr-2" />
                API
              </Button>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-semibold">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>contact@misan.dz</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="w-4 h-4" />
                <span>+213 (0) 555 123 456</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>Alger, Algérie</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="w-4 h-4" />
                <span>Lun-Ven 9h-18h</span>
              </div>
            </div>
          </div>

          {/* Légal */}
          <div className="space-y-4">
            <h4 className="font-semibold">Légal</h4>
            <div className="space-y-2">
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <Shield className="w-4 h-4 mr-2" />
                Confidentialité
              </Button>
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <FileText className="w-4 h-4 mr-2" />
                Conditions d'utilisation
              </Button>
              <Button variant="ghost" size="sm" className="w-fit h-auto p-0 text-sm text-muted-foreground hover:text-foreground justify-start">
                <ExternalLink className="w-4 h-4 mr-2" />
                Mentions légales
              </Button>
              <div className="pt-2">
                <div className="text-xs text-muted-foreground">
                  <p>TVA intracommunautaire</p>
                  <p>Nº DZ123456789</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>© {currentYear} Misan. Tous droits réservés.</span>
            <Separator orientation="vertical" className="h-4" />
            <span>Version 1.0.0 Beta</span>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Alimenté par l'IA</span>
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Service disponible</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}