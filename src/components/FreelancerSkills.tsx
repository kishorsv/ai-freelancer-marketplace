import React, { useState } from 'react';
import { Sliders, Cpu, Sparkles, Plus, Trash2 } from 'lucide-react';

interface SkillCompetency {
  name: string;
  rating: number; // out of 100
  subcategories: string[];
}

export function FreelancerSkills() {
  const [skills, setSkills] = useState<SkillCompetency[]>([
    { name: 'LLM Fine-Tuning & Quantization', rating: 96, subcategories: ['QLoRA', 'DeepSpeed', 'DPO', 'AWQ'] },
    { name: 'Multi-Agent Autonomous Systems', rating: 92, subcategories: ['LangGraph', 'Swarm Networks', 'Autogen'] },
    { name: 'CUDA Kernel Tuning', rating: 78, subcategories: ['Triton', 'C++', 'Thread-Block mapping'] },
    { name: 'Inference Serving & Pipelines', rating: 88, subcategories: ['Triton Server', 'vLLM', 'FastAPI', 'gRPC'] },
    { name: 'Dense Retrieval & RAG', rating: 94, subcategories: ['Qdrant', 'Milvus', 'Semantic Chunking'] }
  ]);

  const [newSkill, setNewSkill] = useState({ name: '', rating: 80, subtech: '' });

  const handleRatingChange = (index: number, newRating: number) => {
    setSkills((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, rating: newRating } : item))
    );
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name) return;
    const subtechs = newSkill.subtech ? newSkill.subtech.split(',').map(s => s.trim()) : [];
    setSkills((prev) => [
      ...prev,
      {
        name: newSkill.name,
        rating: newSkill.rating,
        subcategories: subtechs
      }
    ]);
    setNewSkill({ name: '', rating: 80, subtech: '' });
  };

  // Find average rating
  const avgRating = Math.round(skills.reduce((sum, s) => sum + s.rating, 0) / skills.length);

  return (
    <div className="space-y-6" id="freelancer-skills-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">AI & ML Skills Competency Matrix</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Tune your verified competency parameters. Ratings are dynamically compared against system matching engines.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Summary / Telemetry stats */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-5 h-fit">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            Competency Telemetry
          </h4>

          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest">Average Competency Rating</span>
              <div className="flex items-baseline gap-1.5 mt-1.5">
                <span className="text-3xl font-mono font-black text-neon-green">{avgRating}%</span>
                <span className="text-[10px] font-mono text-white/40">Expert Bracket</span>
              </div>
            </div>

            <div className="p-4 bg-neon-green/5 border border-neon-green/10 rounded-[16px] space-y-2">
              <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Pipeline matching
              </span>
              <p className="text-[11px] text-white/70 font-mono leading-relaxed">
                By maintaining a score of <strong className="text-white">90%+ on Swarm architectures</strong>, your profile is prioritized on high-budget enterprise pipelines.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Skill Sliders */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-5">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Interactive Competency Tuner
            </h4>

            <div className="space-y-5">
              {skills.map((skill, index) => (
                <div key={skill.name} className="space-y-2 p-4 bg-white/[0.01] border border-white/5 rounded-[16px]">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase tracking-tight flex items-center gap-2">
                        <Cpu className="w-3.5 h-3.5 text-neon-green" /> {skill.name}
                      </h5>
                    </div>
                    <span className="text-xs font-mono font-bold text-neon-green bg-neon-green/10 px-2 py-0.5 rounded-full border border-neon-green/20">{skill.rating}%</span>
                  </div>

                  {/* Slider */}
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-mono text-white/35 uppercase">Entry</span>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={skill.rating}
                      onChange={(e) => handleRatingChange(index, Number(e.target.value))}
                      className="flex-1 accent-neon-green bg-white/10 h-1 rounded-full outline-none cursor-pointer"
                    />
                    <span className="text-[9px] font-mono text-neon-green uppercase font-bold">Expert</span>
                  </div>

                  {/* Subtech list */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skill.subcategories.map(sub => (
                      <span key={sub} className="bg-white/5 border border-white/10 text-[8px] font-mono px-2 py-0.5 uppercase tracking-wider text-white/60 rounded-[6px]">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add custom Skill Tag Form */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px]">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-3 border-b border-white/5 mb-4">
              Inject Custom ML Competency
            </h4>

            <form onSubmit={handleAddSkill} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Skill Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Reinforcement Learning (RLHF)"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Sub-architectures (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. PPO, GRPO, Reward modeling"
                    value={newSkill.subtech}
                    onChange={(e) => setNewSkill(prev => ({ ...prev, subtech: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-3 px-5 rounded-[16px] bg-white/5 hover:bg-neon-green hover:text-black border border-white/10 hover:border-neon-green text-white font-mono text-[10px] font-bold uppercase tracking-widest transition duration-300"
              >
                Append Competency Tag
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
