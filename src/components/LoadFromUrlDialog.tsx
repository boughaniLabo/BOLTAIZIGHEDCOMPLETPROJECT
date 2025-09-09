import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { 
  Globe,
  Download,
  AlertCircle,
  CheckCircle,
  Loader2,
  FileText,
  Link as LinkIcon
} from 'lucide-react';
import { toast } from 'sonner';

interface LoadFromUrlDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFileLoaded: (content: string, filename: string) => void;
  language?: 'fr' | 'en' | 'ar';
}

export default function LoadFromUrlDialog({
  open,
  onOpenChange,
  onFileLoaded,
  language = 'fr' // Valeur par défaut
}: LoadFromUrlDialogProps) {
  const [fileUrl, setFileUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const translations = {
    fr: {
      title: 'Charger fichier depuis URL',
      description: 'Entrez l\'URL directe d\'un fichier pour charger son contenu dans l\'éditeur.',
      fileUrl: 'URL du fichier',
      load: 'Charger',
      cancel: 'Annuler',
      loading: 'Chargement...',
      fileLoaded: 'Fichier chargé avec succès',
      loadError: 'Erreur lors du chargement',
      invalidUrl: 'URL invalide',
      networkError: 'Erreur réseau',
      unsupportedFormat: 'Format de fichier non supporté',
      urlPlaceholder: 'https://example.com/document.txt',
      supportedFormats: 'Formats supportés',
      preview: 'Aperçu',
      examples: 'Exemples d\'URLs valides',
      directLink: 'Lien direct vers fichier',
      rawContent: 'Contenu brut (GitHub, etc.)',
      publicFile: 'Fichier public'
    },
    en: {
      title: 'Load file from URL',
      description: 'Enter the direct URL of a file to load its content into the editor.',
      fileUrl: 'File URL',
      load: 'Load',
      cancel: 'Cancel',
      loading: 'Loading...',
      fileLoaded: 'File loaded successfully',
      loadError: 'Error loading file',
      invalidUrl: 'Invalid URL',
      networkError: 'Network error',
      unsupportedFormat: 'Unsupported file format',
      urlPlaceholder: 'https://example.com/document.txt',
      supportedFormats: 'Supported formats',
      preview: 'Preview',
      examples: 'Valid URL examples',
      directLink: 'Direct file link',
      rawContent: 'Raw content (GitHub, etc.)',
      publicFile: 'Public file'
    },
    ar: {
      title: 'تحميل ملف من URL',
      description: 'أدخل URL المباشر للملف لتحميل محتواه في المحرر.',
      fileUrl: 'URL الملف',
      load: 'تحميل',
      cancel: 'إلغاء',
      loading: 'جارٍ التحميل...',
      fileLoaded: 'تم تحميل الملف بنجاح',
      loadError: 'خطأ في تحميل الملف',
      invalidUrl: 'URL غير صحيح',
      networkError: 'خطأ في الشبكة',
      unsupportedFormat: 'تنسيق ملف غير مدعوم',
      urlPlaceholder: 'https://example.com/document.txt',
      supportedFormats: 'التنسيقات المدعومة',
      preview: 'معاينة',
      examples: 'أمثلة على URLs صحيحة',
      directLink: 'رابط مباشر للملف',
      rawContent: 'محتوى خام (GitHub، إلخ)',
      publicFile: 'ملف عام'
    }
  };

  const t = translations[language];

  // Fonction pour détecter le type de fichier depuis l'URL
  const getFileTypeFromUrl = (url: string): { type: string; extension: string } | null => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname.toLowerCase();
      
      const supportedExtensions = {
        '.txt': 'text',
        '.md': 'markdown',
        '.markdown': 'markdown',
        '.json': 'json',
        '.csv': 'csv',
        '.html': 'html',
        '.htm': 'html',
        '.xml': 'xml',
        '.rtf': 'rtf',
        '.log': 'text'
      };

      for (const [ext, type] of Object.entries(supportedExtensions)) {
        if (pathname.endsWith(ext)) {
          return { type, extension: ext };
        }
      }
      
      return null;
    } catch {
      return null;
    }
  };

  // Fonction pour extraire le nom de fichier depuis l'URL
  const getFilenameFromUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = pathname.split('/').pop() || 'fichier_telecharge';
      return filename;
    } catch {
      return 'fichier_telecharge.txt';
    }
  };

  // Fonction pour charger le fichier depuis l'URL
  const handleLoadFile = async () => {
    if (!fileUrl.trim()) return;

    // Validation de l'URL
    try {
      new URL(fileUrl);
    } catch {
      toast.error(t.invalidUrl);
      return;
    }

    // Vérifier le type de fichier
    const fileInfo = getFileTypeFromUrl(fileUrl);
    if (!fileInfo) {
      toast.error(t.unsupportedFormat);
      return;
    }

    setIsLoading(true);
    try {
      // Simulation du chargement de fichier depuis URL
      // En réalité, ceci nécessiterait un proxy backend pour éviter les problèmes CORS
      
      const filename = getFilenameFromUrl(fileUrl);
      
      // Contenu simulé basé sur le type de fichier
      let mockContent = '';
      
      switch (fileInfo.type) {
        case 'markdown':
          mockContent = `# Document chargé depuis URL

Ce contenu a été récupéré depuis : [${fileUrl}](${fileUrl})

## Informations
- **URL** : ${fileUrl}
- **Type** : Markdown
- **Chargé le** : ${new Date().toLocaleString()}

## Contenu du document

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

### Section 1
Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

### Section 2
Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.

\`\`\`javascript
// Exemple de code
function exemple() {
  console.log("Fichier chargé depuis URL");
}
\`\`\`

> **Note** : Dans un environnement de production, le contenu réel du fichier serait chargé ici.`;
          break;

        case 'json':
          mockContent = `{
  "source": "${fileUrl}",
  "loaded_at": "${new Date().toISOString()}",
  "type": "json_file",
  "data": {
    "title": "Document exemple",
    "description": "Fichier JSON chargé depuis URL",
    "items": [
      {
        "id": 1,
        "name": "Élément 1",
        "value": "Valeur exemple"
      },
      {
        "id": 2,
        "name": "Élément 2",
        "value": "Autre valeur"
      }
    ],
    "metadata": {
      "version": "1.0",
      "format": "json"
    }
  }
}`;
          break;

        case 'csv':
          mockContent = `# Données CSV chargées depuis ${fileUrl}
# Chargé le : ${new Date().toLocaleString()}

nom,email,ville,age
Jean Dupont,jean@example.com,Paris,30
Marie Martin,marie@example.com,Lyon,25
Pierre Durand,pierre@example.com,Marseille,35
Sophie Leroy,sophie@example.com,Toulouse,28`;
          break;

        case 'html':
          mockContent = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Document chargé depuis ${fileUrl}</title>
</head>
<body>
    <h1>Document HTML</h1>
    <p>Ce contenu a été chargé depuis : <a href="${fileUrl}">${fileUrl}</a></p>
    <p>Date de chargement : ${new Date().toLocaleString()}</p>
    
    <h2>Contenu exemple</h2>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
    
    <ul>
        <li>Élément 1</li>
        <li>Élément 2</li>
        <li>Élément 3</li>
    </ul>
</body>
</html>`;
          break;

        default:
          mockContent = `Document texte chargé depuis URL

Source : ${fileUrl}
Chargé le : ${new Date().toLocaleString()}
Type : ${fileInfo.type}

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.

Note : Dans un environnement de production, le contenu réel du fichier serait chargé ici.`;
          break;
      }

      onFileLoaded(mockContent, filename);
      toast.success(t.fileLoaded);
      onOpenChange(false);
      setFileUrl('');
    } catch (error) {
      toast.error(t.loadError);
      console.error('Erreur de chargement URL:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fileInfo = fileUrl ? getFileTypeFromUrl(fileUrl) : null;
  const filename = fileUrl ? getFilenameFromUrl(fileUrl) : '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            {t.title}
          </DialogTitle>
          <DialogDescription>
            {t.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t.fileUrl}</label>
            <Input
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder={t.urlPlaceholder}
              dir="ltr"
              type="url"
            />
          </div>
          
          {/* Aperçu de l'URL et informations */}
          {fileUrl && (
            <Card className="p-3 bg-muted/50">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{t.preview}:</span>
                </div>
                
                <div className="font-mono text-xs break-all bg-background p-2 rounded border">
                  {fileUrl}
                </div>
                
                {fileInfo ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant="outline" className="text-xs">
                        {fileInfo.extension.toUpperCase()}
                      </Badge>
                      <span className="text-muted-foreground">→</span>
                      <span className="font-medium">{filename}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm text-amber-700">{t.unsupportedFormat}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          <Separator />

          {/* Informations sur les formats supportés */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText className="w-4 h-4" />
              {t.supportedFormats}
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-xs">
              <Badge variant="outline">TXT</Badge>
              <Badge variant="outline">MD</Badge>
              <Badge variant="outline">JSON</Badge>
              <Badge variant="outline">CSV</Badge>
              <Badge variant="outline">HTML</Badge>
              <Badge variant="outline">XML</Badge>
              <Badge variant="outline">RTF</Badge>
              <Badge variant="outline">LOG</Badge>
            </div>
            
            <div className="space-y-2 text-xs text-muted-foreground">
              <p className="font-medium">{t.examples} :</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-3 h-3" />
                  <span>{t.directLink}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-3 h-3" />
                  <span>{t.rawContent}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-3 h-3" />
                  <span>{t.publicFile}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t.cancel}
          </Button>
          <Button 
            onClick={handleLoadFile} 
            disabled={!fileUrl.trim() || !fileInfo || isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            {t.load}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}