import React, { useState } from 'react';
import { FolderGit2, Code, Globe, Plus, Trash2, ExternalLink } from 'lucide-react';

interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  metrics?: string;
}

export function FreelancerPortfolio() {
  const [projects, setProjects] = useState<PortfolioProject[]>(() => {
    const saved = localStorage.getItem('freelancer_portfolio_projects');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse portfolio projects:', e);
      }
    }
    return [
      {
        id: '1',
        title: 'Dense MoE Router with Custom CUDA Kernels',
        category: 'Deep Learning Optimization',
        description: 'Engineered a specialized dense Mixture-of-Experts routing layer, achieving 3.5x faster expert routing in inference serving by loading customized Triton kernels and mapping thread-block cache grids.',
        technologies: ['PyTorch', 'CUDA', 'Triton', 'C++', 'Deepspeed'],
        githubUrl: 'https://github.com/profile/cuda-moe-router',
        metrics: '350% Faster Inference Serving'
      },
      {
        id: '2',
        title: 'Autonomous Swarm Broker with LangGraph',
        category: 'Agentic Workflows',
        description: 'Constructed an autonomous team of 15 containerized agents negotiating legal compliance reviews. Implemented backoff retry schedules and local vector persistence databases to index intermediate states.',
        technologies: ['LangGraph', 'LangChain', 'FastAPI', 'Qdrant', 'Docker'],
        liveUrl: 'https://swarm-broker.demo.ai',
        githubUrl: 'https://github.com/profile/langgraph-swarm',
        metrics: 'SOC-2 Compliance Compliant'
      },
      {
        id: '3',
        title: 'BioGPT-7B Medical fine-tuning adapter',
        category: 'Fine-Tuning / NLP',
        description: 'Performed multi-task instruction fine-tuning on BioGPT using QLoRA. Configured custom reward predictors using Direct Preference Optimization (DPO) to reduce hallucinatory outputs.',
        technologies: ['Transformers', 'QLoRA', 'DeepSpeed', 'DPO', 'AWS'],
        githubUrl: 'https://github.com/profile/biogpt-medical',
        metrics: '0.04% Error Rate on PubMed Tests'
      }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('freelancer_portfolio_projects', JSON.stringify(projects));
  }, [projects]);

  const [newProject, setNewProject] = useState({
    title: '',
    category: 'Fine-Tuning / NLP',
    description: '',
    technologies: '',
    liveUrl: '',
    githubUrl: '',
    metrics: ''
  });

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title || !newProject.description) return;

    const techs = newProject.technologies
      ? newProject.technologies.split(',').map((t) => t.trim())
      : [];

    setProjects((prev) => [
      ...prev,
      {
        id: `project-${Date.now()}`,
        title: newProject.title,
        category: newProject.category,
        description: newProject.description,
        technologies: techs,
        liveUrl: newProject.liveUrl || undefined,
        githubUrl: newProject.githubUrl || undefined,
        metrics: newProject.metrics || undefined,
      }
    ]);

    setNewProject({
      title: '',
      category: 'Fine-Tuning / NLP',
      description: '',
      technologies: '',
      liveUrl: '',
      githubUrl: '',
      metrics: ''
    });
  };

  return (
    <div className="space-y-6" id="freelancer-portfolio-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">AI Engineering Portfolio Showcase</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Showcase your weights checkpoints, benchmark datasets, and serving systems.</p>
      </div>

      {/* Grid of Portfolio projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="portfolio-projects-grid">
        {projects.map((project) => (
          <div key={project.id} className="bg-black border border-white/10 hover:border-neon-green/30 rounded-[24px] p-6 flex flex-col justify-between transition duration-300 relative group overflow-hidden">
            <div className="space-y-3.5">
              <div className="flex justify-between items-center gap-2">
                <span className="text-[8px] font-mono font-bold text-neon-green bg-neon-green/10 border border-neon-green/30 px-2.5 py-0.5 rounded-full uppercase">
                  {project.category}
                </span>
                <button
                  onClick={() => setProjects((prev) => prev.filter((item) => item.id !== project.id))}
                  className="text-white/30 hover:text-rose-500 transition opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <h4 className="text-base font-black text-white uppercase tracking-tight">{project.title}</h4>
                {project.metrics && (
                  <span className="text-[10px] font-mono text-neon-green block mt-1 tracking-wider uppercase font-bold">
                    🚀 METRIC: {project.metrics}
                  </span>
                )}
              </div>

              <p className="text-xs text-white/60 leading-relaxed font-mono">{project.description}</p>

              <div className="flex flex-wrap gap-1">
                {project.technologies.map((t) => (
                  <span key={t} className="bg-white/5 text-white/70 border border-white/10 text-[8px] font-mono px-2 py-0.5 uppercase tracking-wider rounded-[8px]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-5 border-t border-white/5 mt-5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider text-white/50 hover:text-white transition"
                >
                  <Code className="w-3.5 h-3.5" /> Source Code <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider text-neon-green hover:underline transition"
                >
                  <Globe className="w-3.5 h-3.5 text-neon-green" /> Live Deploy <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add New Project Form */}
      <div className="bg-black border border-white/10 p-6 md:p-8 rounded-[24px]">
        <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-4 border-b border-white/5 mb-5 flex items-center gap-2">
          <Plus className="w-4 h-4 text-neon-green" /> Inject Portfolio Repository Artifact
        </h4>

        <form onSubmit={handleAddProject} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Project Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Fine-tune LLaMA-3 with custom dataset"
                value={newProject.title}
                onChange={(e) => setNewProject((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Category</label>
              <select
                value={newProject.category}
                onChange={(e) => setNewProject((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-neon-green font-mono outline-none focus:border-neon-green"
              >
                <option>Fine-Tuning / NLP</option>
                <option>Deep Learning Optimization</option>
                <option>Agentic Workflows</option>
                <option>Computer Vision</option>
                <option>MLOps Infrastructure</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Technologies (Comma separated)</label>
            <input
              type="text"
              placeholder="e.g. PyTorch, Triton, DeepSpeed, CUDA"
              value={newProject.technologies}
              onChange={(e) => setNewProject((prev) => ({ ...prev, technologies: e.target.value }))}
              className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">GitHub Repository Link</label>
              <input
                type="url"
                placeholder="https://github.com/user/project"
                value={newProject.githubUrl}
                onChange={(e) => setNewProject((prev) => ({ ...prev, githubUrl: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Demo / Live URL</label>
              <input
                type="url"
                placeholder="https://project.demo.ai"
                value={newProject.liveUrl}
                onChange={(e) => setNewProject((prev) => ({ ...prev, liveUrl: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Benchmark Metrics Obtained</label>
              <input
                type="text"
                placeholder="e.g. 15ms inference latency, 98.4% precision"
                value={newProject.metrics}
                onChange={(e) => setNewProject((prev) => ({ ...prev, metrics: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Project Engineering Abstract</label>
            <textarea
              rows={4}
              required
              placeholder="Outline the neural architectural choices, dataset formats, model sizes, hyperparameter tuning protocols, and results..."
              value={newProject.description}
              onChange={(e) => setNewProject((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full bg-[#050505] border border-white/10 rounded-[16px] p-4 text-xs text-white outline-none focus:border-neon-green font-mono leading-relaxed"
            />
          </div>

          <button
            type="submit"
            className="py-3.5 px-6 rounded-[16px] bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition duration-300"
          >
            Publish Project to Portfolio
          </button>
        </form>
      </div>
    </div>
  );
}
