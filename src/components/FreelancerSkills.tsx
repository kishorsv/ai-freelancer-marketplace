import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Cpu, 
  Sparkles, 
  Plus, 
  Trash2, 
  Search, 
  Check, 
  X, 
  Filter, 
  Zap, 
  Award, 
  Layers, 
  RefreshCw,
  Tag,
  CheckCircle2,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';

export interface SkillCompetency {
  id: string;
  name: string;
  category: 'LLMs & GenAI' | 'Agentic Systems' | 'GPU & Hardware' | 'Vector DBs & RAG' | 'MLOps & Serving';
  rating: number; // 10 to 100
  subcategories: string[];
  isVerified?: boolean;
}

const PRESET_SKILL_LIBRARY: Omit<SkillCompetency, 'id'>[] = [
  // LLMs & GenAI
  { name: 'PyTorch', category: 'LLMs & GenAI', rating: 95, subcategories: ['Autograd', 'Distributed Data Parallel (DDP)', 'TorchScript', 'FSDP'] },
  { name: 'vLLM', category: 'LLMs & GenAI', rating: 90, subcategories: ['PagedAttention', 'Continuous Batching', 'Tensor Parallelism'] },
  { name: 'QLoRA & LoRA', category: 'LLMs & GenAI', rating: 94, subcategories: ['PEFT', 'BitsAndBytes', '4-bit Quantization', 'Adapter Merging'] },
  { name: 'DeepSpeed', category: 'LLMs & GenAI', rating: 88, subcategories: ['ZeRO-Stage 3', 'Offloading', 'Model Parallelism'] },
  { name: 'Hugging Face Transformers', category: 'LLMs & GenAI', rating: 96, subcategories: ['TRL', 'Datasets', 'Evaluate', 'Safetensors'] },
  { name: 'LLaMA-3 / 3.1 Alignment', category: 'LLMs & GenAI', rating: 92, subcategories: ['Supervised Fine-Tuning (SFT)', 'Chat Templates', 'Tokenizer Tuning'] },
  { name: 'DPO & GRPO Tuning', category: 'LLMs & GenAI', rating: 86, subcategories: ['Direct Preference Optimization', 'Reward Modeling', 'Reinforcement Learning'] },
  { name: 'Unsloth', category: 'LLMs & GenAI', rating: 89, subcategories: ['Fast Llama SFT', 'FlashAttention-2', 'Memory Efficient Backprop'] },
  { name: 'AWQ & GGUF Quantization', category: 'LLMs & GenAI', rating: 85, subcategories: ['AutoAWQ', 'llama.cpp', 'K-Quants', 'Matrix Multiplication'] },
  { name: 'Gemini API & SDK', category: 'LLMs & GenAI', rating: 95, subcategories: ['Function Calling', 'Structured JSON Output', 'Multimodal Context'] },

  // Agentic Systems
  { name: 'LangGraph', category: 'Agentic Systems', rating: 92, subcategories: ['State Graph', 'Persistence', 'Human-in-the-Loop', 'Cycle Control'] },
  { name: 'LangChain', category: 'Agentic Systems', rating: 90, subcategories: ['LCEL', 'Memory Retention', 'Custom Loaders', 'Tool Calling'] },
  { name: 'AutoGen & Swarms', category: 'Agentic Systems', rating: 88, subcategories: ['Multi-Agent Negotiation', 'Group Chat Manager', 'Code Execution'] },
  { name: 'CrewAI', category: 'Agentic Systems', rating: 86, subcategories: ['Task Delegation', 'Agent Roles', 'Process Flows'] },
  { name: 'DSPy', category: 'Agentic Systems', rating: 84, subcategories: ['Automatic Prompt Optimization', 'Teleprompters', 'Signatures'] },
  { name: 'LlamaIndex', category: 'Agentic Systems', rating: 91, subcategories: ['SubQuestionQueryEngine', 'Synthesizer', 'Custom Retrievers'] },

  // GPU & Hardware
  { name: 'CUDA Kernel Tuning', category: 'GPU & Hardware', rating: 82, subcategories: ['Triton', 'C++', 'Thread-Block Mapping', 'Shared Memory'] },
  { name: 'Triton (OpenAI)', category: 'GPU & Hardware', rating: 85, subcategories: ['JIT Compilation', 'GPU Memory Allocation', 'Fused Kernels'] },
  { name: 'TensorRT-LLM', category: 'GPU & Hardware', rating: 80, subcategories: ['FP8 Precision', 'Inference Engine', 'Engine Building'] },
  { name: 'FlashAttention-2/3', category: 'GPU & Hardware', rating: 91, subcategories: ['IO-Aware Attention', 'Sparsity Masks', 'Context Scaling'] },
  { name: 'ONNX Runtime', category: 'GPU & Hardware', rating: 87, subcategories: ['Graph Optimization', 'Quantization Tooling', 'Cross-Platform'] },

  // Vector DBs & RAG
  { name: 'Qdrant Vector Engine', category: 'Vector DBs & RAG', rating: 94, subcategories: ['HNSW Indexing', 'Payload Filtering', 'Quantized Vectors'] },
  { name: 'Milvus', category: 'Vector DBs & RAG', rating: 89, subcategories: ['Sharding', 'Knowhere Engine', 'IVF_FLAT'] },
  { name: 'Pinecone', category: 'Vector DBs & RAG', rating: 92, subcategories: ['Serverless Index', 'Metadata Filtering', 'Namespaces'] },
  { name: 'Hybrid Dense/Sparse Search', category: 'Vector DBs & RAG', rating: 93, subcategories: ['BM25 Sparse', 'SPLADE', 'Reciprocal Rank Fusion (RRF)'] },
  { name: 'Cohere Rerank v3', category: 'Vector DBs & RAG', rating: 95, subcategories: ['Cross-Encoder Reranking', 'Context Compression'] },
  { name: 'Ragas RAG Evaluation', category: 'Vector DBs & RAG', rating: 87, subcategories: ['Faithfulness', 'Answer Relevance', 'Context Recall'] },

  // MLOps & Serving
  { name: 'Triton Inference Server', category: 'MLOps & Serving', rating: 88, subcategories: ['Dynamic Batching', 'Model Ensembles', 'GRPC/HTTP'] },
  { name: 'Ray & Ray Serve', category: 'MLOps & Serving', rating: 86, subcategories: ['Distributed Training', 'Actor Autoscaling', 'Pipeline Deployment'] },
  { name: 'FastAPI & Async Pipelines', category: 'MLOps & Serving', rating: 95, subcategories: ['SSE Streaming', 'WebSockets', 'Pydantic v2', 'Background Tasks'] },
  { name: 'Kubernetes & KServe', category: 'MLOps & Serving', rating: 83, subcategories: ['GPU Pod Scheduling', 'KEDA Scaling', 'Helm Charts'] },
  { name: 'Docker Containerization', category: 'MLOps & Serving', rating: 92, subcategories: ['Multi-Stage Builds', 'NVIDIA Container Toolkit', 'CUDA Base Images'] }
];

