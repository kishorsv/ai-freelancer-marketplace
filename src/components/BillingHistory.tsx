import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { 
  FileSpreadsheet, 
  Download, 
  Receipt, 
  Search, 
  Filter, 
  Plus, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  CreditCard, 
  ExternalLink,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  X,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BillingHistoryProps {
  user: UserProfile;
  role: 'client' | 'company';
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  date: string;
  dueDate: string;
  projectTitle: string;
  contractorName: string;
  clientName: string;
  amount: number;
  paymentMethod: 'Smart Escrow Wallet' | 'USDC (Safe Multi-Sig)' | 'Corporate Wire Transfer' | 'Credit Card (Visa)' | 'ETH Wallet';
  status: 'paid' | 'pending' | 'processing' | 'refunded';
  itemizedLines: { description: string; amount: number }[];
}

export default function BillingHistory({ user, role }: BillingHistoryProps) {
  const storageKey = `ai_marketplace_billing_history_${role}`;
  
  // Set up default past invoices
  const initialInvoices = (): Invoice[] => {
    if (role === 'company') {
      return [
        {
          id: 'inv-ent-1',
          invoiceNo: 'INV-2026-ENT-01',
          date: '2026-07-02',
          dueDate: '2026-07-12',
          projectTitle: 'Genomics RAG Pipeline Optimization',
          contractorName: 'BioSynthetix Specialist',
          clientName: 'Autonomous Systems Inc. (You)',
          amount: 24500,
          paymentMethod: 'Corporate Wire Transfer',
          status: 'paid',
          itemizedLines: [
            { description: 'Phase 1: Hybrid retrieval integration', amount: 12500 },
            { description: 'Phase 2: HuggingFace genomics fine-tuning model setup', amount: 10000 },
            { description: 'Regulatory clinical HIPAA data audit compliance checks', amount: 2000 }
          ]
        },
        {
          id: 'inv-ent-2',
          invoiceNo: 'INV-2026-ENT-02',
          date: '2026-07-08',
          dueDate: '2026-07-18',
          projectTitle: 'Vision Transformer Medical Retraining',
          contractorName: 'Dr. Evelyn Carter',
          clientName: 'Autonomous Systems Inc. (You)',
          amount: 8000,
          paymentMethod: 'Smart Escrow Wallet',
          status: 'paid',
          itemizedLines: [
            { description: 'ViT pre-processing and ONNX diagnostic converter', amount: 5200 },
            { description: 'Quantization tuning (INT8 edge compression setup)', amount: 2800 }
          ]
        },
        {
          id: 'inv-ent-3',
          invoiceNo: 'INV-2026-ENT-03',
          date: '2026-07-12',
          dueDate: '2026-07-22',
          projectTitle: 'Multi-Agent LangGraph Swarm Orchestration',
          contractorName: 'Ada Lovelace',
          clientName: 'Autonomous Systems Inc. (You)',
          amount: 15000,
          paymentMethod: 'Smart Escrow Wallet',
          status: 'processing',
          itemizedLines: [
            { description: 'LangGraph workflow cyclic state machines initialization', amount: 10000 },
            { description: 'Human-in-the-loop authorization security gates', amount: 5000 }
          ]
        },
        {
          id: 'inv-ent-4',
          invoiceNo: 'INV-2026-ENT-04',
          date: '2026-06-12',
          dueDate: '2026-06-22',
          projectTitle: 'SOC-2 Compliance Automation Integration',
          contractorName: 'LexisAI Solutions',
          clientName: 'Autonomous Systems Inc. (You)',
          amount: 45000,
          paymentMethod: 'USDC (Safe Multi-Sig)',
          status: 'paid',
          itemizedLines: [
            { description: 'GDPR audit & SOC-2 compliance automation telemetry scripting', amount: 35000 },
            { description: 'Specialist consultation & team onboarding credentials allocation', amount: 10000 }
          ]
        },
        {
          id: 'inv-ent-5',
          invoiceNo: 'INV-2026-ENT-05',
          date: '2026-05-30',
          dueDate: '2026-06-09',
          projectTitle: 'LLaMA-3.1-70B Legal Assessment Pipeline',
          contractorName: 'You (AI Specialist)',
          clientName: 'Autonomous Systems Inc. (You)',
          amount: 12500,
          paymentMethod: 'Smart Escrow Wallet',
          status: 'refunded',
          itemizedLines: [
            { description: 'Contract evaluation dataset ingestion', amount: 12500 }
          ]
        }
      ];
    } else {
      // Client (e.g., Alex Chen or independent entrepreneur)
      return [
        {
          id: 'inv-cli-1',
          invoiceNo: 'INV-2026-001',
          date: '2026-07-10',
          dueDate: '2026-07-20',
          projectTitle: 'RAG Pipeline Optimization: Semantic Chunking',
          contractorName: 'You (AI Specialist)',
          clientName: 'OmniDoc Corp (Marcus Vance)',
          amount: 1500,
          paymentMethod: 'Smart Escrow Wallet',
          status: 'paid',
          itemizedLines: [
            { description: 'Milestone 1: Semantic Chunking and Database Setup', amount: 1500 }
          ]
        },
        {
          id: 'inv-cli-2',
          invoiceNo: 'INV-2026-002',
          date: '2026-07-15',
          dueDate: '2026-07-25',
          projectTitle: 'RAG Pipeline Optimization: Semantic Chunking',
          contractorName: 'You (AI Specialist)',
          clientName: 'OmniDoc Corp (Marcus Vance)',
          amount: 1500,
          paymentMethod: 'Smart Escrow Wallet',
          status: 'pending',
          itemizedLines: [
            { description: 'Milestone 2: Hybrid Search with Cohere Reranking (Escrow Locked)', amount: 1500 }
          ]
        },
        {
          id: 'inv-cli-3',
          invoiceNo: 'INV-2026-003',
          date: '2026-06-28',
          dueDate: '2026-07-08',
          projectTitle: 'LLM Orchestrator Fine Tuning',
          contractorName: 'Ada Lovelace',
          clientName: 'OmniDoc Corp (Marcus Vance)',
          amount: 3200,
          paymentMethod: 'Smart Escrow Wallet',
          status: 'paid',
          itemizedLines: [
            { description: 'HuggingFace LoRA adapter configurations', amount: 3200 }
          ]
        },
        {
          id: 'inv-cli-4',
          invoiceNo: 'INV-2026-004',
          date: '2026-05-14',
          dueDate: '2026-05-24',
          projectTitle: 'Autonomous QA Pipelines',
          contractorName: 'Sophia Martinez',
          clientName: 'OmniDoc Corp (Marcus Vance)',
          amount: 12400,
          paymentMethod: 'USDC (Safe Multi-Sig)',
          status: 'paid',
          itemizedLines: [
            { description: 'Playwright autonomous E2E agent configuration', amount: 10000 },
            { description: 'CI/CD Jenkins automation integration', amount: 2400 }
          ]
        }
      ];
    }
  };

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error parsing billing invoices:', e);
    }
    return initialInvoices();
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(invoices));
  }, [invoices, storageKey]);

  // Filters & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'processing' | 'refunded'>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(null);

  // Form state for creating a new custom record
  const [showAddForm, setShowAddForm] = useState(false);
  const [newInvNo, setNewInvNo] = useState(`INV-2026-${role === 'company' ? 'ENT-' : ''}00${invoices.length + 1}`);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newContractorName, setNewContractorName] = useState('');
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newPaymentMethod, setNewPaymentMethod] = useState<Invoice['paymentMethod']>('Smart Escrow Wallet');
  const [newStatus, setNewStatus] = useState<Invoice['status']>('paid');
  const [newItemDesc, setNewItemDesc] = useState('');

  // Auto-update Invoice Number on invoices length changes
  useEffect(() => {
    setNewInvNo(`INV-2026-${role === 'company' ? 'ENT-' : ''}00${invoices.length + 1}`);
  }, [invoices.length, role]);

  // Compute aggregated stats
  const totalSpend = invoices
    .filter(inv => inv.status === 'paid' || inv.status === 'processing')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const pendingEscrow = invoices
    .filter(inv => inv.status === 'pending')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const totalInvoicesCount = invoices.length;

  const paidInvoicesCount = invoices.filter(inv => inv.status === 'paid').length;

  // Filter logic
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.projectTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.contractorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || inv.paymentMethod === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  // Handle export to CSV
  const handleExportCSV = () => {
    // CSV columns
    const headers = ['Invoice ID', 'Date Issued', 'Due Date', 'Project Title', 'Contractor', 'Client', 'Amount (USD)', 'Payment Method', 'Status'];
    
    // Format records
    const rows = filteredInvoices.map(inv => [
      inv.invoiceNo,
      inv.date,
      inv.dueDate,
      `"${inv.projectTitle.replace(/"/g, '""')}"`,
      `"${inv.contractorName.replace(/"/g, '""')}"`,
      `"${inv.clientName.replace(/"/g, '""')}"`,
      inv.amount,
      inv.paymentMethod,
      inv.status.toUpperCase()
    ]);

    // Build string
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    // Create download trigger
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${role}-billing-payment-summary-2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Notify with native alert on success
    alert(`Successfully compiled and exported ${filteredInvoices.length} ledger payments as CSV file.`);
  };

  // Submit new manual Invoice
  const handleAddInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle || !newContractorName || newAmount <= 0) {
      alert('Please provide valid project, contractor, and billing amount parameters.');
      return;
    }

    const newInvoice: Invoice = {
      id: `inv-custom-${Date.now()}`,
      invoiceNo: newInvNo,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      projectTitle: newProjectTitle,
      contractorName: newContractorName,
      clientName: role === 'company' ? 'Autonomous Systems Inc. (You)' : 'OmniDoc Corp (Marcus Vance)',
      amount: newAmount,
      paymentMethod: newPaymentMethod,
      status: newStatus,
      itemizedLines: [
        { 
          description: newItemDesc || `Standard Deliverables Delivery: ${newProjectTitle}`, 
          amount: newAmount 
        }
      ]
    };

    setInvoices(prev => [newInvoice, ...prev]);
    setShowAddForm(false);
    
    // Reset inputs
    setNewProjectTitle('');
    setNewContractorName('');
    setNewAmount(0);
    setNewItemDesc('');

    // Send dispatch notification internally to trigger in-app notifier center
    try {
      const savedNotifs = localStorage.getItem('ai_marketplace_notifications');
      const currentNotifs = savedNotifs ? JSON.parse(savedNotifs) : [];
      const invoiceNotif = {
        id: `invoice-notif-${Date.now()}`,
        type: 'milestone',
        title: `🧾 New Billing Recorded: ${newInvoice.invoiceNo}`,
        message: `Invoice created for "${newInvoice.projectTitle}" by ${newInvoice.contractorName}. Total: $${newInvoice.amount.toLocaleString()}.`,
        timestamp: new Date().toISOString(),
        isRead: false,
        linkTab: 'billing-history'
      };
      localStorage.setItem('ai_marketplace_notifications', JSON.stringify([invoiceNotif, ...currentNotifs]));
      // Trigger update event to notify layout
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn('Failed to dispatch alert notification.', e);
    }
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
      case 'pending':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse';
      case 'processing':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      case 'refunded':
        return 'bg-white/5 border-white/10 text-white/40';
      default:
        return 'bg-white/5 border-white/10 text-white/50';
    }
  };

  return (
    <div className="space-y-6" id="billing-history-panel">
      {/* Title Header with Export Action Button */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <span className="text-[8px] font-mono text-neon-green font-bold tracking-widest bg-neon-green/10 px-2.5 py-1 border border-neon-green/30 uppercase rounded-none">
            Financial Ledger System
          </span>
          <h2 className="text-xl font-black text-white uppercase tracking-tight mt-3">
            {role === 'company' ? 'Enterprise Billing & Invoices' : 'Client Payment History'}
          </h2>
          <p className="text-xs text-white/50 font-mono mt-1">
            Browse cryptographic smart escrow disbursements, regulatory audit trails, and export financial reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="py-2.5 px-4 bg-transparent hover:bg-white/[0.02] border border-white/10 hover:border-white/20 text-white font-bold text-[10px] rounded-none uppercase tracking-widest flex items-center gap-1.5 transition font-mono"
          >
            <Plus className="w-3.5 h-3.5" /> Record Invoice
          </button>
          
          <button
            onClick={handleExportCSV}
            className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-none uppercase tracking-widest flex items-center gap-1.5 transition shadow-[0_4px_14px_rgba(0,255,148,0.25)] font-mono"
            title="Export currently filtered list as CSV"
          >
            <Download className="w-3.5 h-3.5" /> Export Payment CSV
          </button>
        </div>
      </div>

      {/* Metric Scoreboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4" id="billing-scoreboard">
        <div className="bg-black p-5 rounded-none border-l-2 border-neon-green border-y border-r border-white/10">
          <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block font-bold">
            Total Capital Inflow / Spent
          </span>
          <h3 className="text-2xl font-black text-white font-mono mt-1.5 flex items-baseline">
            ${totalSpend.toLocaleString()}
            <span className="text-[10px] text-neon-green ml-1 font-normal font-sans uppercase">USD</span>
          </h3>
        </div>

        <div className="bg-black p-5 rounded-none border-l-2 border-amber-500 border-y border-r border-white/10">
          <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block font-bold">
            Smart Escrow Funds Locked
          </span>
          <h3 className="text-2xl font-black text-white font-mono mt-1.5 flex items-baseline">
            ${pendingEscrow.toLocaleString()}
            <span className="text-[10px] text-amber-400 ml-1 font-normal font-sans uppercase">Lock</span>
          </h3>
        </div>

        <div className="bg-black p-5 rounded-none border-l-2 border-blue-500 border-y border-r border-white/10">
          <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block font-bold">
            Total Ledgers Generated
          </span>
          <h3 className="text-2xl font-black text-white font-mono mt-1.5">
            {totalInvoicesCount}
            <span className="text-xs text-white/40 font-normal font-sans ml-1">invoices</span>
          </h3>
        </div>

        <div className="bg-black p-5 rounded-none border-l-2 border-emerald-500 border-y border-r border-white/10">
          <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block font-bold">
            Successful Releases
          </span>
          <h3 className="text-2xl font-black text-neon-green font-mono mt-1.5">
            {paidInvoicesCount}
            <span className="text-xs text-white/40 font-normal font-sans ml-1">settled</span>
          </h3>
        </div>
      </div>

      {/* Manual Invoice Creation Form Drawer */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden bg-[#0a0a0a] border border-white/10 p-5 md:p-6"
            id="manual-billing-form-wrapper"
          >
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-mono font-black text-white uppercase tracking-widest flex items-center gap-2">
                <Receipt className="w-4 h-4 text-neon-green" /> Record Custom Payment Record
              </h4>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-white/40 hover:text-rose-500 font-bold text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddInvoice} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Invoice Number</label>
                  <input
                    type="text"
                    required
                    value={newInvNo}
                    onChange={(e) => setNewInvNo(e.target.value)}
                    className="w-full bg-black border border-white/20 focus:border-neon-green text-xs p-3 text-white outline-none rounded-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Project / Gig Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fine-tune LLaMA-3"
                    value={newProjectTitle}
                    onChange={(e) => setNewProjectTitle(e.target.value)}
                    className="w-full bg-black border border-white/20 focus:border-neon-green text-xs p-3 text-white outline-none rounded-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Contractor / Specialist Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ada Lovelace"
                    value={newContractorName}
                    onChange={(e) => setNewContractorName(e.target.value)}
                    className="w-full bg-black border border-white/20 focus:border-neon-green text-xs p-3 text-white outline-none rounded-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Billing Amount ($ USD)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 7500"
                    value={newAmount || ''}
                    onChange={(e) => setNewAmount(Number(e.target.value))}
                    className="w-full bg-black border border-white/20 focus:border-neon-green text-xs p-3 text-white outline-none rounded-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Payment Method Routing</label>
                  <select
                    value={newPaymentMethod}
                    onChange={(e) => setNewPaymentMethod(e.target.value as any)}
                    className="w-full bg-black border border-white/20 text-xs p-3 text-neon-green outline-none rounded-none focus:border-neon-green"
                  >
                    <option value="Smart Escrow Wallet">Smart Escrow Wallet</option>
                    <option value="USDC (Safe Multi-Sig)">USDC (Safe Multi-Sig)</option>
                    <option value="Corporate Wire Transfer">Corporate Wire Transfer</option>
                    <option value="Credit Card (Visa)">Credit Card (Visa)</option>
                    <option value="ETH Wallet">ETH Wallet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Initial Ledger Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full bg-black border border-white/20 text-xs p-3 text-neon-green outline-none rounded-none focus:border-neon-green"
                  >
                    <option value="paid">Paid & Released</option>
                    <option value="pending">Pending in Escrow</option>
                    <option value="processing">Processing Wire</option>
                    <option value="refunded">Refunded / Reclaimed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase tracking-widest text-white/40 mb-1.5">Itemized Deliverables / Description Detail</label>
                <input
                  type="text"
                  placeholder="e.g. Complete Milestone 2 delivery with verified vLLM quantization benchmarks"
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  className="w-full bg-black border border-white/20 focus:border-neon-green text-xs p-3 text-white outline-none rounded-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="py-2.5 px-4 bg-transparent border border-white/10 hover:border-white/20 text-white font-bold text-[10px] rounded-none uppercase tracking-widest transition"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-none uppercase tracking-widest transition"
                >
                  Append to Ledger File
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Options & Search Container Bar */}
      <div className="bg-black border border-white/10 p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search invoice ledger..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none pl-9 pr-4 py-2 text-xs text-white outline-none font-mono placeholder:text-white/30"
          />
        </div>

        {/* Filter Quick Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto font-mono text-[10px]">
          <div className="flex items-center gap-1.5 text-white/40 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter Status:</span>
          </div>

          <div className="flex bg-[#050505] border border-white/10 p-0.5 rounded-none">
            {(['all', 'paid', 'pending', 'processing', 'refunded'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`py-1 px-3 uppercase tracking-wider font-bold transition rounded-none ${
                  statusFilter === st 
                    ? 'bg-neon-green text-black' 
                    : 'text-white/50 hover:text-white hover:bg-white/[0.02]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-[#050505] border border-white/15 text-white/70 p-1.5 text-[10px] font-mono outline-none rounded-none focus:border-neon-green"
          >
            <option value="all">ALL PAYMENT SYSTEMS</option>
            <option value="Smart Escrow Wallet">Smart Escrow Wallet</option>
            <option value="USDC (Safe Multi-Sig)">USDC (Safe Multi-Sig)</option>
            <option value="Corporate Wire Transfer">Corporate Wire Transfer</option>
            <option value="Credit Card (Visa)">Credit Card (Visa)</option>
            <option value="ETH Wallet">ETH Wallet</option>
          </select>
        </div>
      </div>

      {/* Primary Ledger Invoices Table / List */}
      <div className="bg-black border border-white/10 rounded-none overflow-hidden" id="billing-ledger-table-box">
        {filteredInvoices.length === 0 ? (
          <div className="p-16 text-center text-white/30 font-mono text-xs uppercase tracking-widest">
            No matching billing statements found in the ledger.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs text-white/85">
              <thead className="bg-white/[0.02] border-b border-white/10 text-white/45 text-[9px] tracking-widest uppercase font-bold">
                <tr>
                  <th className="py-4 px-5">INVOICE NO</th>
                  <th className="py-4 px-4">DATE ISSUED</th>
                  <th className="py-4 px-4">PROJECT DESCRIPTION</th>
                  <th className="py-4 px-4">{role === 'company' ? 'CONTRACTOR' : 'CLIENT / AGENCY'}</th>
                  <th className="py-4 px-4 text-right">AMOUNT (USD)</th>
                  <th className="py-4 px-4">METHOD</th>
                  <th className="py-4 px-4">STATUS</th>
                  <th className="py-4 px-5 text-center">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredInvoices.map((inv) => {
                  const isExpanded = expandedInvoiceId === inv.id;
                  return (
                    <React.Fragment key={inv.id}>
                      <tr 
                        className={`hover:bg-white/[0.01] transition-colors cursor-pointer ${
                          isExpanded ? 'bg-white/[0.02]' : ''
                        }`}
                        onClick={() => setExpandedInvoiceId(isExpanded ? null : inv.id)}
                      >
                        <td className="py-4 px-5 font-black text-white uppercase flex items-center gap-2">
                          <Receipt className="w-3.5 h-3.5 text-neon-green" />
                          {inv.invoiceNo}
                        </td>
                        <td className="py-4 px-4 text-white/50">{inv.date}</td>
                        <td className="py-4 px-4 font-bold uppercase tracking-tight truncate max-w-[180px]" title={inv.projectTitle}>
                          {inv.projectTitle}
                        </td>
                        <td className="py-4 px-4 font-semibold text-white/70 uppercase">
                          {role === 'company' ? inv.contractorName : inv.clientName}
                        </td>
                        <td className="py-4 px-4 font-bold text-right text-neon-green">
                          ${inv.amount.toLocaleString()}
                        </td>
                        <td className="py-4 px-4 text-white/40 text-[10px] uppercase tracking-tight">
                          {inv.paymentMethod}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-none border text-[8px] font-bold tracking-widest uppercase ${getStatusColor(inv.status)}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => setExpandedInvoiceId(isExpanded ? null : inv.id)}
                              className="p-1 text-white/40 hover:text-white transition"
                              title="Toggle Itemized Details"
                            >
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => {
                                alert(`Generating complete technical audit invoice packet for ${inv.invoiceNo}. PDF structure signed with escrow smart contract proof.`);
                              }}
                              className="p-1 text-white/40 hover:text-neon-green transition"
                              title="Audit PDF Invoice Receipt"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable itemized bill lines */}
                      <AnimatePresence>
                        {isExpanded && (
                          <tr>
                            <td colSpan={8} className="bg-[#030303] py-4 px-6 border-l-2 border-neon-green">
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                className="space-y-3"
                              >
                                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                  <span className="text-[9px] text-white/40 uppercase tracking-widest font-black">
                                    Itemized Billing Statement Lines & Sub-Deliverables
                                  </span>
                                  <span className="text-[10px] text-white/50">
                                    Due Date: <strong className="text-white">{inv.dueDate}</strong>
                                  </span>
                                </div>

                                <div className="space-y-1.5">
                                  {inv.itemizedLines?.map((line, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-xs text-white/70 py-1 font-mono">
                                      <span className="flex items-center gap-2">
                                        <span className="text-[9px] text-neon-green">[{idx + 1}]</span>
                                        {line.description}
                                      </span>
                                      <span className="font-bold text-white">${line.amount.toLocaleString()}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="flex justify-between items-center pt-2 border-t border-white/5 text-[11px] font-black uppercase text-neon-green">
                                  <span>Total Ledger Charge:</span>
                                  <span>${inv.amount.toLocaleString()} USD</span>
                                </div>

                                <div className="p-3 bg-[#080808] border border-white/5 flex items-center justify-between text-[9px] text-white/50">
                                  <span>Secure Blockchain TX: <code className="text-white/80 font-bold uppercase">0x8f2d...23f9</code></span>
                                  <span className="flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3 text-neon-green" /> Smart Escrow Secured Release
                                  </span>
                                </div>
                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Contextual Notice */}
      <div className="p-4 bg-white/[0.01] border border-white/10 rounded-none text-xs text-white/50 leading-relaxed font-mono flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-neon-green shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white uppercase tracking-wider block mb-1">SOC-2 Auditing Standard Compliant</span>
          All records generated on this workspace are securely cataloged for financial compliance auditing. Exported spreadsheets represent authoritative snapshots of the smart escrow ledger as of {new Date().toLocaleDateString()}.
        </div>
      </div>
    </div>
  );
}
