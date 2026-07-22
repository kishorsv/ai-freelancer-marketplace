import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Sparkles, 
  Search, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  X, 
  Send, 
  Sliders, 
  FileText, 
  RefreshCw, 
  ArrowRight,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface QuickTemplate {
  id: string;
  category: 'status' | 'scope' | 'milestone' | 'blockers' | 'custom';
  title: string;
  description: string;
  template: string;
  variables: string[];
}

const DEFAULT_TEMPLATES: QuickTemplate[] = [
  {
    id: 'status-weekly',
    category: 'status',
    title: 'Weekly Progress & Milestone Status',
    description: 'Comprehensive weekly summary of completed deliverables and upcoming focus.',
    template: 'Hi [Client Name], here is the weekly progress report for [Project Name]. All core tasks are on schedule. Deliverables completed this week: [Completed Tasks]. Plans for next week: [Upcoming Tasks]. Let me know if you have any questions!',
    variables: ['Client Name', 'Project Name', 'Completed Tasks', 'Upcoming Tasks']
  },
  {
    id: 'status-feature',
    category: 'status',
    title: 'Daily Feature Completion Update',
    description: 'Quick notification when a module or feature is finalized and pushed.',
    template: 'Hi [Client Name], I have completed the implementation of [Feature / Module Name]. Unit tests have passed and all changes have been pushed to the main repository for your review.',
    variables: ['Client Name', 'Feature / Module Name']
  },
  {
    id: 'status-benchmark',
    category: 'status',
    title: 'Performance Optimization Benchmark',
    description: 'Metrics report showing performance, throughput, or latency gains.',
    template: 'Hi [Client Name], initial benchmarking for [Module Name] shows a [Metric Gain] improvement in throughput. System memory utilization remains stable under stress testing.',
    variables: ['Client Name', 'Module Name', 'Metric Gain']
  },
  {
    id: 'scope-estimate',
    category: 'scope',
    title: 'Scope Change & Extra Budget Proposal',
    description: 'Formal quote for additional unbudgeted feature or scope expansion requests.',
    template: 'Hi [Client Name], regarding the request to add [New Feature Request], this falls outside our original project scope. I can implement this for an estimated fee of $[Estimated Budget] with an additional [Timeframe] extended timeline. Please let me know if you would like me to issue a milestone addon.',
    variables: ['Client Name', 'New Feature Request', 'Estimated Budget', 'Timeframe']
  },
  {
    id: 'scope-architecture',
    category: 'scope',
    title: 'Technical Requirement Revision',
    description: 'Proposing an updated architectural strategy to solve a technical constraint.',
    template: 'Hi [Client Name], during development of [Module Name], we identified a more scalable architectural approach using [Proposed Solution]. This will improve system reliability without altering our agreed budget.',
    variables: ['Client Name', 'Module Name', 'Proposed Solution']
  },
  {
    id: 'scope-timeline',
    category: 'scope',
    title: 'Timeline Extension Notice',
    description: 'Notifying client of necessary schedule shift due to dependencies or scope.',
    template: 'Hi [Client Name], due to [Reason / Dependency], we will require an additional [Days Count] days to complete [Milestone Name]. The updated target completion date is now [Revised Target Date]. Thank you for your understanding!',
    variables: ['Client Name', 'Reason / Dependency', 'Days Count', 'Milestone Name', 'Revised Target Date']
  },
  {
    id: 'milestone-submission',
    category: 'milestone',
    title: 'Milestone Submission & Escrow Release',
    description: 'Formal submission notification requesting review and escrow payout approval.',
    template: 'Hi [Client Name], Milestone #[Milestone Number] ([Milestone Title]) has been completed and submitted along with unit tests and documentation. Kindly review and approve the escrow release when ready.',
    variables: ['Client Name', 'Milestone Number', 'Milestone Title']
  },
  {
    id: 'milestone-handoff',
    category: 'milestone',
    title: 'Deliverable Hand-off & SHA Checksum',
    description: 'Transmitting final compiled build files or artifacts with checksum verification.',
    template: 'Hi [Client Name], the deliverable artifact ([File Name]) has been uploaded to the project workspace with SHA-256 verification checksum: [SHA-256 Hash]. Please confirm receipt at your earliest convenience.',
    variables: ['Client Name', 'File Name', 'SHA-256 Hash']
  },
  {
    id: 'blocker-access',
    category: 'blockers',
    title: 'Dependency / Access Blocker Alert',
    description: 'Urgent notice when development is paused awaiting credentials or design assets.',
    template: 'Hi [Client Name], development on [Module Name] is currently paused while awaiting [Required Asset / API Key / Access Credential]. Once provided, we will immediately resume execution.',
    variables: ['Client Name', 'Module Name', 'Required Asset / API Key / Access Credential']
  },
  {
    id: 'blocker-clarification',
    category: 'blockers',
    title: 'Requirement Clarification Request',
    description: 'Seeking specific technical details or edge-case decisions from the client.',
    template: 'Hi [Client Name], could you please clarify the expected behavior for [Feature / Endpoint]? Specifically, we need guidance on: [Question / Decision Needed].',
    variables: ['Client Name', 'Feature / Endpoint', 'Question / Decision Needed']
  }
];

