import React, { useState, useEffect } from 'react';
import { ProjectBlueprint } from '../types';
import { 
  FolderGit2, 
  Trash2, 
  CheckCircle, 
  FileCode, 
  Sparkles, 
  Search, 
  Plus, 
  Copy, 
  Check, 
  AlertCircle,
  Cpu,
  Layers,
  Database,
  Eye,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProjectBlueprintsProps {
  onSelectBlueprint: (blueprint: ProjectBlueprint) => void;
  currentFormValues?: {
    title: string;
    category: string;
    budget: number;
    budgetType: 'fixed' | 'hourly';
    duration: string;
    level: 'Entry' | 'Intermediate' | 'Expert';
    skills: string;
    description: string;
  };
  onSaveCurrentAsBlueprint?: (name: string) => void;
}

const defaultSystemBlueprints: ProjectBlueprint[] = [
  {
    id: 'bp-sys-rag',
    blueprintName: 'GenAI RAG Pipeline Optimization',
    title: 'Hybrid Retriever & Reranking RAG Pipeline Optimization',
    category: 'Generative AI',
    budget: 8500,
    budgetType: 'fixed',
    duration: '3 Weeks',
    level: 'Expert',
    skills: 'PyTorch, Qdrant, Cohere, LangChain, Sentence-Transformers',
    description: 'We need an AI specialist to optimize our document search and retrieval system. Task includes building semantic/keyword hybrid indexing inside Qdrant, integrating Cohere Rerank v3, designing intelligent chunking heuristics, and implementing automated retrieval evaluation pipelines (Ragas framework).',
    isSystem: true
  },
  {
    id: 'bp-sys-fine-tune',
    blueprintName: 'LLaMA Fine-Tuning Service',
    title: 'Fine-tune LLaMA-3.1-70B on Domain-Specific Legal Contracts',
    category: 'Generative AI',
    budget: 18000,
    budgetType: 'fixed',
    duration: '1 Month',
    level: 'Expert',
    skills: 'PyTorch, HuggingFace, QLoRA, DeepSpeed, CUDA, Legal-BERT',
    description: 'We require an expert in model fine-tuning to train LLaMA-3.1-70B on our custom database of 100,000 corporate legal documents. Scope includes setting up supervised fine-tuning (SFT) with QLoRA, designing the dataset tokenization template, tuning hyperparameters to avoid catastrophic forgetting, and optimizing inference through vLLM deployment.',
    isSystem: true
  },
  {
    id: 'bp-sys-langgraph',
    blueprintName: 'AgenticLangGraph Workflow Swarm',
    title: 'AgenticLangGraph Workflow Swarm for Automated Customer Ingestion',
    category: 'Agentic AI',
    budget: 12000,
    budgetType: 'fixed',
    duration: '1 Month',
    level: 'Expert',
    skills: 'LangGraph, LangChain, OpenAI, FastAPI, Pydantic, PostgreSQL',
    description: 'Design and deploy a production-ready multi-agent robotic process automation workspace using LangGraph. The network needs an orchestrator agent that analyzes inputs, dispatches tasks to research/finance specialist agents, incorporates human-in-the-loop validation checkpoints, and uses structured Pydantic objects for safe database mutation.',
    isSystem: true
  },
  {
    id: 'bp-sys-vision',
    blueprintName: 'Vision Transformer Edge Retraining',
    title: 'Vision Transformer (ViT) Retraining & ONNX Quantization for Edge Devices',
    category: 'Computer Vision',
    budget: 9500,
    budgetType: 'fixed',
    duration: '3 Weeks',
    level: 'Expert',
    skills: 'PyTorch, ONNX, TensorRT, OpenCV, Jetson Nano, CUDA',
    description: 'Optimize a custom Vision Transformer model detecting surgical anomalies. You will load the pre-trained weights, fine-tune them on 15,000 labeled scans, compile the model to ONNX format, configure TensorRT-compatible INT8 quantization layers, and benchmark performance on edge simulator pipelines to guarantee <20ms latency.',
    isSystem: true
  },
  {
    id: 'bp-sys-triton',
    blueprintName: 'Custom Triton CUDA Kernels',
    title: 'Custom Triton / CUDA Attention Kernel Development for LLM Optimization',
    category: 'MLOps',
    budget: 150,
    budgetType: 'hourly',
    duration: '2 Weeks',
    level: 'Expert',
    skills: 'Triton, CUDA, C++, PyTorch, GPU Programming, Profiling',
    description: 'We are seeking a high-caliber low-level GPU Engineer to author high-performance CUDA/Triton kernels. The scope focuses on implementing a memory-efficient sparse attention block optimized for customized token masks. Deliverables include validated mathematical equivalence, FP16/BF16 kernel implementations, and PyTorch binding benchmarks.',
    isSystem: true
  }
];

export default function ProjectBlueprints({ 
  onSelectBlueprint, 
  currentFormValues,
  onSaveCurrentAsBlueprint 
}: ProjectBlueprintsProps) {
  
  const storageKey = 'ai_marketplace_project_blueprints';

  const [blueprints, setBlueprints] = useState<ProjectBlueprint[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const systemIds = defaultSystemBlueprints.map(b => b.id);
        const userCustomOnly = parsed.filter((b: any) => !systemIds.includes(b.id));
        return [...userCustomOnly, ...defaultSystemBlueprints];
      }
    } catch (e) {
      console.error('Error loading custom blueprints:', e);
    }
    return defaultSystemBlueprints;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [saveName, setSaveName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [previewBlueprint, setPreviewBlueprint] = useState<ProjectBlueprint | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(blueprints));
  }, [blueprints]);

  const handleSaveAsCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentFormValues || !saveName.trim()) return;

    const newBlueprint: ProjectBlueprint = {
      id: `bp-custom-${Date.now()}`,
      blueprintName: saveName.trim(),
      title: currentFormValues.title || 'Untitled Project',
      category: currentFormValues.category || 'Generative AI',
      budget: currentFormValues.budget || 5000,
      budgetType: currentFormValues.budgetType || 'fixed',
      duration: currentFormValues.duration || '1 Month',
      level: currentFormValues.level || 'Expert',
      skills: currentFormValues.skills || '',
      description: currentFormValues.description || '',
      isSystem: false
    };

    setBlueprints(prev => [newBlueprint, ...prev]);
    setSaveName('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    if (onSaveCurrentAsBlueprint) {
      onSaveCurrentAsBlueprint(newBlueprint.blueprintName);
    }
  };

  const handleDeleteBlueprint = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to permanently delete this project blueprint?')) {
      setBlueprints(prev => prev.filter(bp => bp.id !== id));
      if (previewBlueprint?.id === id) {
        setPreviewBlueprint(null);
      }
    }
  };

  const handleCopyCodeSnippet = (bp: ProjectBlueprint, e: React.MouseEvent) => {
    e.stopPropagation();
    const configText = JSON.stringify({
      title: bp.title,
      category: bp.category,
      budget: bp.budget,
      budgetType: bp.budgetType,
      duration: bp.duration,
      required_skills: bp.skills.split(',').map(s => s.trim()),
      scope_of_work: bp.description
    }, null, 2);

    navigator.clipboard.writeText(configText).then(() => {
      setCopiedId(bp.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const filteredBlueprints = blueprints.filter(bp => {
    const matchesSearch = 
      bp.blueprintName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bp.skills.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bp.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'All' || bp.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Generative AI':
        return <Sparkles className="w-4 h-4 text-neon-green" />;
      case 'Agentic AI':
        return <Cpu className="w-4 h-4 text-purple-400" />;
      case 'Computer Vision':
        return <Eye className="w-4 h-4 text-blue-400" />;
      default:
        return <Layers className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6" id="project-blueprints-panel">
      
      {/* Save Current Workspace Form as Blueprint */}
      {currentFormValues && currentFormValues.title && (
        <div className="bg-black border border-neon-green/30 p-5 rounded-none" id="save-blueprint-box">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-neon-green/10 border border-neon-green/30 text-neon-green">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <span className="text-[8px] font-mono font-bold tracking-widest text-neon-green uppercase">
                Active Creation Form State Captured
              </span>
              <h4 className="text-sm font-black text-white uppercase tracking-tight mt-1">
                Save current parameters as a Blueprint
              </h4>
              <p className="text-xs text-white/50 font-mono mt-0.5">
                Currently loaded: <span className="text-white">"{currentFormValues.title}"</span>. Perfect for recurring specialist hiring.
              </p>

              <form onSubmit={handleSaveAsCustom} className="mt-4 flex gap-2 max-w-lg">
                <input
                  type="text"
                  required
                  placeholder="e.g. Fine-Tuning Gig Standard"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  className="bg-[#050505] border border-white/20 focus:border-neon-green text-xs p-3 text-white outline-none rounded-none flex-1 font-mono"
                />
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black font-black text-[10px] rounded-none uppercase tracking-widest transition font-mono"
                >
                  Save Blueprint
                </button>
              </form>

              {saveSuccess && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs font-mono text-neon-green mt-2 flex items-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Template registered. You can now load this setup with 1-click in any post session.
                </motion.p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Blueprint Explorer Grid */}
      <div className="bg-[#050505] border border-white/10 p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-neon-green" /> Project Blueprint Repository
            </h4>
            <p className="text-[11px] text-white/40 mt-0.5">
              Select one of our verified neural pipelines or load your custom architectural layout templates.
            </p>
          </div>

          {/* Search and Category Filtering */}
          <div className="flex items-center gap-3 font-mono text-[10px]">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-white/35" />
              <input
                type="text"
                placeholder="Search blueprints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-black border border-white/10 pl-8 pr-3 py-2 text-xs text-white outline-none focus:border-neon-green placeholder:text-white/25 rounded-none w-48"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-black border border-white/10 text-white/70 p-2 text-[10px] outline-none rounded-none focus:border-neon-green"
            >
              <option value="All">All Categories</option>
              <option value="Generative AI">Generative AI</option>
              <option value="Agentic AI">Agentic AI</option>
              <option value="Computer Vision">Computer Vision</option>
              <option value="MLOps">MLOps</option>
            </select>
          </div>
        </div>

        {/* Blueprint Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBlueprints.map((bp) => {
            const isSelectedPreview = previewBlueprint?.id === bp.id;
            return (
              <div 
                key={bp.id} 
                className={`bg-black p-5 border transition relative flex flex-col justify-between group ${
                  isSelectedPreview 
                    ? 'border-neon-green shadow-[0_0_12px_rgba(0,255,148,0.1)]' 
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(bp.category)}
                      <span className="text-[8px] font-mono text-white/50 tracking-widest uppercase">
                        {bp.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition">
                      {bp.isSystem ? (
                        <span className="text-[7px] font-mono text-neon-green bg-neon-green/15 border border-neon-green/30 px-1.5 py-0.5 rounded-none font-bold uppercase tracking-wider">
                          SYSTEM DEFAULT
                        </span>
                      ) : (
                        <button
                          onClick={(e) => handleDeleteBlueprint(bp.id, e)}
                          className="p-1 text-white/45 hover:text-rose-500 transition"
                          title="Delete Custom Blueprint"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={(e) => handleCopyCodeSnippet(bp, e)}
                        className="p-1 text-white/45 hover:text-neon-green transition"
                        title="Copy configuration JSON"
                      >
                        {copiedId === bp.id ? (
                          <Check className="w-3.5 h-3.5 text-neon-green" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <h5 className="text-sm font-black text-white mt-3 uppercase tracking-tight font-mono">
                    {bp.blueprintName}
                  </h5>

                  <p className="text-xs font-bold text-white/70 uppercase mt-1 leading-snug">
                    {bp.title}
                  </p>

                  <p className="text-[11px] text-white/40 leading-relaxed font-mono mt-2 line-clamp-3">
                    {bp.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {bp.skills.split(',').slice(0, 3).map(sk => (
                      <span key={sk} className="text-[8px] font-mono text-white/50 bg-white/5 px-1.5 py-0.5 border border-white/10 uppercase">
                        {sk.trim()}
                      </span>
                    ))}
                    {bp.skills.split(',').length > 3 && (
                      <span className="text-[8px] font-mono text-neon-green bg-neon-green/5 px-1.5 py-0.5 border border-neon-green/10 uppercase">
                        +{bp.skills.split(',').length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
                  <div className="font-mono text-[10px]">
                    <span className="text-white/40">Budget: </span>
                    <strong className="text-neon-green">${bp.budget.toLocaleString()}</strong>
                    <span className="text-white/30 text-[8px] uppercase font-bold ml-1">
                      ({bp.budgetType})
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewBlueprint(isSelectedPreview ? null : bp)}
                      className="py-1 px-2.5 bg-transparent border border-white/15 hover:border-white/30 text-white text-[9px] uppercase font-bold font-mono tracking-wider"
                    >
                      Preview details
                    </button>
                    <button
                      onClick={() => onSelectBlueprint(bp)}
                      className="py-1 px-3 bg-neon-green hover:bg-emerald-400 text-black text-[9px] uppercase font-black font-mono tracking-widest shadow-[0_2px_8px_rgba(0,255,148,0.15)]"
                    >
                      Load Blueprint
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredBlueprints.length === 0 && (
            <div className="col-span-2 p-16 text-center border border-dashed border-white/10 text-white/30 font-mono text-xs uppercase tracking-widest">
              No matching blueprints found in template catalog.
            </div>
          )}
        </div>
      </div>

      {/* Blueprint Preview Panel Side-Drawer Modal */}
      <AnimatePresence>
        {previewBlueprint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setPreviewBlueprint(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-black border border-white/10 p-6 md:p-8 max-w-2xl w-full space-y-6 font-mono text-xs text-white"
            >
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div>
                  <span className="text-[8px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 uppercase tracking-wider font-bold">
                    PREVIEW BLUEPRINT CONFIG
                  </span>
                  <h4 className="text-base font-black text-white uppercase tracking-tight mt-2">
                    {previewBlueprint.blueprintName}
                  </h4>
                </div>
                <button 
                  onClick={() => setPreviewBlueprint(null)}
                  className="text-white/40 hover:text-rose-500 font-bold"
                >
                  [CLOSE]
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 bg-white/[0.01] p-4 border border-white/5">
                  <div>
                    <span className="text-white/40 text-[9px] uppercase tracking-wider block">Job Post Title</span>
                    <strong className="text-white text-xs uppercase block mt-0.5">{previewBlueprint.title}</strong>
                  </div>
                  <div>
                    <span className="text-white/40 text-[9px] uppercase tracking-wider block">Category Segment</span>
                    <strong className="text-neon-green text-xs uppercase block mt-0.5">{previewBlueprint.category}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 bg-white/[0.01] p-4 border border-white/5">
                  <div>
                    <span className="text-white/40 text-[9px] uppercase tracking-wider block">Target Capital Fund</span>
                    <strong className="text-white block mt-0.5">${previewBlueprint.budget.toLocaleString()} ({previewBlueprint.budgetType})</strong>
                  </div>
                  <div>
                    <span className="text-white/40 text-[9px] uppercase tracking-wider block">Est. Cycle Duration</span>
                    <strong className="text-white block mt-0.5">{previewBlueprint.duration}</strong>
                  </div>
                  <div>
                    <span className="text-white/40 text-[9px] uppercase tracking-wider block">Expertise Tier</span>
                    <strong className="text-white block mt-0.5">{previewBlueprint.level}</strong>
                  </div>
                </div>

                <div>
                  <span className="text-white/40 text-[9px] uppercase tracking-wider block mb-1">Required Skills Matrix</span>
                  <div className="flex flex-wrap gap-1.5">
                    {previewBlueprint.skills.split(',').map(s => (
                      <span key={s} className="text-[9px] bg-white/5 border border-white/10 px-2.5 py-0.5 font-mono text-white/80 uppercase">
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-white/40 text-[9px] uppercase tracking-wider block mb-1">Detailed Technical Scope of Work</span>
                  <p className="text-[11px] text-white/80 leading-relaxed bg-[#050505] p-4 border border-white/10 max-h-48 overflow-y-auto whitespace-pre-line">
                    {previewBlueprint.description}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => setPreviewBlueprint(null)}
                  className="py-2.5 px-4 bg-transparent border border-white/10 hover:border-white/20 text-white font-bold text-[10px] rounded-none uppercase tracking-widest transition"
                >
                  Go Back
                </button>
                <button
                  onClick={() => {
                    onSelectBlueprint(previewBlueprint);
                    setPreviewBlueprint(null);
                  }}
                  className="py-2.5 px-5 bg-neon-green hover:bg-emerald-400 text-black font-black text-[10px] rounded-none uppercase tracking-widest transition"
                >
                  Load this template into Post Form
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Informative Help Text */}
      <div className="p-4 bg-white/[0.01] border border-white/10 rounded-none text-xs text-white/50 leading-relaxed font-mono flex items-start gap-3">
        <Info className="w-4 h-4 text-neon-green shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white uppercase tracking-wider block mb-1">Leverage Recurrent Blueprints</span>
          Saving project blueprints helps lock down standard task descriptions, budget constraints, and core technical requirements, ensuring perfect alignment with developers in the escrow-funded hiring channel.
        </div>
      </div>

    </div>
  );
}
