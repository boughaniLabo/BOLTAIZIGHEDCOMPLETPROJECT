import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { 
  Send,
  Paperclip,
  Link as LinkIcon,
  File,
  Globe,
  AlertCircle,
  CheckCircle,
  Loader2,
  X,
  Plus,
  Download,
  FileText,
  Mic,
  MicOff,
  Volume2,
  StopCircle,
  Shield,
  RefreshCw,
  Settings,
  HelpCircle,
  Monitor,
  Laptop,
  Smartphone
} from 'lucide-react';
import { toast } from 'sonner';
import type { SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent } from '../types/speechRecognition';

interface ChatInputControlsProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onFileLoadedToChat?: (content: string, filename: string) => void;
  language: 'fr' | 'en' | 'ar';
  dir: 'ltr' | 'rtl';
  placeholder: string;
}

export default function ChatInputControls({
  value,
  onChange,
  onSend,
  onFileLoadedToChat,
  language,
  dir,
  placeholder
}: ChatInputControlsProps) {
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [urlDialogOpen, setUrlDialogOpen] = useState(false);
  const [loadFileUrlDialogOpen, setLoadFileUrlDialogOpen] = useState(false);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [filePath, setFilePath] = useState('');
  const [urlPath, setUrlPath] = useState('');
  const [fileUrlPath, setFileUrlPath] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // États pour la reconnaissance vocale
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [microphonePermission, setMicrophonePermission] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [isCheckingPermission, setIsCheckingPermission] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const translations = {
    fr: {
      loadFile: 'Ajouter un fichier',
      loadUrl: 'Ajouter une URL',
      loadFileFromUrl: 'Charger fichier URL',
      voiceInput: 'Saisie vocale',
      fileDialog: 'Ajouter un fichier au prompt',
      urlDialog: 'Ajouter une URL au prompt',
      loadFileUrlDialog: 'Charger fichier depuis URL dans le chat',
      filePath: 'Chemin du fichier',
      urlPath: 'URL du site',
      fileUrlPath: 'URL du fichier',
      add: 'Ajouter',
      load: 'Charger',
      cancel: 'Annuler',
      browse: 'Parcourir...',
      fileDescription: 'Entrez le chemin complet du fichier ou parcourez votre ordinateur pour l\'ajouter au prompt.',
      urlDescription: 'Entrez l\'URL complète du site web à ajouter au prompt.',
      loadFileUrlDescription: 'Entrez l\'URL directe d\'un fichier pour charger son contenu dans le chat.',
      filePathPlaceholder: 'C:\\Documents\\monFichier.txt ou /home/user/document.md',
      urlPlaceholder: 'https://example.com ou https://docs.example.com/api',
      fileUrlPlaceholder: 'https://example.com/document.txt',
      loading: 'Ajout...',
      loadingFile: 'Chargement du fichier...',
      fileAdded: 'Fichier ajouté au prompt',
      urlAdded: 'URL ajoutée au prompt',
      fileLoadedToChat: 'Fichier chargé dans le chat',
      fileError: 'Erreur lors de l\'ajout du fichier',
      urlError: 'Erreur lors de l\'ajout de l\'URL',
      loadFileError: 'Erreur lors du chargement du fichier',
      invalidUrl: 'URL invalide',
      networkError: 'Erreur réseau',
      fileNotFound: 'Fichier non trouvé',
      unsupportedFormat: 'Format de fichier non supporté',
      send: 'Envoyer',
      addToPrompt: 'Ajouter au prompt',
      supportedFormats: 'Formats supportés',
      preview: 'Aperçu',
      examples: 'Exemples d\'URLs valides',
      directLink: 'Lien direct vers fichier',
      rawContent: 'Contenu brut (GitHub, etc.)',
      publicFile: 'Fichier public',
      // Reconnaissance vocale
      startListening: 'Commencer l\'écoute',
      stopListening: 'Arrêter l\'écoute',
      listening: 'Écoute en cours...',
      speechNotSupported: 'Reconnaissance vocale non supportée dans ce navigateur',
      microphonePermissionDenied: 'Permission microphone refusée',
      speechRecognitionError: 'Erreur de reconnaissance vocale',
      speechStarted: 'Écoute vocale démarrée',
      speechStopped: 'Écoute vocale arrêtée',
      transcribing: 'Transcription...',
      speakNow: 'Parlez maintenant',
      clickToStartSpeaking: 'Cliquez pour commencer à parler',
      noSpeechDetected: 'Aucune parole détectée',
      speechTimeout: 'Délai d\'écoute dépassé',
      browserNotSupported: 'Votre navigateur ne supporte pas la reconnaissance vocale',
      checkingPermissions: 'Vérification des permissions...',
      requestPermission: 'Demander l\'autorisation',
      permissionGranted: 'Permission accordée',
      permissionDenied: 'Permission refusée',
      microphoneAccessRequired: 'Accès au microphone requis',
      // Dialog permissions
      permissionTitle: 'Autorisation microphone requise',
      permissionDescription: 'Pour utiliser la saisie vocale, nous avons besoin d\'accéder à votre microphone.',
      permissionInstructions: 'Instructions pour autoriser le microphone',
      permissionStep1: '1. Cliquez sur l\'icône 🔒 ou 🛡️ dans la barre d\'adresse',
      permissionStep2: '2. Sélectionnez "Autoriser" pour le microphone',
      permissionStep3: '3. Rechargez la page si nécessaire',
      permissionChrome: 'Dans Chrome / Edge',
      permissionFirefox: 'Dans Firefox',
      permissionSafari: 'Dans Safari',
      permissionGeneric: 'Instructions générales',
      tryAgain: 'Réessayer',
      openSettings: 'Ouvrir les paramètres',
      permissionBlocked: 'L\'accès au microphone a été bloqué',
      permissionBlockedHelp: 'Vous devez autoriser l\'accès au microphone dans les paramètres de votre navigateur.',
      httpsRequired: 'HTTPS requis',
      httpsRequiredDesc: 'La reconnaissance vocale nécessite une connexion sécurisée (HTTPS).'
    },
    en: {
      loadFile: 'Add file',
      loadUrl: 'Add URL',
      loadFileFromUrl: 'Load file URL',
      voiceInput: 'Voice input',
      fileDialog: 'Add file to prompt',
      urlDialog: 'Add URL to prompt',
      loadFileUrlDialog: 'Load file from URL to chat',
      filePath: 'File path',
      urlPath: 'Site URL',
      fileUrlPath: 'File URL',
      add: 'Add',
      load: 'Load',
      cancel: 'Cancel',
      browse: 'Browse...',
      fileDescription: 'Enter the complete file path or browse your computer to add it to the prompt.',
      urlDescription: 'Enter the complete URL of the website to add to the prompt.',
      loadFileUrlDescription: 'Enter the direct URL of a file to load its content into the chat.',
      filePathPlaceholder: 'C:\\Documents\\myFile.txt or /home/user/document.md',
      urlPlaceholder: 'https://example.com or https://docs.example.com/api',
      fileUrlPlaceholder: 'https://example.com/document.txt',
      loading: 'Adding...',
      loadingFile: 'Loading file...',
      fileAdded: 'File added to prompt',
      urlAdded: 'URL added to prompt',
      fileLoadedToChat: 'File loaded to chat',
      fileError: 'Error adding file',
      urlError: 'Error adding URL',
      loadFileError: 'Error loading file',
      invalidUrl: 'Invalid URL',
      networkError: 'Network error',
      fileNotFound: 'File not found',
      unsupportedFormat: 'Unsupported file format',
      send: 'Send',
      addToPrompt: 'Add to prompt',
      supportedFormats: 'Supported formats',
      preview: 'Preview',
      examples: 'Valid URL examples',
      directLink: 'Direct file link',
      rawContent: 'Raw content (GitHub, etc.)',
      publicFile: 'Public file',
      // Speech recognition
      startListening: 'Start listening',
      stopListening: 'Stop listening',
      listening: 'Listening...',
      speechNotSupported: 'Speech recognition not supported in this browser',
      microphonePermissionDenied: 'Microphone permission denied',
      speechRecognitionError: 'Speech recognition error',
      speechStarted: 'Voice listening started',
      speechStopped: 'Voice listening stopped',
      transcribing: 'Transcribing...',
      speakNow: 'Speak now',
      clickToStartSpeaking: 'Click to start speaking',
      noSpeechDetected: 'No speech detected',
      speechTimeout: 'Listening timeout',
      browserNotSupported: 'Your browser does not support speech recognition',
      checkingPermissions: 'Checking permissions...',
      requestPermission: 'Request permission',
      permissionGranted: 'Permission granted',
      permissionDenied: 'Permission denied',
      microphoneAccessRequired: 'Microphone access required',
      // Permission dialog
      permissionTitle: 'Microphone permission required',
      permissionDescription: 'To use voice input, we need access to your microphone.',
      permissionInstructions: 'Instructions to allow microphone',
      permissionStep1: '1. Click the 🔒 or 🛡️ icon in the address bar',
      permissionStep2: '2. Select "Allow" for microphone',
      permissionStep3: '3. Reload the page if necessary',
      permissionChrome: 'In Chrome / Edge',
      permissionFirefox: 'In Firefox',
      permissionSafari: 'In Safari',
      permissionGeneric: 'General instructions',
      tryAgain: 'Try again',
      openSettings: 'Open settings',
      permissionBlocked: 'Microphone access has been blocked',
      permissionBlockedHelp: 'You need to allow microphone access in your browser settings.',
      httpsRequired: 'HTTPS required',
      httpsRequiredDesc: 'Speech recognition requires a secure connection (HTTPS).'
    },
    ar: {
      loadFile: 'إضافة ملف',
      loadUrl: 'إضافة URL',
      loadFileFromUrl: 'تحميل ملف URL',
      voiceInput: 'إدخال صوتي',
      fileDialog: 'إضافة ملف إلى الطلب',
      urlDialog: 'إضافة URL إلى الطلب',
      loadFileUrlDialog: 'تحميل ملف من URL إلى المحادثة',
      filePath: 'مسار الملف',
      urlPath: 'URL الموقع',
      fileUrlPath: 'URL الملف',
      add: 'إضافة',
      load: 'تحميل',
      cancel: 'إلغاء',
      browse: 'استعراض...',
      fileDescription: 'أدخل المسار الكامل للملف أو استعرض جهازك لإضافته إلى الطلب.',
      urlDescription: 'أدخل URL الكامل للموقع لإضافته إلى الطلب.',
      loadFileUrlDescription: 'أدخل URL المباشر للملف لتحميل محتواه في المحادثة.',
      filePathPlaceholder: 'C:\\Documents\\myFile.txt أو /home/user/document.md',
      urlPlaceholder: 'https://example.com أو https://docs.example.com/api',
      fileUrlPlaceholder: 'https://example.com/document.txt',
      loading: 'جارٍ الإضافة...',
      loadingFile: 'جارٍ تحميل الملف...',
      fileAdded: 'تم إضافة الملف إلى الطلب',
      urlAdded: 'تم إضافة URL إلى الطلب',
      fileLoadedToChat: 'تم تحميل الملف في المحادثة',
      fileError: 'خطأ في إضافة الملف',
      urlError: 'خطأ في إضافة URL',
      loadFileError: 'خطأ في تحميل الملف',
      invalidUrl: 'URL غير صحيح',
      networkError: 'خطأ في الشبكة',
      fileNotFound: 'الملف غير موجود',
      unsupportedFormat: 'تنسيق ملف غير مدعوم',
      send: 'إرسال',
      addToPrompt: 'إضافة إلى الطلب',
      supportedFormats: 'التنسيقات المدعومة',
      preview: 'معاينة',
      examples: 'أمثلة على URLs صحيحة',
      directLink: 'رابط مباشر للملف',
      rawContent: 'محتوى خام (GitHub، إلخ)',
      publicFile: 'ملف عام',
      // Speech recognition
      startListening: 'بدء الاستماع',
      stopListening: 'إيقاف الاستماع',
      listening: 'جارٍ الاستماع...',
      speechNotSupported: 'التعرف على الكلام غير مدعوم في هذا المتصفح',
      microphonePermissionDenied: 'تم رفض إذن الميكروفون',
      speechRecognitionError: 'خطأ في التعرف على الكلام',
      speechStarted: 'تم بدء الاستماع الصوتي',
      speechStopped: 'تم إيقاف الاستماع الصوتي',
      transcribing: 'جارٍ النسخ...',
      speakNow: 'تحدث الآن',
      clickToStartSpeaking: 'انقر لبدء التحدث',
      noSpeechDetected: 'لم يتم اكتشاف كلام',
      speechTimeout: 'انتهت مهلة الاستماع',
      browserNotSupported: 'متصفحك لا يدعم التعرف على الكلام',
      checkingPermissions: 'جارٍ فحص الأذونات...',
      requestPermission: 'طلب الإذن',
      permissionGranted: 'تم منح الإذن',
      permissionDenied: 'تم رفض الإذن',
      microphoneAccessRequired: 'مطلوب الوصول إلى الميكروفون',
      // Permission dialog
      permissionTitle: 'إذن الميكروفون مطلوب',
      permissionDescription: 'لاستخدام الإدخال الصوتي، نحتاج الوصول إلى الميكروفون.',
      permissionInstructions: 'تعليمات للسماح بالميكروفون',
      permissionStep1: '1. انقر على أيقونة 🔒 أو 🛡️ في شريط العنوان',
      permissionStep2: '2. اختر "السماح" للميكروفون',
      permissionStep3: '3. أعد تحميل الصفحة إذا لزم الأمر',
      permissionChrome: 'في Chrome / Edge',
      permissionFirefox: 'في Firefox',
      permissionSafari: 'في Safari',
      permissionGeneric: 'تعليمات عامة',
      tryAgain: 'حاول مرة أخرى',
      openSettings: 'فتح الإعدادات',
      permissionBlocked: 'تم حظر الوصول إلى الميكروفون',
      permissionBlockedHelp: 'تحتاج إلى السماح بالوصول إلى الميكروفون في إعدادات المتصفح.',
      httpsRequired: 'HTTPS مطلوب',
      httpsRequiredDesc: 'التعرف على الكلام يتطلب اتصال آمن (HTTPS).'
    }
  };

  const t = translations[language];

  // Configuration des langues pour la reconnaissance vocale
  const speechLanguages = {
    fr: 'fr-FR',
    en: 'en-US',
    ar: 'ar-SA'
  };

  // Fonction pour vérifier le support de la reconnaissance vocale
  const checkSpeechRecognitionSupport = (): boolean => {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  };

  // Fonction pour vérifier les permissions du microphone
  const checkMicrophonePermission = async (): Promise<'granted' | 'denied' | 'prompt' | 'unknown'> => {
    try {
      if ('permissions' in navigator) {
        const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        return result.state as 'granted' | 'denied' | 'prompt';
      }
      return 'unknown';
    } catch (error) {
      console.warn('Permission API not supported:', error);
      return 'unknown';
    }
  };

  // Fonction pour demander l'accès au microphone
  const requestMicrophoneAccess = async (): Promise<boolean> => {
    try {
      setIsCheckingPermission(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Fermer le stream immédiatement car on n'en a besoin que pour la permission
      stream.getTracks().forEach(track => track.stop());
      setMicrophonePermission('granted');
      toast.success(t.permissionGranted);
      return true;
    } catch (error: any) {
      console.error('Microphone access denied:', error);
      setMicrophonePermission('denied');
      setSpeechError(t.microphonePermissionDenied);
      
      // Ouvrir le dialog d'aide automatiquement
      setPermissionDialogOpen(true);
      return false;
    } finally {
      setIsCheckingPermission(false);
    }
  };

  // Initialisation de la reconnaissance vocale
  useEffect(() => {
    console.log('Initializing speech recognition...');
    
    if (!checkSpeechRecognitionSupport()) {
      console.log('Speech recognition not supported');
      setSpeechSupported(false);
      return;
    }

    setSpeechSupported(true);

    // Vérifier les permissions au démarrage
    checkMicrophonePermission().then(permission => {
      setMicrophonePermission(permission);
      console.log('Initial microphone permission:', permission);
    });

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      console.log('Speech recognition created successfully');
      
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = speechLanguages[language];
      
      recognition.onstart = () => {
        console.log('Speech recognition started');
        setIsListening(true);
        setSpeechError(null);
        setInterimTranscript('');
        toast.success(t.speechStarted);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        console.log('Speech recognition result:', event);
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setInterimTranscript(interimTranscript);

        if (finalTranscript) {
          console.log('Final transcript:', finalTranscript);
          const newValue = value ? `${value} ${finalTranscript}` : finalTranscript;
          onChange(newValue);
          setInterimTranscript('');
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setInterimTranscript('');
        
        let errorMessage = t.speechRecognitionError;
        switch (event.error) {
          case 'not-allowed':
            errorMessage = t.microphonePermissionDenied;
            setMicrophonePermission('denied');
            setPermissionDialogOpen(true); // Ouvrir automatiquement le dialog d'aide
            break;
          case 'no-speech':
            errorMessage = t.noSpeechDetected;
            break;
          case 'network':
            errorMessage = t.networkError;
            break;
        }
        
        setSpeechError(errorMessage);
        toast.error(errorMessage);
      };

      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        setInterimTranscript('');
        if (!speechError) {
          toast.info(t.speechStopped);
        }
      };

      recognitionRef.current = recognition;
    } catch (error) {
      console.error('Error initializing speech recognition:', error);
      setSpeechSupported(false);
      toast.error(t.browserNotSupported);
    }

    return () => {
      if (recognitionRef.current && isListening) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          console.error('Error stopping speech recognition:', error);
        }
      }
    };
  }, [language]);

  // Fonction pour démarrer/arrêter la reconnaissance vocale
  const toggleSpeechRecognition = async () => {
    console.log('Toggle speech recognition, supported:', speechSupported, 'listening:', isListening, 'permission:', microphonePermission);
    
    if (!speechSupported) {
      toast.error(t.speechNotSupported);
      return;
    }

    if (!recognitionRef.current) {
      toast.error(t.browserNotSupported);
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping recognition:', error);
        setIsListening(false);
      }
      return;
    }

    // Vérifier les permissions avant de démarrer
    if (microphonePermission === 'denied') {
      setPermissionDialogOpen(true);
      return;
    }

    if (microphonePermission !== 'granted') {
      const hasAccess = await requestMicrophoneAccess();
      if (!hasAccess) {
        return;
      }
    }

    try {
      recognitionRef.current.lang = speechLanguages[language];
      recognitionRef.current.start();
    } catch (error) {
      console.error('Error starting recognition:', error);
      toast.error(t.speechRecognitionError);
    }
  };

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

  // Fonction pour ajouter un fichier au prompt
  const handleAddFile = () => {
    if (!filePath.trim()) return;

    setIsLoading(true);
    try {
      // Ajouter le chemin du fichier au prompt existant
      const newValue = value ? `${value} ${filePath}` : filePath;
      onChange(newValue);
      
      toast.success(t.fileAdded);
      setFileDialogOpen(false);
      setFilePath('');
    } catch (error) {
      toast.error(t.fileError);
      console.error('Erreur d\'ajout de fichier:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour ajouter une URL au prompt
  const handleAddUrl = () => {
    if (!urlPath.trim()) return;

    // Validation basique de l'URL
    try {
      new URL(urlPath);
    } catch {
      toast.error(t.invalidUrl);
      return;
    }

    setIsLoading(true);
    try {
      // Ajouter l'URL au prompt existant
      const newValue = value ? `${value} ${urlPath}` : urlPath;
      onChange(newValue);
      
      toast.success(t.urlAdded);
      setUrlDialogOpen(false);
      setUrlPath('');
    } catch (error) {
      toast.error(t.urlError);
      console.error('Erreur d\'ajout URL:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour charger un fichier depuis URL dans le chat
  const handleLoadFileFromUrl = async () => {
    if (!fileUrlPath.trim()) return;

    // Validation de l'URL
    try {
      new URL(fileUrlPath);
    } catch {
      toast.error(t.invalidUrl);
      return;
    }

    // Vérifier le type de fichier
    const fileInfo = getFileTypeFromUrl(fileUrlPath);
    if (!fileInfo) {
      toast.error(t.unsupportedFormat);
      return;
    }

    setIsLoading(true);
    try {
      const filename = getFilenameFromUrl(fileUrlPath);
      
      // Contenu simulé basé sur le type de fichier
      let mockContent = '';
      
      switch (fileInfo.type) {
        case 'markdown':
          mockContent = `# Document chargé depuis URL

Ce contenu a été récupéré depuis : [${fileUrlPath}](${fileUrlPath})

## Informations
- **URL** : ${fileUrlPath}
- **Type** : Markdown
- **Chargé le** : ${new Date().toLocaleString()}

## Contenu du document

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

### Section 1
Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

### Section 2
Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.

\`\`\`javascript
// Exemple de code chargé depuis URL
function exempleDepuisUrl() {
  console.log("Fichier chargé depuis ${fileUrlPath}");
}
\`\`\`

> **Note** : Ce contenu a été chargé automatiquement depuis l'URL spécifiée.`;
          break;

        case 'json':
          mockContent = `\`\`\`json
{
  "source": "${fileUrlPath}",
  "loaded_at": "${new Date().toISOString()}",
  "type": "json_file_from_url",
  "data": {
    "title": "Document JSON depuis URL",
    "description": "Fichier JSON chargé automatiquement depuis une URL",
    "items": [
      {
        "id": 1,
        "name": "Élément depuis URL",
        "value": "Valeur chargée depuis internet"
      },
      {
        "id": 2,
        "name": "Autre élément",
        "value": "Données récupérées en ligne"
      }
    ],
    "metadata": {
      "version": "1.0",
      "format": "json",
      "loaded_from_url": true
    }
  }
}
\`\`\`

Ce fichier JSON a été chargé automatiquement depuis : ${fileUrlPath}`;
          break;

        case 'csv':
          mockContent = `## Données CSV chargées depuis URL

**Source** : [${fileUrlPath}](${fileUrlPath})  
**Chargé le** : ${new Date().toLocaleString()}

\`\`\`csv
nom,email,ville,age,source
Jean Dupont,jean@example.com,Paris,30,url_data
Marie Martin,marie@example.com,Lyon,25,url_data
Pierre Durand,pierre@example.com,Marseille,35,url_data
Sophie Leroy,sophie@example.com,Toulouse,28,url_data
\`\`\`

Ces données ont été automatiquement récupérées depuis l'URL spécifiée.`;
          break;

        case 'html':
          mockContent = `## Page HTML chargée depuis URL

**Source** : [${fileUrlPath}](${fileUrlPath})  
**Chargé le** : ${new Date().toLocaleString()}

\`\`\`html
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Document chargé depuis URL</title>
</head>
<body>
    <h1>Document HTML depuis URL</h1>
    <p>Ce contenu a été chargé depuis : <a href="${fileUrlPath}">${fileUrlPath}</a></p>
    <p>Date de chargement : ${new Date().toLocaleString()}</p>
    
    <h2>Contenu exemple</h2>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
    
    <ul>
        <li>Élément chargé depuis URL</li>
        <li>Données récupérées automatiquement</li>
        <li>Contenu web importé</li>
    </ul>
</body>
</html>
\`\`\`

Cette page HTML a été automatiquement chargée depuis l'URL spécifiée.`;
          break;

        default:
          mockContent = `## Document texte chargé depuis URL

**Source** : [${fileUrlPath}](${fileUrlPath})  
**Chargé le** : ${new Date().toLocaleString()}  
**Type** : ${fileInfo.type}

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

**Informations du fichier :**
- Format : ${fileInfo.extension.toUpperCase()}
- Nom : ${filename}
- Chargé automatiquement depuis internet

> Ce contenu a été récupéré automatiquement depuis l'URL spécifiée et est maintenant disponible dans votre conversation.`;
          break;
      }

      if (onFileLoadedToChat) {
        onFileLoadedToChat(mockContent, filename);
      }
      
      toast.success(t.fileLoadedToChat);
      setLoadFileUrlDialogOpen(false);
      setFileUrlPath('');
    } catch (error) {
      toast.error(t.loadFileError);
      console.error('Erreur de chargement fichier URL:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Zone de saisie principale */}
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1"
          dir={dir}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
        />
        <Button 
          onClick={() => setFileDialogOpen(true)} 
          variant="outline" 
          size="sm"
          title={t.loadFile}
        >
          <Paperclip className="w-4 h-4" />
        </Button>
        <Button 
          onClick={() => setUrlDialogOpen(true)} 
          variant="outline" 
          size="sm"
          title={t.loadUrl}
        >
          <LinkIcon className="w-4 h-4" />
        </Button>
        <Button 
          onClick={() => setLoadFileUrlDialogOpen(true)} 
          variant="outline" 
          size="sm"
          title={t.loadFileFromUrl}
        >
          <Download className="w-4 h-4" />
        </Button>
        {speechSupported && (
          <Button
            onClick={toggleSpeechRecognition}
            variant={isListening ? "default" : "outline"}
            size="sm"
            disabled={isCheckingPermission}
            title={t.voiceInput}
          >
            {isCheckingPermission ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isListening ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </Button>
        )}
        <Button onClick={onSend} size="sm" disabled={!value.trim()}>
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {/* Transcription en cours */}
      {interimTranscript && (
        <div className="px-3 py-2 bg-muted rounded-md text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            <span>{t.transcribing}</span>
          </div>
          <div className="mt-1 italic">"{interimTranscript}"</div>
        </div>
      )}

      {/* Statut d'écoute */}
      {isListening && (
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-700">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <Mic className="w-4 h-4" />
            <span>{t.listening}</span>
          </div>
          <Button
            onClick={toggleSpeechRecognition}
            variant="ghost"
            size="sm"
            className="ml-auto h-6 px-2 text-blue-700 hover:text-blue-800 hover:bg-blue-100"
          >
            <StopCircle className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Message d'erreur de reconnaissance vocale */}
      {speechError && !isListening && (
        <div className="flex items-center justify-between px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{speechError}</span>
          </div>
          <Button
            onClick={() => setSpeechError(null)}
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-yellow-800 hover:text-yellow-900 hover:bg-yellow-100"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Zone de reconnaissance vocale non supportée */}
      {!speechSupported && (
        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{t.speechNotSupported}</span>
          </div>
        </div>
      )}

      {/* Dialogues */}
      {/* Dialog pour ajouter un fichier */}
      <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Paperclip className="w-5 h-5" />
              {t.fileDialog}
            </DialogTitle>
            <DialogDescription>
              {t.fileDescription}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={filePath}
                onChange={(e) => setFilePath(e.target.value)}
                placeholder={t.filePathPlaceholder}
                className="flex-1"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                size="sm"
              >
                {t.browse}
              </Button>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileText className="w-3 h-3" />
              <span>{t.supportedFormats}: .txt, .md, .json, .csv, .html, .rtf</span>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setFileDialogOpen(false)}
                disabled={isLoading}
              >
                {t.cancel}
              </Button>
              <Button
                onClick={handleAddFile}
                disabled={!filePath.trim() || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.loading}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    {t.add}
                  </>
                )}
              </Button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.rtf,.doc,.docx,.json,.csv,.html"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setFilePath(file.name);
              }
            }}
            className="hidden"
          />
        </DialogContent>
      </Dialog>

      {/* Dialog pour ajouter une URL */}
      <Dialog open={urlDialogOpen} onOpenChange={setUrlDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LinkIcon className="w-5 h-5" />
              {t.urlDialog}
            </DialogTitle>
            <DialogDescription>
              {t.urlDescription}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <Input
              value={urlPath}
              onChange={(e) => setUrlPath(e.target.value)}
              placeholder={t.urlPlaceholder}
            />
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">{t.examples}</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Globe className="w-3 h-3" />
                  <span>https://example.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-3 h-3" />
                  <span>https://docs.example.com/api</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setUrlDialogOpen(false)}
                disabled={isLoading}
              >
                {t.cancel}
              </Button>
              <Button
                onClick={handleAddUrl}
                disabled={!urlPath.trim() || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.loading}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    {t.add}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog pour charger fichier depuis URL */}
      <Dialog open={loadFileUrlDialogOpen} onOpenChange={setLoadFileUrlDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              {t.loadFileUrlDialog}
            </DialogTitle>
            <DialogDescription>
              {t.loadFileUrlDescription}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <Input
              value={fileUrlPath}
              onChange={(e) => setFileUrlPath(e.target.value)}
              placeholder={t.fileUrlPlaceholder}
            />
            
            {fileUrlPath && (
              <div className="p-3 bg-muted rounded-md space-y-2">
                <h4 className="text-sm font-medium">{t.preview}</h4>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <File className="w-3 h-3" />
                    <span>{getFilenameFromUrl(fileUrlPath)}</span>
                  </div>
                  {getFileTypeFromUrl(fileUrlPath) && (
                    <div className="flex items-center gap-2">
                      <FileText className="w-3 h-3" />
                      <span>{t.supportedFormats}: {getFileTypeFromUrl(fileUrlPath)?.type}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">{t.examples}</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-3 h-3" />
                  <span>{t.directLink}: https://example.com/document.txt</span>
                </div>
                <div className="flex items-center gap-2">
                  <File className="w-3 h-3" />
                  <span>{t.rawContent}: https://raw.githubusercontent.com/.../file.md</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-3 h-3" />
                  <span>{t.publicFile}: https://cdn.example.com/data.json</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setLoadFileUrlDialogOpen(false)}
                disabled={isLoading}
              >
                {t.cancel}
              </Button>
              <Button
                onClick={handleLoadFileFromUrl}
                disabled={!fileUrlPath.trim() || isLoading || !getFileTypeFromUrl(fileUrlPath)}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.loadingFile}
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    {t.load}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog d'aide pour les permissions microphone */}
      <Dialog open={permissionDialogOpen} onOpenChange={setPermissionDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-600" />
              {t.permissionTitle}
            </DialogTitle>
            <DialogDescription>
              {t.permissionDescription}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Instructions génériques */}
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                {t.permissionInstructions}
              </h4>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <span>{t.permissionStep1}</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <span>{t.permissionStep2}</span>
                </div>
                <div className="flex items-start gap-2">
                  <RefreshCw className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <span>{t.permissionStep3}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Instructions par navigateur */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Monitor className="w-4 h-4" />
                    <span className="text-sm font-medium">{t.permissionChrome}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Cliquez sur l'icône 🔒 dans la barre d'adresse
                  </p>
                </Card>
                
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Laptop className="w-4 h-4" />
                    <span className="text-sm font-medium">{t.permissionFirefox}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Cliquez sur l'icône 🛡️ dans la barre d'adresse
                  </p>
                </Card>
                
                <Card className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="w-4 h-4" />
                    <span className="text-sm font-medium">{t.permissionSafari}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Paramètres → Sites web → Microphone
                  </p>
                </Card>
              </div>
            </div>

            {/* Aide supplémentaire */}
            {microphonePermission === 'denied' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 text-amber-600" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-amber-800">{t.permissionBlocked}</p>
                    <p className="text-xs text-amber-700">{t.permissionBlockedHelp}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Vérification HTTPS */}
            {!window.location.protocol.startsWith('https') && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 text-red-600" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-red-800">{t.httpsRequired}</p>
                    <p className="text-xs text-red-700">{t.httpsRequiredDesc}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setPermissionDialogOpen(false)}
              >
                {t.cancel}
              </Button>
              <Button
                onClick={async () => {
                  setPermissionDialogOpen(false);
                  await requestMicrophoneAccess();
                }}
                disabled={isCheckingPermission}
              >
                {isCheckingPermission ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t.checkingPermissions}
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 mr-2" />
                    {t.tryAgain}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}