interface QuickRepliesToolProps {
  onSelectTemplate: (formattedText: string) => void;
  onDirectSend?: (formattedText: string) => void;
  clientNameHint?: string;
  projectNameHint?: string;
}

export default function QuickRepliesTool({
  onSelectTemplate,
  onDirectSend,
  clientNameHint = 'Alex',
  projectNameHint = 'AI Platform'
}: QuickRepliesToolProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | 'status' | 'scope' | 'milestone' | 'blockers' | 'custom'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<QuickTemplate | null>(null);
  
  // Custom templates state loaded from localStorage
  const [customTemplates, setCustomTemplates] = useState<QuickTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('ai_marketplace_custom_quick_replies');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Dynamic variable values input state
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Custom Template Creation Form
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'status' | 'scope' | 'milestone' | 'blockers'>('status');
  const [newTemplateText, setNewTemplateText] = useState('');

  // Save custom templates to localStorage
  useEffect(() => {
    localStorage.setItem('ai_marketplace_custom_quick_replies', JSON.stringify(customTemplates));
  }, [customTemplates]);

  // Combine default + custom templates
  const allTemplates = [...DEFAULT_TEMPLATES, ...customTemplates];

  // Filtered templates
  const filteredTemplates = allTemplates.filter((t) => {
    const matchesCategory = activeCategory === 'all' ? true : t.category === activeCategory;
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.template.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // When a template is clicked, initialize default variable values
  const handleSelectTemplateCard = (template: QuickTemplate) => {
    setSelectedTemplate(template);
    const initialVars: Record<string, string> = {};
    template.variables.forEach((v) => {
      if (v.toLowerCase().includes('client') || v.toLowerCase().includes('name')) {
        initialVars[v] = clientNameHint;
      } else if (v.toLowerCase().includes('project')) {
        initialVars[v] = projectNameHint;
      } else {
        initialVars[v] = '';
      }
    });
    setVariableValues(initialVars);
  };

  // Generate output text replacing placeholders
  const getFormattedMessage = () => {
    if (!selectedTemplate) return '';
    let result = selectedTemplate.template;
    selectedTemplate.variables.forEach((v) => {
      const val = variableValues[v]?.trim() || `[${v}]`;
      result = result.replace(new RegExp(`\\[${v.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\]`, 'gi'), val);
    });
    return result;
  };

  // Insert into composer
  const handleApplyToComposer = () => {
    const text = getFormattedMessage();
    onSelectTemplate(text);
    setIsOpen(false);
    setSelectedTemplate(null);
  };

  // Send directly
  const handleSendNow = () => {
    const text = getFormattedMessage();
    if (onDirectSend) {
      onDirectSend(text);
    } else {
      onSelectTemplate(text);
    }
    setIsOpen(false);
    setSelectedTemplate(null);
  };

  // Copy to clipboard
  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Create custom template
  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTemplateText.trim()) return;

    // Extract variables in square brackets e.g. [Client Name]
    const matches = newTemplateText.match(/\[(.*?)\]/g) || [];
    const extractedVars: string[] = Array.from(new Set(matches.map((m) => m.replace(/\[|\]/g, ''))));

    const newEntry: QuickTemplate = {
      id: `custom-${Date.now()}`,
      category: 'custom',
      title: newTitle.trim(),
      description: 'User saved custom template',
      template: newTemplateText.trim(),
      variables: extractedVars
    };

    setCustomTemplates([newEntry, ...customTemplates]);
    setNewTitle('');
    setNewTemplateText('');
    setIsCreatingCustom(false);
  };

  // Delete custom template
  const handleDeleteCustomTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomTemplates(customTemplates.filter((t) => t.id !== id));
    if (selectedTemplate?.id === id) {
      setSelectedTemplate(null);
    }
  };

  return (
    <div className="relative inline-block" id="quick-replies-tool-container">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0a0a0a] hover:bg-white/10 border border-white/15 hover:border-neon-green/50 text-white/80 hover:text-white text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer shadow-sm rounded-none group select-none"
        title="Open Quick Reply Templates for Status Updates & Scope Changes"
      >
        <Zap className="w-3.5 h-3.5 text-neon-green group-hover:scale-110 transition-transform" />
        <span>QUICK REPLIES</span>
        <span className="bg-neon-green/10 text-neon-green border border-neon-green/30 text-[8px] px-1 py-0.2 font-black rounded-none">
          {allTemplates.length}
        </span>
      </button>

      {/* Modal / Popover Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-[#080808] border-2 border-white/20 shadow-[0_0_60px_rgba(0,0,0,0.9)] z-50 overflow-hidden flex flex-col max-h-[90vh] rounded-none text-left"
            >
              {/* Header Bar */}
              <div className="bg-[#0f0f0f] border-b border-white/10 p-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-neon-green/10 border border-neon-green/30 text-neon-green rounded-none">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-mono font-black text-white uppercase tracking-widest flex items-center gap-2">
                      QUICK REPLIES & TEMPLATES
                    </h3>
                    <p className="text-[9px] font-mono text-white/40 uppercase">
                      Client Status Updates • Scope Changes • Milestone Submissions
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 border border-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sub-header & Search / Filters */}
              <div className="bg-black/80 p-3 border-b border-white/10 space-y-3 shrink-0">
                {/* Search & Add Custom Button */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search templates e.g. scope, benchmark, fee estimate..."
                      className="w-full bg-black text-[11px] font-mono text-white pl-8 pr-3 py-2 border border-white/15 focus:border-neon-green focus:outline-none placeholder-white/30"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCreatingCustom(!isCreatingCustom)}
                    className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-mono text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-neon-green" />
                    <span>{isCreatingCustom ? 'CANCEL' : 'CREATE NEW'}</span>
                  </button>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar font-mono text-[9px] uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className={`px-3 py-1.5 border transition cursor-pointer ${
                      activeCategory === 'all'
                        ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                        : 'bg-black border-white/10 text-white/50 hover:text-white hover:border-white/25'
                    }`}
                  >
                    All ({allTemplates.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCategory('status')}
                    className={`px-3 py-1.5 border transition cursor-pointer ${
                      activeCategory === 'status'
                        ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                        : 'bg-black border-white/10 text-white/50 hover:text-white hover:border-white/25'
                    }`}
                  >
                    📊 Status Updates
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCategory('scope')}
                    className={`px-3 py-1.5 border transition cursor-pointer ${
                      activeCategory === 'scope'
                        ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                        : 'bg-black border-white/10 text-white/50 hover:text-white hover:border-white/25'
                    }`}
                  >
                    🔄 Scope Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCategory('milestone')}
                    className={`px-3 py-1.5 border transition cursor-pointer ${
                      activeCategory === 'milestone'
                        ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                        : 'bg-black border-white/10 text-white/50 hover:text-white hover:border-white/25'
                    }`}
                  >
                    ⚡ Milestones
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCategory('blockers')}
                    className={`px-3 py-1.5 border transition cursor-pointer ${
                      activeCategory === 'blockers'
                        ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                        : 'bg-black border-white/10 text-white/50 hover:text-white hover:border-white/25'
                    }`}
                  >
                    🛑 Blockers
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCategory('custom')}
                    className={`px-3 py-1.5 border transition cursor-pointer ${
                      activeCategory === 'custom'
                        ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                        : 'bg-black border-white/10 text-white/50 hover:text-white hover:border-white/25'
                    }`}
                  >
                    ✍️ Saved ({customTemplates.length})
                  </button>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black">
                {/* Create Custom Form Overlay */}
                {isCreatingCustom && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleSaveCustomTemplate}
                    className="p-4 bg-[#0d0d0d] border border-neon-green/40 space-y-3 font-mono"
                  >
                    <div className="flex justify-between items-center pb-2 border-b border-white/10">
                      <span className="text-[10px] font-bold text-neon-green uppercase tracking-widest flex items-center gap-1.5">
                        <Plus className="w-3.5 h-3.5" /> CREATE CUSTOM TEMPLATE
                      </span>
                      <span className="text-[8px] text-white/40 uppercase">
                        Use [Variable Name] for placeholders
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] text-white/50 uppercase block font-bold">Template Title</label>
                        <input
                          type="text"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. Scope Addon - Audio Engine"
                          required
                          className="w-full bg-black text-xs text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-white/50 uppercase block font-bold">Category</label>
                        <select
                          value={newCategory}
                          onChange={(e: any) => setNewCategory(e.target.value)}
                          className="w-full bg-black text-xs text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                        >
                          <option value="status">📊 Status Updates</option>
                          <option value="scope">🔄 Scope Changes</option>
                          <option value="milestone">⚡ Milestones</option>
                          <option value="blockers">🛑 Blockers</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-white/50 uppercase block font-bold">Template Content</label>
                      <textarea
                        value={newTemplateText}
                        onChange={(e) => setNewTemplateText(e.target.value)}
                        placeholder="Hi [Client Name], I have finalized [Feature Name] for $[Amount]..."
                        rows={3}
                        required
                        className="w-full bg-black text-xs text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none font-mono"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsCreatingCustom(false)}
                        className="px-3 py-1.5 bg-black border border-white/20 text-white/60 hover:text-white text-[10px] uppercase font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-neon-green text-black font-bold text-[10px] uppercase tracking-wider hover:bg-emerald-400"
                      >
                        Save Template
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* Variable Customizer Box (When a template is selected) */}
                {selectedTemplate ? (
                  <div className="p-4 bg-[#0d0d0d] border-2 border-neon-green/60 space-y-4 font-mono">
                    <div className="flex justify-between items-start pb-3 border-b border-white/10">
                      <div>
                        <span className="text-[9px] text-neon-green uppercase tracking-widest font-bold block">
                          CONFIGURE VARIABLES // {selectedTemplate.category.toUpperCase()}
                        </span>
                        <h4 className="text-sm font-bold text-white uppercase mt-0.5">
                          {selectedTemplate.title}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedTemplate(null)}
                        className="text-white/40 hover:text-white text-[9px] uppercase tracking-wider underline cursor-pointer"
                      >
                        ← Back to List
                      </button>
                    </div>

                    {/* Variable Inputs Grid */}
                    {selectedTemplate.variables.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black p-3 border border-white/10">
                        {selectedTemplate.variables.map((v) => (
                          <div key={v} className="space-y-1 text-left">
                            <label className="text-[9px] text-white/60 uppercase font-bold block">
                              [{v}]
                            </label>
                            <input
                              type="text"
                              value={variableValues[v] || ''}
                              onChange={(e) =>
                                setVariableValues({ ...variableValues, [v]: e.target.value })
                              }
                              placeholder={`Enter ${v.toLowerCase()}...`}
                              className="w-full bg-[#0a0a0a] text-xs text-white px-2.5 py-1.5 border border-white/20 focus:border-neon-green focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Live Preview Box */}
                    <div className="space-y-1 text-left">
                      <span className="text-[9px] text-white/40 uppercase font-bold block">
                        LIVE MESSAGE PREVIEW:
                      </span>
                      <div className="p-3 bg-black border border-white/15 text-xs text-white/90 leading-relaxed font-mono whitespace-pre-wrap select-text">
                        {getFormattedMessage()}
                      </div>
                    </div>

                    {/* Actions Bar */}
                    <div className="flex justify-between items-center pt-2 border-t border-white/10 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText(selectedTemplate.id, getFormattedMessage())}
                        className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/20 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                      >
                        {copiedId === selectedTemplate.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-neon-green" />
                            <span>COPIED!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>COPY TEXT</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleApplyToComposer}
                          className="px-4 py-2 bg-white hover:bg-white/90 text-black font-black text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>USE IN COMPOSER</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSendNow}
                          className="px-4 py-2 bg-neon-green hover:bg-emerald-400 text-black font-black text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,255,148,0.2)]"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>SEND NOW</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Template List Cards */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredTemplates.length === 0 ? (
                      <div className="col-span-full py-12 text-center text-white/40 font-mono space-y-2">
                        <FileText className="w-6 h-6 mx-auto text-white/20" />
                        <p className="text-xs uppercase font-bold">No matching templates found</p>
                        <p className="text-[10px] text-white/30">
                          Try adjusting your search query or create a custom template.
                        </p>
                      </div>
                    ) : (
                      filteredTemplates.map((t) => (
                        <div
                          key={t.id}
                          onClick={() => handleSelectTemplateCard(t)}
                          className="p-3.5 bg-[#0a0a0a] hover:bg-white/[0.04] border border-white/10 hover:border-neon-green/50 transition duration-200 cursor-pointer flex flex-col justify-between gap-3 text-left group relative"
                        >
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5">
                                {t.category.toUpperCase()}
                              </span>

                              {t.category === 'custom' && (
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteCustomTemplate(t.id, e)}
                                  className="text-white/30 hover:text-rose-400 p-1 transition"
                                  title="Delete Custom Template"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            <h4 className="text-xs font-bold font-mono text-white group-hover:text-neon-green transition-colors uppercase">
                              {t.title}
                            </h4>

                            <p className="text-[10px] text-white/50 font-mono leading-relaxed line-clamp-2">
                              {t.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[9px] font-mono text-white/40">
                            <span className="uppercase">
                              {t.variables.length} Variable{t.variables.length !== 1 ? 's' : ''}
                            </span>
                            <span className="text-neon-green uppercase font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                              SELECT <ArrowRight className="w-2.5 h-2.5" />
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Footer Bar */}
              <div className="p-3 bg-[#0a0a0a] border-t border-white/10 flex justify-between items-center text-[9px] font-mono text-white/40 shrink-0">
                <span>PRE-FORMATED CLIENT COMMUNICATIONS</span>
                <span className="text-neon-green uppercase font-bold">READY TO INSERT</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