const INITIAL_SKILLS: SkillCompetency[] = [
  { id: 'sk-1', name: 'LLM Fine-Tuning & Quantization', category: 'LLMs & GenAI', rating: 96, subcategories: ['QLoRA', 'DeepSpeed', 'DPO', 'AWQ'], isVerified: true },
  { id: 'sk-2', name: 'Multi-Agent Autonomous Systems', category: 'Agentic Systems', rating: 92, subcategories: ['LangGraph', 'Swarm Networks', 'Autogen'], isVerified: true },
  { id: 'sk-3', name: 'CUDA Kernel Tuning', category: 'GPU & Hardware', rating: 78, subcategories: ['Triton', 'C++', 'Thread-Block mapping'], isVerified: false },
  { id: 'sk-4', name: 'Inference Serving & Pipelines', category: 'MLOps & Serving', rating: 88, subcategories: ['Triton Server', 'vLLM', 'FastAPI', 'gRPC'], isVerified: true },
  { id: 'sk-5', name: 'Dense Retrieval & RAG', category: 'Vector DBs & RAG', rating: 94, subcategories: ['Qdrant', 'Milvus', 'Semantic Chunking'], isVerified: true }
];

interface FreelancerSkillsProps {
  user?: UserProfile;
  onUpdateUser?: (fields: Partial<UserProfile>) => void;
}

