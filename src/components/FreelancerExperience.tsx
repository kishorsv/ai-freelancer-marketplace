import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, Calendar, CheckSquare } from 'lucide-react';

interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  deliverables: string[];
}

export function FreelancerExperience() {
  const [entries, setEntries] = useState<ExperienceEntry[]>([
    {
      id: '1',
      role: 'Staff ML Engineer (Contractor)',
      company: 'Aperture Cognitive Systems',
      period: 'Jan 2024 - Present',
      description: 'Architecting pre-training datasets and dense-mixture-of-experts training routines. Configured Kubernetes-orchestrated H100 clusters running Megatron-LM for dense parameter routing, resolving synchronization bottlenecks.',
      deliverables: [
        'Cut training run-time failures by 40% with automated cluster heartbeats.',
        'Fine-tuned sparse custom decoders resulting in a 25% reduction in output latency.'
      ]
    },
    {
      id: '2',
      role: 'Senior NLP Researcher',
      company: 'OmniDoc Corp AI Labs',
      period: 'Mar 2022 - Dec 2023',
      description: 'Researched retrieval-augmented generation architectures on distributed token databases. Specialized in semantic chunking strategies, utilizing local sliding-scale transformers to evaluate context boundary parameters.',
      deliverables: [
        'Deployed production vector RAG indexes handling 10M documents with sub-25ms response.',
        'Co-authored 3 patent filings regarding autonomous tokenization schemes.'
      ]
    }
  ]);

  const [newEntry, setNewEntry] = useState({
    role: '',
    company: '',
    period: '',
    description: '',
    deliverables: ''
  });

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.role || !newEntry.company) return;

    const deliverablesList = newEntry.deliverables
      ? newEntry.deliverables.split('\n').filter((d) => d.trim().length > 0)
      : [];

    setEntries((prev) => [
      ...prev,
      {
        id: `exp-${Date.now()}`,
        role: newEntry.role,
        company: newEntry.company,
        period: newEntry.period,
        description: newEntry.description,
        deliverables: deliverablesList
      }
    ]);

    setNewEntry({
      role: '',
      company: '',
      period: '',
      description: '',
      deliverables: ''
    });
  };

  return (
    <div className="space-y-6" id="freelancer-experience-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">AI & Research Experience Timeline</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Chronicle past contract roles, foundational model research, and enterprise deliveries.</p>
      </div>

      {/* Experience Timeline */}
      <div className="relative border-l border-white/10 ml-4 space-y-8" id="experience-timeline">
        {entries.map((entry) => (
          <div key={entry.id} className="relative pl-8 group">
            {/* Timeline bullet */}
            <div className="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-neon-green border-2 border-black group-hover:scale-125 transition-transform"></div>

            <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-3 hover:border-neon-green/20 transition duration-300">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-neon-green" /> {entry.role}
                  </h4>
                  <span className="text-xs text-neon-green font-mono">{entry.company}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-white/40 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {entry.period}
                  </span>
                  <button
                    onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
                    className="text-white/20 hover:text-rose-500 transition opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-white/70 leading-relaxed font-mono">{entry.description}</p>

              {entry.deliverables.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="block text-[9px] font-mono font-bold uppercase tracking-widest text-white/40">Key Deliverables & Benchmarks:</span>
                  <ul className="space-y-1 text-xs font-mono text-white/80 leading-relaxed pl-1">
                    {entry.deliverables.map((del, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckSquare className="w-3.5 h-3.5 text-neon-green shrink-0 mt-0.5" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add New Experience Entry */}
      <div className="bg-black border border-white/10 p-6 md:p-8 rounded-[24px]">
        <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-4 border-b border-white/5 mb-5 flex items-center gap-2">
          <Plus className="w-4 h-4 text-neon-green" /> Inject Past Professional Milestones
        </h4>

        <form onSubmit={handleAddEntry} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Role Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Lead Generative AI Architect"
                value={newEntry.role}
                onChange={(e) => setNewEntry((prev) => ({ ...prev, role: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Company / Laboratory</label>
              <input
                type="text"
                required
                placeholder="e.g. OpenAI Research Labs"
                value={newEntry.company}
                onChange={(e) => setNewEntry((prev) => ({ ...prev, company: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Period / Dates</label>
              <input
                type="text"
                required
                placeholder="e.g. Aug 2021 - Dec 2023"
                value={newEntry.period}
                onChange={(e) => setNewEntry((prev) => ({ ...prev, period: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Role Engineering Abstract</label>
            <textarea
              rows={3}
              required
              placeholder="Detail the technical stack, deep learning models configured, data pipelines designed, and cluster setups utilized..."
              value={newEntry.description}
              onChange={(e) => setNewEntry((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full bg-[#050505] border border-white/10 rounded-[16px] p-4 text-xs text-white outline-none focus:border-neon-green font-mono leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Key Benchmarks / Metrics Delivered (One per line)</label>
            <textarea
              rows={3}
              placeholder="e.g. Optimised weight training loop to save $45,000 GPU spend&#10;Achieved 99.1% parsing fidelity on unstructured invoice pipelines"
              value={newEntry.deliverables}
              onChange={(e) => setNewEntry((prev) => ({ ...prev, deliverables: e.target.value }))}
              className="w-full bg-[#050505] border border-white/10 rounded-[16px] p-4 text-xs text-white outline-none focus:border-neon-green font-mono leading-relaxed"
            />
          </div>

          <button
            type="submit"
            className="py-3.5 px-6 rounded-[16px] bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition duration-300"
          >
            Append Work Experience Block
          </button>
        </form>
      </div>
    </div>
  );
}
