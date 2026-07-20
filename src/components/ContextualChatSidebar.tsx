import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Sparkles, 
  BookOpen, 
  Briefcase, 
  Cpu, 
  Bot, 
  User, 
  CornerDownRight, 
  Loader2,
  FileCode,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Contract, UserProfile } from '../types';

interface ContextualChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  contracts: Contract[];
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

const TECH_DOCS_TOPICS = [
  { id: 'general', title: 'Late 2026 AI Best Practices', desc: 'SOTA model deployment & memory tuning' },
  { id: 'chunking', title: 'Semantic Chunking Logic', desc: 'Layout-aware text splitting mechanics' },
  { id: 'qdrant', title: 'Qdrant Hybrid Vector Search', desc: 'Dense + BM25 sparse search indexing' },
  { id: 'cohere', title: 'Cohere Rerank v3 API', desc: 'Context filtering & token optimization' },
  { id: 'ragas', title: 'Ragas Benchmarking', desc: 'Automated retrieval metrics evaluation' }
];

const PRESET_QUESTIONS: Record<string, string[]> = {
  general: [
    "What are the recommended fine-tuning hyperparameters for LLaMA-3.1-70B on 8x H100s?",
    "How does FP8 quantization compare to INT8 for real-time model inference?",
    "What is the standard compliance checklist for storing biometric data under GDPR?"
  ],
  chunking: [
    "How do I implement semantic chunking based on semantic similarity of contiguous sentences?",
    "Show a Python example of parsing structural layout blocks before chunking.",
    "How does semantic chunking affect the recall of down-stream RAG retrieval?"
  ],
  qdrant: [
    "Explain how to construct a hybrid search index in Qdrant with BM25 sparse parameters.",
    "Give me the Docker compose config for Qdrant and Prometheus monitoring in production.",
    "What is the best vector distance metric (Cosine, Dot, or L2) for Cohere v3 embeddings?"
  ],
  cohere: [
    "Provide a node.js express endpoint pattern integrating Cohere Rerank v3.",
    "How do I optimize cost by pruning the retrieved context size before reranking?",
    "Explain the technical difference between reranking and standard vector search scoring."
  ],
  ragas: [
    "How can I calculate faithfulness and answer correctness using Ragas?",
    "How do I generate a high-quality synth evaluation dataset using Gemini-3.5-flash?",
    "What baseline scores should a production-ready RAG pipeline meet?"
  ]
};