export function FreelancerSkills({ user, onUpdateUser }: FreelancerSkillsProps) {
  // Load skills from localStorage or defaults
  const [skills, setSkills] = useState<SkillCompetency[]>(() => {
    try {
      const saved = localStorage.getItem('ai_marketplace_skills_list');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load skills', e);
    }
    return INITIAL_SKILLS;
  });

  // Library Search and Filter State
  const [librarySearch, setLibrarySearch] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('All');
  
  // Active Skills Filter
  const [activeSkillsSearch, setActiveSkillsSearch] = useState('');

  // Custom Skill Add Form State
  const [isAddCustomOpen, setIsAddCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState<SkillCompetency['category']>('LLMs & GenAI');
  const [customRating, setCustomRating] = useState(85);
  const [customSubtechs, setCustomSubtechs] = useState('');

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to localStorage and user profile
  useEffect(() => {
    try {
      localStorage.setItem('ai_marketplace_skills_list', JSON.stringify(skills));
    } catch (e) {
      console.error(e);
    }

    if (onUpdateUser) {
      const skillNames = skills.map((s) => s.name);
      onUpdateUser({ skills: skillNames });
    }
  }, [skills]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Add skill from preset library
  const handleAddPresetSkill = (preset: Omit<SkillCompetency, 'id'>) => {
    if (skills.some((s) => s.name.toLowerCase() === preset.name.toLowerCase())) {
      showToast(`Skill "${preset.name}" is already in your profile!`);
      return;
    }

    const newEntry: SkillCompetency = {
      ...preset,
      id: `sk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      isVerified: false
    };

    setSkills((prev) => [newEntry, ...prev]);
    showToast(`Added "${preset.name}" tag to your profile tech stack.`);
  };

  // Remove skill
  const handleRemoveSkill = (id: string, skillName: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    showToast(`Removed "${skillName}" from your active skills.`);
  };

  // Rating change
  const handleRatingChange = (id: string, newRating: number) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, rating: newRating } : s))
    );
  };

  // Add Custom Skill
  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    if (skills.some((s) => s.name.toLowerCase() === customName.trim().toLowerCase())) {
      showToast(`Skill "${customName.trim()}" is already added.`);
      return;
    }

    const subArray = customSubtechs
      ? customSubtechs.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const newSkill: SkillCompetency = {
      id: `custom-sk-${Date.now()}`,
      name: customName.trim(),
      category: customCategory,
      rating: customRating,
      subcategories: subArray,
      isVerified: false
    };

    setSkills((prev) => [newSkill, ...prev]);
    setCustomName('');
    setCustomSubtechs('');
    setIsAddCustomOpen(false);
    showToast(`Custom skill "${newSkill.name}" added successfully.`);
  };

  // Reset to default presets
  const handleResetSkills = () => {
    if (window.confirm('Reset skills list to default expert configuration?')) {
      setSkills(INITIAL_SKILLS);
      showToast('Skills tech stack reset to default configuration.');
    }
  };

  // Filtered preset library
  const filteredLibrary = PRESET_SKILL_LIBRARY.filter((preset) => {
    const matchesCategory =
      activeCategoryFilter === 'All' || preset.category === activeCategoryFilter;
    const matchesSearch =
      preset.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
      preset.subcategories.some((sub) => sub.toLowerCase().includes(librarySearch.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Filtered active skills
  const filteredActiveSkills = skills.filter((sk) => {
    return (
      sk.name.toLowerCase().includes(activeSkillsSearch.toLowerCase()) ||
      sk.category.toLowerCase().includes(activeSkillsSearch.toLowerCase()) ||
      sk.subcategories.some((sub) => sub.toLowerCase().includes(activeSkillsSearch.toLowerCase()))
    );
  });

  // Average competency calculation
  const avgRating = skills.length > 0
    ? Math.round(skills.reduce((sum, s) => sum + s.rating, 0) / skills.length)
    : 0;

  const categoriesCount = new Set(skills.map((s) => s.category)).size;

  return (
    <div className="space-y-6 text-left font-sans" id="freelancer-skills-editor-root">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="p-3.5 bg-neon-green/10 border border-neon-green/40 text-neon-green font-mono text-xs flex items-center justify-between shadow-[0_0_20px_rgba(0,255,148,0.15)]"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neon-green shrink-0" />
              <span className="font-bold tracking-wide">{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-white/60 hover:text-white ml-4"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Main Control Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-white uppercase tracking-tight font-mono">
              SKILLS & TECH STACK EDITOR
            </h3>
            <span className="bg-neon-green/10 text-neon-green border border-neon-green/30 text-[9px] font-mono font-bold px-2 py-0.5 uppercase">
              {skills.length} TAGS ACTIVE
            </span>
          </div>
          <p className="text-xs text-white/50 font-mono mt-0.5">
            Manage your verified AI frameworks, hardware tuning capabilities, and agentic orchestration stack.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddCustomOpen(!isAddCustomOpen)}
            className="px-3.5 py-2 bg-neon-green/10 hover:bg-neon-green text-neon-green hover:text-black border border-neon-green/30 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Inject Custom Skill</span>
          </button>

          <button
            type="button"
            onClick={handleResetSkills}
            title="Reset to default skills"
            className="p-2 bg-black hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Telemetry Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
        <div className="bg-black p-4 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[9px] text-white/40 uppercase block">Average Competency Rating</span>
            <span className="text-2xl font-black text-neon-green mt-1 block">{avgRating}%</span>
          </div>
          <Sliders className="w-6 h-6 text-neon-green/40" />
        </div>

        <div className="bg-black p-4 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[9px] text-white/40 uppercase block">Active Tech Domains</span>
            <span className="text-2xl font-black text-white mt-1 block">{categoriesCount} / 5</span>
          </div>
          <Layers className="w-6 h-6 text-white/30" />
        </div>

        <div className="bg-black p-4 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[9px] text-white/40 uppercase block">Matching Engine Priority</span>
            <span className="text-2xl font-black text-amber-400 mt-1 block">
              {avgRating >= 85 ? '3.5x BOOST' : '1.2x BOOST'}
            </span>
          </div>
          <Zap className="w-6 h-6 text-amber-400/50" />
        </div>
      </div>

      {/* Custom Skill Injector Collapsible Form */}
      <AnimatePresence>
        {isAddCustomOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form
              onSubmit={handleAddCustomSubmit}
              className="bg-[#080808] border-2 border-neon-green/40 p-5 space-y-4 font-mono text-xs"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-2">
                <span className="text-xs font-bold text-neon-green uppercase flex items-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add Custom Skill or Tech Stack Component
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddCustomOpen(false)}
                  className="text-white/40 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] text-white/50 uppercase block font-bold">
                    Skill / Framework Name *
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    required
                    placeholder="e.g. Reinforcement Learning (RLHF/GRPO)"
                    className="w-full bg-black text-white p-2.5 border border-white/20 focus:border-neon-green focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-white/50 uppercase block font-bold">
                    Domain Category
                  </label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as any)}
                    className="w-full bg-black text-white p-2.5 border border-white/20 focus:border-neon-green focus:outline-none"
                  >
                    <option value="LLMs & GenAI">LLMs & GenAI</option>
                    <option value="Agentic Systems">Agentic Systems</option>
                    <option value="GPU & Hardware">GPU & Hardware</option>
                    <option value="Vector DBs & RAG">Vector DBs & RAG</option>
                    <option value="MLOps & Serving">MLOps & Serving</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] text-white/50 font-bold uppercase">
                    <span>Proficiency Score</span>
                    <span className="text-neon-green">{customRating}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={customRating}
                    onChange={(e) => setCustomRating(Number(e.target.value))}
                    className="w-full accent-neon-green cursor-pointer mt-2"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-white/50 uppercase block font-bold">
                  Sub-Architectures or Libraries (Comma Separated)
                </label>
                <input
                  type="text"
                  value={customSubtechs}
                  onChange={(e) => setCustomSubtechs(e.target.value)}
                  placeholder="e.g. PPO, Reward Modeling, KL Divergence Penalty"
                  className="w-full bg-black text-white p-2.5 border border-white/20 focus:border-neon-green focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCustomOpen(false)}
                  className="px-4 py-2 bg-black border border-white/20 text-white/60 hover:text-white uppercase font-bold text-[10px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-neon-green hover:bg-emerald-400 text-black font-black uppercase text-[10px] tracking-wider cursor-pointer"
                >
                  Inject Tag Into Profile
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section 1: Searchable Preset Skills Library */}
      <div className="bg-black border border-white/10 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-neon-green" />
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              SEARCH & ADD FROM SPECIALIZED AI SKILL CATALOGUE
            </h4>
          </div>
          <span className="text-[10px] font-mono text-white/40">
            Click any tag to add it instantly to your profile stack.
          </span>
        </div>

        {/* Search Bar & Category Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              placeholder="Search 30+ specialized AI skills e.g. PyTorch, vLLM, Triton, LangGraph, Qdrant..."
              className="w-full bg-[#050505] text-xs font-mono text-white pl-8 pr-8 py-2.5 border border-white/15 focus:border-neon-green focus:outline-none placeholder-white/30"
            />
            {librarySearch && (
              <button
                type="button"
                onClick={() => setLibrarySearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1 font-mono text-[10px] shrink-0">
            {['All', 'LLMs & GenAI', 'Agentic Systems', 'GPU & Hardware', 'Vector DBs & RAG', 'MLOps & Serving'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategoryFilter(cat)}
                className={`px-3 py-2 border transition cursor-pointer uppercase ${
                  activeCategoryFilter === cat
                    ? 'bg-neon-green/20 border-neon-green text-neon-green font-bold'
                    : 'bg-[#050505] border-white/10 text-white/50 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Skill Library Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
          {filteredLibrary.length === 0 ? (
            <div className="col-span-full p-6 text-center text-xs font-mono text-white/40 border border-dashed border-white/10">
              No matching skill tags found for "{librarySearch}". Try searching for another framework or use "Inject Custom Skill" above.
            </div>
          ) : (
            filteredLibrary.map((preset) => {
              const isAlreadyAdded = skills.some(
                (s) => s.name.toLowerCase() === preset.name.toLowerCase()
              );

              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => !isAlreadyAdded && handleAddPresetSkill(preset)}
                  disabled={isAlreadyAdded}
                  className={`p-2.5 text-left font-mono text-xs border transition flex items-center justify-between group ${
                    isAlreadyAdded
                      ? 'bg-white/[0.02] border-white/10 text-white/40 cursor-not-allowed'
                      : 'bg-[#050505] border-white/15 text-white hover:border-neon-green hover:bg-neon-green/5 cursor-pointer'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="flex items-center gap-1.5">
                      <Cpu className={`w-3 h-3 ${isAlreadyAdded ? 'text-white/20' : 'text-neon-green'}`} />
                      <span className="font-bold truncate">{preset.name}</span>
                    </div>
                    <span className="text-[9px] text-white/40 block mt-0.5 truncate">
                      {preset.category} • {preset.subcategories.slice(0, 2).join(', ')}
                    </span>
                  </div>

                  <div className="shrink-0">
                    {isAlreadyAdded ? (
                      <span className="text-[9px] text-neon-green/60 font-bold uppercase flex items-center gap-1">
                        <Check className="w-3 h-3" /> ADDED
                      </span>
                    ) : (
                      <span className="text-[9px] text-neon-green bg-neon-green/10 px-2 py-1 border border-neon-green/30 group-hover:bg-neon-green group-hover:text-black font-bold uppercase transition">
                        + ADD
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Section 2: Active Profile Skills Stack & Competency Tuner */}
      <div className="bg-black border border-white/10 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-3">
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-neon-green" /> ACTIVE DECLARED TECH STACK ({skills.length})
            </h4>
            <p className="text-[10px] text-white/40 font-mono mt-0.5">
              Adjust your proficiency level sliders or click the <X className="w-3 h-3 inline text-rose-400" /> icon to remove any skill tag from your profile.
            </p>
          </div>

          <div className="w-full sm:w-64 relative">
            <Search className="w-3 h-3 text-white/30 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={activeSkillsSearch}
              onChange={(e) => setActiveSkillsSearch(e.target.value)}
              placeholder="Filter active skills..."
              className="w-full bg-[#050505] text-[10px] font-mono text-white pl-7 pr-2 py-1.5 border border-white/15 focus:border-neon-green focus:outline-none"
            />
          </div>
        </div>

        {/* Active Skills Cards List */}
        <div className="space-y-3" id="active-skills-list">
          {filteredActiveSkills.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-white/40 border border-dashed border-white/10 space-y-2">
              <Tag className="w-6 h-6 text-white/20 mx-auto" />
              <p>No active skills match your search query.</p>
              <button
                type="button"
                onClick={() => setActiveSkillsSearch('')}
                className="text-[10px] text-neon-green underline uppercase cursor-pointer"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            filteredActiveSkills.map((sk) => (
              <motion.div
                key={sk.id}
                layout
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#050505] border border-white/10 p-4 space-y-3 hover:border-white/20 transition group"
              >
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-neon-green" />
                        {sk.name}
                      </span>
                      <span className="text-[8px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/20 px-2 py-0.5 uppercase">
                        {sk.category}
                      </span>
                      {sk.isVerified && (
                        <span className="text-[8px] font-mono text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 uppercase flex items-center gap-1 font-bold">
                          <Award className="w-2.5 h-2.5" /> VERIFIED
                        </span>
                      )}
                    </div>

                    {/* Subcategories */}
                    {sk.subcategories.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {sk.subcategories.map((sub) => (
                          <span
                            key={sub}
                            className="bg-white/5 border border-white/10 text-[8px] font-mono text-white/60 px-2 py-0.5 uppercase"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 font-mono">
                    <div className="text-right">
                      <span className="text-sm font-black text-neon-green block">
                        {sk.rating}%
                      </span>
                      <span className="text-[8px] text-white/40 uppercase block">
                        {sk.rating >= 90
                          ? 'EXPERT'
                          : sk.rating >= 75
                          ? 'ADVANCED'
                          : sk.rating >= 50
                          ? 'INTERMEDIATE'
                          : 'NOVICE'}
                      </span>
                    </div>

                    {/* Remove Skill Tag Button */}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(sk.id, sk.name)}
                      title={`Remove ${sk.name} skill`}
                      className="p-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-black border border-rose-500/20 transition cursor-pointer rounded-none ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Competency Range Slider */}
                <div className="flex items-center gap-3 pt-1 font-mono text-[9px] text-white/40">
                  <span className="uppercase">10%</span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="1"
                    value={sk.rating}
                    onChange={(e) => handleRatingChange(sk.id, Number(e.target.value))}
                    className="flex-1 accent-neon-green cursor-pointer"
                  />
                  <span className="uppercase text-neon-green font-bold">100%</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default FreelancerSkills;
