import { toast } from 'sonner';
import { generateAgentResponse } from './agentUtils';
import { ChatMessage, AIAgentType, LLMType, LLMModel } from '../types';
import { checkUserAccess, checkAgentAccess, checkLLMAccess, consumeTokens, getAccessErrorMessage } from './accessControl';

// Fonction pour envoyer un message
export const handleSendMessage = async (
  chatInput: string,
  setChatInput: React.Dispatch<React.SetStateAction<string>>,
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>,
  selectedLLMs: LLMType[],
  currentAgent: AIAgentType,
  llmModels: Record<LLMType, LLMModel>,
  t: any,
  userInfo?: any
) => {
  if (!chatInput.trim()) return;

  if (selectedLLMs.length === 0) {
    toast.error(t.noLLMSelected);
    return;
  }

  // Vérifier l'accès utilisateur
  if (userInfo) {
    const accessCheck = checkUserAccess(userInfo, 10); // 10 jetons pour un chat
    if (!accessCheck.canAccessAI) {
      toast.error(getAccessErrorMessage(accessCheck, t));
      return;
    }

    // Vérifier l'accès à l'agent
    const agentCheck = checkAgentAccess(userInfo, currentAgent);
    if (!agentCheck.canUseAgent) {
      toast.error(getAccessErrorMessage(agentCheck, t));
      return;
    }

    // Vérifier l'accès aux LLMs
    for (const llm of selectedLLMs) {
      const llmCheck = checkLLMAccess(userInfo, llm);
      if (!llmCheck.canUseLLM) {
        toast.error(`${llmModels[llm].name}: ${getAccessErrorMessage(llmCheck, t)}`);
        return;
      }
    }

    // Consommer les jetons
    const consumption = await consumeTokens(userInfo, 'chat', chatInput.length);
    if (!consumption.success) {
      toast.error(consumption.error || 'Erreur lors de la consommation des jetons');
      return;
    }

    // Mettre à jour le solde utilisateur (si fonction fournie)
    if (consumption.tokensConsumed > 0) {
      toast.info(`${consumption.tokensConsumed} jetons consommés. Solde: ${consumption.remainingTokens.toLocaleString()}`);
    }
  }
  const userMessage: ChatMessage = {
    id: Date.now().toString(),
    role: 'user',
    content: chatInput,
    timestamp: new Date()
  };

  setChatMessages(prev => [...prev, userMessage]);
  setChatInput('');

  setTimeout(() => {
    const response = generateAgentResponse(userMessage.content, currentAgent, selectedLLMs, llmModels);
    
    const aiResponse: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      llmUsed: selectedLLMs
    };
    setChatMessages(prev => [...prev, aiResponse]);
  }, 1000);
};

// Fonction pour changer d'agent
export const handleAgentChange = (
  newAgent: AIAgentType,
  setCurrentAgent: React.Dispatch<React.SetStateAction<AIAgentType>>,
  aiAgents: any,
  t: any
) => {
  setCurrentAgent(newAgent);
  toast.success(`${t.agentChanged}: ${aiAgents[newAgent].name}`);
};

// Fonction pour toggler un LLM
export const handleLLMToggle = (
  llmId: LLMType,
  selectedLLMs: LLMType[],
  setSelectedLLMs: React.Dispatch<React.SetStateAction<LLMType[]>>,
  llmModels: Record<LLMType, LLMModel>,
  t: any
) => {
  const newSelection = selectedLLMs.includes(llmId)
    ? selectedLLMs.filter(id => id !== llmId)
    : [...selectedLLMs, llmId];
  
  setSelectedLLMs(newSelection);
  
  if (newSelection.length > 0) {
    const llmNames = newSelection.map(id => llmModels[id].name).join(', ');
    toast.success(`${t.llmChanged}: ${llmNames}`);
  }
};

// Fonction pour effacer le chat
export const handleClearChat = (
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>,
  t: any
) => {
  setChatMessages([]);
  toast.success(t.chatCleared);
};