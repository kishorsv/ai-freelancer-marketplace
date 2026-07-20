import React, { useState } from 'react';
import { FileText, Award, GraduationCap, Sparkles, Plus, Trash2, Download } from 'lucide-react';

interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string[];
}

interface ResumeEducation {
  id: string;
  degree: string;
  school: string;
  year: string;
}

export function FreelancerResume() {
  const [summary, setSummary] = useState(
    'Distinguished Deep Learning Engineer specializing in Large Language Model fine-tuning, dense-retrieval vector pipelines, and autonomous multi-agent orchestration. Veteran contributor to neural model serving, optimizing inference latency with Triton and custom CUDA kernels.'
  );

  const [education, setEducation] = useState<ResumeEducation[]>([
    { id: '1', degree: 'M.S. in Computer Science (Specialization in Machine Learning)', school: 'Stanford University', year: '2022' },
    { id: '2', degree: 'B.S. in Cognitive Science & Engineering', school: 'MIT', year: '2020' },
  ]);

  const [publications, setPublications] = useState<string[]>([
    'Scaling Laws of Sparse MoE Decoders in Conversational Agents (NeurIPS 2024)',
    'Retrieval-Augmented Guidance in Multi-Agent Autonomous Workspaces (ICML 2023)',
  ]);

  const [newDegree, setNewDegree] = useState({ degree: '', school: '', year: '' });
  const [newPublication, setNewPublication] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const handleAddEducation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDegree.degree || !newDegree.school) return;
    setEducation((prev) => [
      ...prev,
      { id: `edu-${Date.now()}`, ...newDegree }
    ]);
    setNewDegree({ degree: '', school: '', year: '' });
  };

  const handleAddPublication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPublication) return;
    setPublications((prev) => [...prev, newPublication]);
    setNewPublication('');
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Your Premium AI-Formatted Technical Resume has been generated and compiled into a secure PDF. Download completed.');
    }, 2000);
  };

  return (
    <div className="space-y-6" id="freelancer-resume-panel">
      {/* Top action header */}
      <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-tight">AI-Proctored Resume Builder</h3>
          <p className="text-xs text-white/50 font-mono mt-0.5">Optimize technical keyword matching for enterprise ML gigs.</p>
        </div>
        <button
          onClick={handleExportPDF}
          disabled={isExporting}
          className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-[16px] uppercase tracking-widest transition flex items-center gap-2"
        >
          {isExporting ? (
            <span className="flex items-center gap-1.5 animate-pulse">
              Generating PDF...
            </span>
          ) : (
            <>
              <Download className="w-4 h-4" /> Export Vetted CV
            </>
          )}
        </button>
      </div>

      {/* Grid: Resume Score Card & Workspace CV builder */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resume Score Telemetry */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4 h-fit">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            CV Parser Telemetry
          </h4>
          
          <div className="text-center py-4 space-y-3">
            <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
              {/* Simple beautiful SVG circular progress */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="56" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="transparent" />
                <circle cx="64" cy="64" r="56" stroke="#00FF94" strokeWidth="6" fill="transparent" strokeDasharray="351.8" strokeDashoffset="17.6" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-mono font-black text-white">95</span>
                <span className="text-[8px] font-mono text-neon-green tracking-widest uppercase">ATS Rating</span>
              </div>
            </div>
            <p className="text-xs text-white/80 font-mono">Excellent ML Density</p>
          </div>

          <div className="p-4 bg-neon-green/5 border border-neon-green/10 rounded-[16px] space-y-2">
            <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> AI Recommendations
            </span>
            <ul className="space-y-1.5 text-[11px] text-white/70 font-mono leading-relaxed list-disc list-inside">
              <li>Add "Triton Inference Server" or "DeepSpeed" to increase match scores.</li>
              <li>Quantization methods (e.g., AWQ, GPTQ) are highly sought after this week.</li>
            </ul>
          </div>
        </div>

        {/* Builder Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary / Profile pitch */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-3">
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 pb-2 border-b border-white/5 font-bold">
              Professional ML Abstract Summary
            </label>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full bg-[#050505] border border-white/10 rounded-[16px] p-4 text-xs text-white outline-none focus:border-neon-green transition font-mono leading-relaxed"
            />
          </div>

          {/* Education Form & List */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Academic Background
            </h4>

            {/* Existing List */}
            <div className="space-y-3">
              {education.map((edu) => (
                <div key={edu.id} className="p-4 bg-[#050505] border border-white/10 rounded-[16px] flex justify-between items-start gap-3">
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-[12px] bg-white/5 text-neon-green flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase tracking-tight">{edu.degree}</h5>
                      <span className="text-[10px] text-white/50 font-mono">{edu.school}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-neon-green">{edu.year}</span>
                    <button
                      onClick={() => setEducation((prev) => prev.filter((item) => item.id !== edu.id))}
                      className="text-white/30 hover:text-rose-500 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Education */}
            <form onSubmit={handleAddEducation} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Degree e.g. B.S. in Mathematics"
                  value={newDegree.degree}
                  onChange={(e) => setNewDegree((prev) => ({ ...prev, degree: e.target.value }))}
                  className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder="School e.g. Stanford University"
                  value={newDegree.school}
                  onChange={(e) => setNewDegree((prev) => ({ ...prev, school: e.target.value }))}
                  className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder="Graduation Year e.g. 2021"
                  value={newDegree.year}
                  onChange={(e) => setNewDegree((prev) => ({ ...prev, year: e.target.value }))}
                  className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green font-mono"
                />
              </div>
              <button
                type="submit"
                className="py-2 px-4 rounded-[12px] bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 ml-auto transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Credentials
              </button>
            </form>
          </div>

          {/* Research Publications & Patents */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Research Papers, Technical Publications & Patents
            </h4>

            {/* List */}
            <div className="space-y-2">
              {publications.map((pub, index) => (
                <div key={index} className="p-3 bg-[#050505] border border-white/10 rounded-[16px] flex justify-between items-center gap-3">
                  <span className="text-xs text-white/80 font-mono">
                    [{index + 1}] {pub}
                  </span>
                  <button
                    onClick={() => setPublications((prev) => prev.filter((_, i) => i !== index))}
                    className="text-white/30 hover:text-rose-500 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Publication */}
            <form onSubmit={handleAddPublication} className="flex gap-2">
              <input
                type="text"
                placeholder="Publication title & journal (e.g. Fine-Tuning Swarms, ICML 2024)"
                value={newPublication}
                onChange={(e) => setNewPublication(e.target.value)}
                className="flex-1 bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
              <button
                type="submit"
                className="py-3 px-5 rounded-[16px] bg-neon-green hover:bg-emerald-400 text-black font-bold uppercase text-[10px] tracking-widest transition shrink-0"
              >
                Add Publication
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