export default function ContextualChatSidebar({ isOpen, onClose, user, contracts }: ContextualChatSidebarProps) {
  const [activeContractId, setActiveContractId] = useState<string>('');
  const [activeTopicId, setActiveTopicId] = useState<string>('general');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize messages if list is empty
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: `Greetings, ${user.name || 'Specialist'}. I am your integrated AI Technical Solutions Architect. 
I have scanned your active workspace and pre-configured context loaders for your active gig.

Select an **Active Contract Context** or click any **Technical Topic Focus** to ask specific questions about API implementation, deployment configs, or requirements documentation.`,
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [user.name, messages.length]);

  // Set default active contract on mount
  useEffect(() => {
    const activeContracts = contracts.filter(c => c.status === 'active');
    if (activeContracts.length > 0 && !activeContractId) {
      setActiveContractId(activeContracts[0].id);
    }
  }, [contracts, activeContractId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const activeContract = contracts.find(c => c.id === activeContractId);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setError(null);
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const chatHistory = [...messages, userMsg].map(m => ({
        role: m.role,
        text: m.text
      }));

      // Gather matching topic info
      const topicObj = TECH_DOCS_TOPICS.find(t => t.id === activeTopicId);

      const response = await fetch('/api/chat-contextual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory,
          context: {
            contract: activeContract || null,
            technicalDocTopic: topicObj ? `${topicObj.title} - ${topicObj.desc}` : undefined
          }
        })
      });

      if (!response.ok) {
        throw new Error('API server returned error during neural inference.');
      }

      const data = await response.json();
      
      const modelMsg: Message = {
        id: `msg-model-${Date.now()}`,
        role: 'model',
        text: data.text || 'Inference completed, but response was empty.',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Connection timeout. Check your environment settings.');
    } finally {
      setLoading(false);
    }
  };

  const handlePresetClick = (question: string) => {
    handleSendMessage(question);
  };

  const clearChat = () => {
    setMessages([
      {
        id: `clear-${Date.now()}`,
        role: 'model',
        text: 'Telemetry logs reset. All contextual models are active. Ready for your next query.',
        timestamp: new Date().toISOString()
      }
    ]);
  };

  // Ultra-polished custom renderer for Markdown/Code Blocks to guarantee flawless aesthetics
  const renderMessageText = (text: string) => {
    if (!text) return null;

    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        // Extract language and code
        const lines = part.slice(3, -3).trim().split('\n');
        let language = 'code';
        let codeLines = lines;
        
        if (lines[0] && lines[0].length < 15 && !lines[0].includes(' ') && !lines[0].includes('=')) {
          language = lines[0];
          codeLines = lines.slice(1);
        }

        const codeContent = codeLines.join('\n');

        return (
          <div key={index} className="my-4 border border-white/10 rounded-none overflow-hidden">
            <div className="bg-white/5 px-3 py-1.5 border-b border-white/10 flex justify-between items-center text-[8px] font-mono tracking-wider uppercase text-white/45">
              <span className="flex items-center gap-1">
                <FileCode className="w-3 h-3 text-neon-green" /> {language} output
              </span>
              <button 
                onClick={() => navigator.clipboard.writeText(codeContent)}
                className="hover:text-neon-green transition cursor-pointer"
              >
                Copy Code
              </button>
            </div>
            <pre className="bg-black/90 p-3 overflow-x-auto text-[10px] font-mono text-[#00ff94] leading-relaxed scrollbar-thin select-all">
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      }

      // Format bold text, inline code, lists, and line breaks
      const inlineParts = part.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
      
      const formattedInline = inlineParts.map((subPart, subIndex) => {
        if (subPart.startsWith('`') && subPart.endsWith('`')) {
          return (
            <code key={subIndex} className="bg-white/10 text-neon-green px-1.5 py-0.5 rounded-none font-mono text-[9px] border border-white/5">
              {subPart.slice(1, -1)}
            </code>
          );
        }
        if (subPart.startsWith('**') && subPart.endsWith('**')) {
          return (
            <strong key={subIndex} className="text-white font-black">
              {subPart.slice(2, -2)}
            </strong>
          );
        }
        return subPart;
      });

      // Split by paragraphs / newlines to preserve hierarchy
      return (
        <span key={index} className="whitespace-pre-line leading-relaxed text-xs text-white/85">
          {formattedInline}
        </span>
      );
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/75 backdrop-blur-xs z-40 transition-opacity"
            onClick={onClose}
          />

          {/* Drawer Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
            className="fixed right-0 top-0 h-screen w-full sm:w-[480px] bg-black border-l border-white/15 z-50 flex flex-col shadow-[-8px_0_32px_rgba(0,0,0,0.8)]"
            id="contextual-ai-sidebar"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/15 bg-white/[0.01] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-none bg-neon-green/10 border border-neon-green/30 text-neon-green flex items-center justify-center">
                  <Bot className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    Workspace AI Architect <Sparkles className="w-3 h-3 text-neon-green" />
                  </h3>
                  <span className="text-[8px] font-mono text-neon-green uppercase tracking-widest block">
                    Telemetry: ONLINE & GROUNDED
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={clearChat}
                  className="py-1 px-2 border border-white/10 hover:border-white/30 text-white/50 hover:text-white font-mono text-[8px] uppercase tracking-widest rounded-none transition"
                  title="Clear Chat History"
                >
                  Reset Log
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 text-white/40 hover:text-white border border-transparent hover:border-white/10 rounded-none transition cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Context Loading Dashboard */}
            <div className="p-4 border-b border-white/10 bg-[#070707] space-y-3.5">
              {/* Contract Context Select */}
              <div>
                <label className="block text-[8px] font-mono uppercase tracking-widest text-white/50 mb-1 font-bold flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-neon-green" /> Project Requirements Context
                </label>
                <select
                  value={activeContractId}
                  onChange={(e) => {
                    setActiveContractId(e.target.value);
                    setMessages(prev => [
                      ...prev,
                      {
                        id: `ctx-${Date.now()}`,
                        role: 'model',
                        text: e.target.value 
                          ? `Context loaded for active gig. Ask me about milestones, deliverables, semantic chunking benchmarks, or hybrid search configurations.`
                          : `No specific contract loaded. Standing by for general systems architecture inquiries.`,
                        timestamp: new Date().toISOString()
                      }
                    ]);
                  }}
                  className="w-full bg-black border border-white/15 text-white text-[10px] font-mono p-2 rounded-none focus:border-neon-green focus:outline-none"
                >
                  <option value="">-- Direct System-Only Context --</option>
                  {contracts.filter(c => c.status === 'active').map(c => (
                    <option key={c.id} value={c.id}>
                      Gig: {c.jobTitle}
                    </option>
                  ))}
                </select>
                
                {activeContract && (
                  <div className="mt-1.5 px-2 py-1 bg-neon-green/5 border border-neon-green/20 text-[8px] font-mono text-neon-green uppercase tracking-wide flex justify-between">
                    <span>Client: {activeContract.clientName}</span>
                    <span>Budget locked: ${activeContract.budget.toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Technical Documentation Select Grid */}
              <div>
                <label className="block text-[8px] font-mono uppercase tracking-widest text-white/50 mb-1.5 font-bold flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-neon-green" /> Technical Documentation Topics
                </label>
                <div className="flex flex-wrap gap-1">
                  {TECH_DOCS_TOPICS.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        setActiveTopicId(topic.id);
                        setMessages(prev => [
                          ...prev,
                          {
                            id: `topic-${Date.now()}`,
                            role: 'model',
                            text: `Technical topic focus switched to **${topic.title}**. Ask me questions specifically addressing: *${topic.desc}* or click one of the suggested prompts below.`,
                            timestamp: new Date().toISOString()
                          }
                        ]);
                      }}
                      className={`px-2 py-1.5 text-[8px] font-mono border rounded-none text-left flex-1 min-w-[130px] transition duration-200 ${
                        activeTopicId === topic.id
                          ? 'bg-neon-green/10 text-neon-green border-neon-green'
                          : 'bg-black text-white/40 border-white/10 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <span className="block font-black uppercase text-[7px] tracking-wider truncate">{topic.title}</span>
                      <span className="block text-[6px] opacity-75 truncate">{topic.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scrollable Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#030303] space-y-4 scrollbar-thin">
              {messages.map((m) => {
                const isModel = m.role === 'model';
                return (
                  <div
                    key={m.id}
                    className={`flex gap-3 max-w-[90%] ${isModel ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                  >
                    {/* Icon Column */}
                    <div className={`w-6 h-6 rounded-none flex items-center justify-center shrink-0 border border-white/10 text-xs font-mono font-black ${
                      isModel ? 'bg-neon-green/10 text-neon-green' : 'bg-white/5 text-white'
                    }`}>
                      {isModel ? <Cpu className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    </div>

                    {/* Speech Bubble */}
                    <div className={`p-3 border rounded-none ${
                      isModel 
                        ? 'bg-black/40 border-white/10 text-white/90 shadow-sm' 
                        : 'bg-white/[0.02] border-neon-green/20 text-white'
                    }`}>
                      {renderMessageText(m.text)}
                      <span className="block text-[6px] font-mono text-white/30 text-right mt-1.5 uppercase">
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Error indicator */}
              {error && (
                <div className="p-3 bg-rose-950/20 border border-rose-500/30 text-rose-450 text-[10px] font-mono flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Streaming/Inference Loader */}
              {loading && (
                <div className="flex gap-3 max-w-[80%] mr-auto items-center animate-pulse">
                  <div className="w-6 h-6 rounded-none bg-neon-green/10 border border-neon-green/30 text-neon-green flex items-center justify-center shrink-0">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <span className="text-[8px] font-mono uppercase tracking-widest text-neon-green">
                    Formulating response pipeline...
                  </span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Suggested Prompts Shelf */}
            <div className="p-3 border-t border-white/10 bg-[#050505]">
              <span className="block text-[7px] font-mono uppercase tracking-widest text-white/40 mb-1.5 font-bold flex items-center gap-1">
                <CornerDownRight className="w-3 h-3 text-neon-green" /> Suggested Context Queries:
              </span>
              <div className="flex flex-col gap-1.5 max-h-24 overflow-y-auto pr-1 scrollbar-thin">
                {(PRESET_QUESTIONS[activeTopicId] || []).map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePresetClick(q)}
                    disabled={loading}
                    className="text-left py-1 px-2.5 bg-black hover:bg-[#111] border border-white/10 hover:border-white/20 text-white/70 hover:text-neon-green font-mono text-[9px] uppercase tracking-wide truncate transition duration-150 rounded-none disabled:opacity-40 disabled:pointer-events-none"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Footer */}
            <div className="p-4 border-t border-white/15 bg-white/[0.01]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputText);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask a technical question or query code snippets..."
                  className="flex-1 bg-black border border-white/20 focus:border-neon-green text-xs text-white p-3 rounded-none outline-none transition font-mono"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !inputText.trim()}
                  className="bg-neon-green hover:bg-emerald-400 disabled:bg-white/15 text-black disabled:text-white/40 px-4 flex items-center justify-center rounded-none transition font-black cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
