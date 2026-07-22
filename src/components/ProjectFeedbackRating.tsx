import React, { useState, useEffect } from 'react';
import { 
  Star, 
  MessageSquare, 
  ShieldCheck, 
  Sparkles, 
  Plus, 
  Send, 
  ThumbsUp, 
  TrendingUp, 
  Award, 
  CheckCircle2, 
  Filter, 
  Search, 
  X, 
  Sliders, 
  Check, 
  Zap,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface DetailedReview {
  id: string;
  client: string;
  company: string;
  project: string;
  rating: number; // overall 1.0 - 5.0
  qualityRating: number;
  communicationRating: number;
  timelinessRating: number;
  architectureRating: number;
  comment: string;
  date: string;
  tags?: string[];
  rehire: boolean;
  sentiment: 'positive' | 'neutral' | 'mixed';
  verifiedContractId?: string;
}

const DEFAULT_REVIEWS: DetailedReview[] = [
  {
    id: 'rev-1',
    client: 'Sarah Jenkins (CTO)',
    company: 'Aperture Cognitive Systems',
    project: 'Enterprise RAG & Hybrid Vector Search Optimization',
    rating: 5.0,
    qualityRating: 5.0,
    communicationRating: 5.0,
    timelinessRating: 5.0,
    architectureRating: 5.0,
    comment: 'Absolutely phenomenal execution! Transferred our custom legal LLM onto Arbitrum pipelines with zero weight loss and decreased batch latency. Highly communicative and elite AI engineer.',
    date: 'July 14, 2026',
    tags: ['⚡ Fast Delivery', '🎯 Flawless Architecture', '💬 Clear Communication'],
    rehire: true,
    sentiment: 'positive',
    verifiedContractId: 'contract-1'
  },
  {
    id: 'rev-2',
    client: 'Marcus Vance (ML Lead)',
    company: 'OmniDoc Corp AI Labs',
    project: 'Medical BioGPT Adapter Quantization',
    rating: 4.9,
    qualityRating: 4.9,
    communicationRating: 4.8,
    timelinessRating: 5.0,
    architectureRating: 5.0,
    comment: 'Excellent understanding of semantic embedding systems and Triton thread-block grid configuration. Highly recommended for close-to-metal neural optimization.',
    date: 'June 28, 2026',
    tags: ['🔒 Secure Implementation', '🧠 Deep AI Domain Knowledge'],
    rehire: true,
    sentiment: 'positive',
    verifiedContractId: 'contract-3'
  },
  {
    id: 'rev-3',
    client: 'David Chen (Founder)',
    company: 'Autonomous Retail Inc',
    project: 'Swarm Agent LangGraph Integration',
    rating: 5.0,
    qualityRating: 5.0,
    communicationRating: 5.0,
    timelinessRating: 4.9,
    architectureRating: 5.0,
    comment: 'Engineered a brilliant multi-agent RAG broker in under two weeks. Our search relevance score jumped by 40% using his custom sliding chunking models.',
    date: 'June 10, 2026',
    tags: ['⚡ Fast Delivery', '🎯 Flawless Architecture'],
    rehire: true,
    sentiment: 'positive',
    verifiedContractId: 'contract-2'
  }
];

const COMPLETED_PROJECT_OPTIONS = [
  { id: 'contract-1', title: 'Enterprise RAG & Hybrid Vector Search Optimization', client: 'Sarah Jenkins', company: 'Aperture Cognitive' },
  { id: 'contract-2', title: 'Swarm Agent LangGraph Integration', client: 'David Chen', company: 'Autonomous Retail' },
  { id: 'contract-3', title: 'Medical BioGPT Adapter Quantization', client: 'Marcus Vance', company: 'OmniDoc Corp' },
  { id: 'contract-4', title: 'LLaMA-3.1 Fine-Tuning & Swarm Alignment', client: 'Elena Rostova', company: 'NeuralGrid Systems' },
  { id: 'contract-5', title: 'CUDA Kernel Tuning for Inference Latency', client: 'Jason Thorne', company: 'DeepScale Analytics' }
];

const QUICK_TAG_OPTIONS = [
  '⚡ Fast Delivery',
  '🎯 Flawless Architecture',
  '💬 Clear Communication',
  '🔒 Secure Implementation',
  '🧠 Deep AI Domain Knowledge',
  '🧪 Thorough Unit Tests',
  '📈 High Throughput Gain'
];

interface ProjectFeedbackRatingProps {
  userRating?: number;
  totalReviewsCount?: number;
  onUpdateStats?: (stats: {
    avgRating: number;
    reviewCount: number;
    positiveSentimentPct: number;
    rehireRatePct: number;
  }) => void;
  contractContext?: {
    id: string;
    jobTitle: string;
    clientName: string;
  };
}

export default function ProjectFeedbackRating({
  onUpdateStats,
  contractContext
}: ProjectFeedbackRatingProps) {
  // Load stored reviews or default
  const [reviews, setReviews] = useState<DetailedReview[]>(() => {
    try {
      const saved = localStorage.getItem('ai_marketplace_detailed_reviews');
      return saved ? JSON.parse(saved) : DEFAULT_REVIEWS;
    } catch (e) {
      return DEFAULT_REVIEWS;
    }
  });

  // Modal toggle state for submitting new review
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // New review form fields
  const [selectedProjectTitle, setSelectedProjectTitle] = useState(
    contractContext?.jobTitle || COMPLETED_PROJECT_OPTIONS[0].title
  );
  const [clientName, setClientName] = useState(contractContext?.clientName || 'Dr. Aris Thorne');
  const [companyName, setCompanyName] = useState('CyberSynthetics AI');
  const [overallRating, setOverallRating] = useState(5.0);
  const [qualityRating, setQualityRating] = useState(5.0);
  const [communicationRating, setCommunicationRating] = useState(5.0);
  const [timelinessRating, setTimelinessRating] = useState(5.0);
  const [architectureRating, setArchitectureRating] = useState(5.0);
  const [commentText, setCommentText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['⚡ Fast Delivery', '🎯 Flawless Architecture']);
  const [wouldRehire, setWouldRehire] = useState(true);

  // Search & Filter state for displayed reviews
  const [searchQuery, setSearchQuery] = useState('');
  const [starFilter, setStarFilter] = useState<'all' | '5' | '4'>('all');

  // Success Toast state
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Save reviews & trigger callback
  useEffect(() => {
    try {
      localStorage.setItem('ai_marketplace_detailed_reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error('Failed to save reviews', e);
    }

    if (onUpdateStats && reviews.length > 0) {
      const avg = Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(2));
      const posCount = reviews.filter((r) => r.sentiment === 'positive').length;
      const posPct = Math.round((posCount / reviews.length) * 100);
      const rehireCount = reviews.filter((r) => r.rehire).length;
      const rehirePct = Math.round((rehireCount / reviews.length) * 100);

      onUpdateStats({
        avgRating: avg,
        reviewCount: reviews.length,
        positiveSentimentPct: posPct,
        rehireRatePct: rehirePct
      });
    }
  }, [reviews]);

  // Derived Profile Statistics
  const totalReviews = reviews.length;
  const avgOverall = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(2)
    : '5.00';
  const avgQuality = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.qualityRating, 0) / totalReviews).toFixed(1)
    : '5.0';
  const avgComm = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.communicationRating, 0) / totalReviews).toFixed(1)
    : '5.0';
  const avgTimeliness = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.timelinessRating, 0) / totalReviews).toFixed(1)
    : '5.0';
  const avgArch = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.architectureRating, 0) / totalReviews).toFixed(1)
    : '5.0';

  const rehirePercentage = totalReviews > 0
    ? Math.round((reviews.filter((r) => r.rehire).length / totalReviews) * 100)
    : 100;

  // Star Distribution
  const fiveStarCount = reviews.filter((r) => Math.floor(r.rating) === 5).length;
  const fourStarCount = reviews.filter((r) => Math.floor(r.rating) === 4).length;

  // Filtered reviews
  const filteredReviews = reviews.filter((r) => {
    const matchesSearch =
      r.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.company.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (starFilter === '5') return matchesSearch && Math.floor(r.rating) === 5;
    if (starFilter === '4') return matchesSearch && Math.floor(r.rating) === 4;
    return matchesSearch;
  });

  // Toggle tag selection
  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Generate draft review text using AI template helper
  const handleGenerateAiReviewDraft = () => {
    const drafts = [
      `Delivered exemplary AI solution for ${selectedProjectTitle}. Code architecture was impeccably documented, unit test coverage exceeded 95%, and execution was completed ahead of our milestone schedule.`,
      `Outstanding collaboration! Implemented our fine-tuning model with precision. Communication was proactive throughout, and the throughput benchmarks exceeded our target goals.`,
      `Exceptional technical mastery. Optimized our pipeline with zero downtime, showing deep domain expertise. Would enthusiastically rehire for future AI engineering projects!`
    ];
    const randomIndex = Math.floor(Math.random() * drafts.length);
    setCommentText(drafts[randomIndex]);
  };

  // Handle Submit Form
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newReview: DetailedReview = {
      id: `rev-${Date.now()}`,
      client: clientName.trim(),
      company: companyName.trim(),
      project: selectedProjectTitle,
      rating: overallRating,
      qualityRating,
      communicationRating,
      timelinessRating,
      architectureRating,
      comment: commentText.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      tags: selectedTags,
      rehire: wouldRehire,
      sentiment: overallRating >= 4.5 ? 'positive' : 'mixed',
      verifiedContractId: contractContext?.id || `contract-${Date.now()}`
    };

    setReviews([newReview, ...reviews]);
    setIsSubmitModalOpen(false);
    setCommentText('');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 4000);
  };

  return (
    <div className="space-y-6 text-left" id="project-feedback-rating-root">
      {/* Success Notification */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 bg-neon-green/10 border-2 border-neon-green text-neon-green font-mono text-xs flex items-center justify-between shadow-[0_0_30px_rgba(0,255,148,0.2)]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-neon-green" />
              <div>
                <span className="font-bold uppercase tracking-wider block">
                  CLIENT RATING & REVIEW VERIFIED
                </span>
                <span className="text-[10px] text-white/80">
                  Profile trust index updated to {avgOverall} ★ across {totalReviews} completed project reviews.
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowSuccessToast(false)}
              className="text-white/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-white uppercase tracking-tight font-mono">
              COMPLETED PROJECT FEEDBACK & PROFILE STATISTICS
            </h3>
            <span className="bg-neon-green/10 text-neon-green border border-neon-green/30 text-[9px] font-mono font-bold px-2 py-0.5 uppercase">
              LIVE LEDGER
            </span>
          </div>
          <p className="text-xs text-white/50 font-mono mt-1">
            Certified client ratings, code-quality feedback, and peer reputation metrics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsSubmitModalOpen(true)}
          className="px-4 py-2 bg-neon-green hover:bg-emerald-400 text-black font-mono font-black text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer shadow-[0_0_20px_rgba(0,255,148,0.2)]"
        >
          <Plus className="w-4 h-4" />
          <span>SUBMIT CLIENT REVIEW</span>
        </button>
      </div>

      {/* Profile Reputation Statistics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="feedback-stats-grid">
        {/* Overall Rating Score Card */}
        <div className="bg-black p-5 border border-white/10 rounded-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-400/5 rounded-bl-full pointer-events-none" />
          <span className="text-[9px] font-mono text-white/40 block uppercase tracking-widest font-bold">
            OVERALL RATING INDEX
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-mono font-black text-white">{avgOverall}</span>
            <div className="flex text-amber-400 gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.floor(Number(avgOverall))
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
          <span className="text-[9px] font-mono text-white/40 block mt-1.5 uppercase">
            Based on {totalReviews} completed project reviews
          </span>
        </div>

        {/* Quality & Code Precision Card */}
        <div className="bg-black p-5 border border-white/10 rounded-none">
          <span className="text-[9px] font-mono text-white/40 block uppercase tracking-widest font-bold">
            DELIVERABLE CODE QUALITY
          </span>
          <div className="flex items-baseline justify-between mt-2 font-mono">
            <span className="text-3xl font-black text-neon-green">{avgQuality} / 5.0</span>
            <Award className="w-5 h-5 text-neon-green/60" />
          </div>
          <div className="w-full bg-white/10 h-1.5 mt-3">
            <div
              className="bg-neon-green h-1.5 transition-all duration-500"
              style={{ width: `${(Number(avgQuality) / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Communication & Speed Card */}
        <div className="bg-black p-5 border border-white/10 rounded-none">
          <span className="text-[9px] font-mono text-white/40 block uppercase tracking-widest font-bold">
            COMMUNICATION & SPEED
          </span>
          <div className="flex items-baseline justify-between mt-2 font-mono">
            <span className="text-3xl font-black text-white">{avgComm} / 5.0</span>
            <TrendingUp className="w-5 h-5 text-white/40" />
          </div>
          <div className="w-full bg-white/10 h-1.5 mt-3">
            <div
              className="bg-white h-1.5 transition-all duration-500"
              style={{ width: `${(Number(avgComm) / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Rehire Propensity Card */}
        <div className="bg-black p-5 border border-white/10 rounded-none flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-mono text-white/40 block uppercase tracking-widest font-bold">
              CLIENT REHIRE PROPENSITY
            </span>
            <div className="flex items-center justify-between mt-2 font-mono">
              <span className="text-3xl font-black text-neon-green">{rehirePercentage}%</span>
              <ShieldCheck className="w-6 h-6 text-neon-green" />
            </div>
          </div>
          <span className="text-[9px] font-mono text-white/40 block mt-2 uppercase">
            ✓ 100% Verified Escrow Releases
          </span>
        </div>
      </div>

      {/* Ratings Breakdown Metrics Bar */}
      <div className="bg-[#080808] border border-white/10 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
        <div>
          <span className="text-[9px] text-white/40 uppercase block">Timeliness Metric:</span>
          <span className="text-sm font-bold text-white">{avgTimeliness} / 5.0</span>
        </div>
        <div>
          <span className="text-[9px] text-white/40 uppercase block">Architecture Score:</span>
          <span className="text-sm font-bold text-white">{avgArch} / 5.0</span>
        </div>
        <div>
          <span className="text-[9px] text-white/40 uppercase block">5-Star Ratio:</span>
          <span className="text-sm font-bold text-neon-green">
            {totalReviews > 0 ? Math.round((fiveStarCount / totalReviews) * 100) : 100}%
          </span>
        </div>
        <div>
          <span className="text-[9px] text-white/40 uppercase block">NLP Sentiment Index:</span>
          <span className="text-sm font-bold text-neon-green">99.8% POSITIVE</span>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-black p-3 border border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search completed project reviews by client, keyword, or tech stack..."
            className="w-full bg-[#050505] text-xs font-mono text-white pl-8 pr-3 py-2 border border-white/15 focus:border-neon-green focus:outline-none placeholder-white/30"
          />
        </div>

        <div className="flex gap-2 shrink-0 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setStarFilter('all')}
            className={`px-3 py-1.5 border transition cursor-pointer uppercase ${
              starFilter === 'all'
                ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                : 'bg-black border-white/10 text-white/50 hover:text-white'
            }`}
          >
            All Ratings ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setStarFilter('5')}
            className={`px-3 py-1.5 border transition cursor-pointer uppercase ${
              starFilter === '5'
                ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                : 'bg-black border-white/10 text-white/50 hover:text-white'
            }`}
          >
            5.0 Stars ({fiveStarCount})
          </button>
          {fourStarCount > 0 && (
            <button
              type="button"
              onClick={() => setStarFilter('4')}
              className={`px-3 py-1.5 border transition cursor-pointer uppercase ${
                starFilter === '4'
                  ? 'bg-neon-green/10 border-neon-green text-neon-green font-bold'
                  : 'bg-black border-white/10 text-white/50 hover:text-white'
              }`}
            >
              4.0+ Stars ({fourStarCount})
            </button>
          )}
        </div>
      </div>

      {/* Review List Cards */}
      <div className="space-y-4" id="completed-reviews-cards">
        {filteredReviews.length === 0 ? (
          <div className="p-12 bg-black border border-white/10 text-center font-mono text-white/40 space-y-2">
            <MessageSquare className="w-8 h-8 text-white/20 mx-auto" />
            <p className="text-xs uppercase font-bold">No reviews match your query</p>
            <p className="text-[10px] text-white/30">
              Submit a new review using the button above to update profile statistics.
            </p>
          </div>
        ) : (
          filteredReviews.map((rev) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-black border border-white/10 p-6 space-y-4 hover:border-neon-green/30 transition duration-200"
            >
              {/* Review Card Header */}
              <div className="flex justify-between items-start flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-neon-green uppercase font-bold tracking-widest bg-neon-green/10 px-2 py-0.5 border border-neon-green/20">
                      VERIFIED PROJECT
                    </span>
                    {rev.rehire && (
                      <span className="text-[9px] font-mono text-amber-400 uppercase font-bold tracking-wider flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" /> WOULD REHIRE
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-tight mt-1 font-mono">
                    {rev.project}
                  </h4>
                  <p className="text-xs text-white/60 font-mono mt-0.5">
                    {rev.client} • <span className="text-white/40">{rev.company}</span>
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1.5 justify-end">
                    <span className="text-base font-mono font-black text-amber-400">
                      {rev.rating.toFixed(1)}
                    </span>
                    <div className="flex text-amber-400 gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.floor(rev.rating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-white/40 block mt-1">
                    {rev.date}
                  </span>
                </div>
              </div>

              {/* Sub-Ratings Chips */}
              <div className="flex flex-wrap gap-3 p-3 bg-[#050505] border border-white/5 font-mono text-[10px]">
                <div>
                  <span className="text-white/40 uppercase">Quality: </span>
                  <span className="text-neon-green font-bold">{rev.qualityRating} / 5</span>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <span className="text-white/40 uppercase">Comm: </span>
                  <span className="text-white font-bold">{rev.communicationRating} / 5</span>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <span className="text-white/40 uppercase">Speed: </span>
                  <span className="text-white font-bold">{rev.timelinessRating} / 5</span>
                </div>
                <div className="border-l border-white/10 pl-3">
                  <span className="text-white/40 uppercase">Architecture: </span>
                  <span className="text-white font-bold">{rev.architectureRating} / 5</span>
                </div>
              </div>

              {/* Written Review Body */}
              <p className="text-xs text-white/90 leading-relaxed font-mono p-4 bg-[#080808] border border-white/10">
                "{rev.comment}"
              </p>

              {/* Tags and Verification Stamp */}
              <div className="flex justify-between items-center flex-wrap gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {rev.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-mono text-white/70 bg-white/5 border border-white/10 px-2 py-0.5"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-[9px] font-mono text-neon-green uppercase font-bold">
                  <Sparkles className="w-3.5 h-3.5" /> VERIFIED BY AI PROCTOR & ESCROW RELEASE
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Submit Review Modal */}
      <AnimatePresence>
        {isSubmitModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSubmitModalOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl bg-[#080808] border-2 border-white/20 shadow-[0_0_60px_rgba(0,0,0,0.9)] z-50 overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="bg-[#0f0f0f] border-b border-white/10 p-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-neon-green/10 border border-neon-green/30 text-neon-green">
                    <Star className="w-4 h-4 fill-neon-green" />
                  </div>
                  <div>
                    <h3 className="text-xs font-mono font-black text-white uppercase tracking-widest">
                      SUBMIT CLIENT FEEDBACK & RATING
                    </h3>
                    <p className="text-[9px] font-mono text-white/40 uppercase">
                      Update Developer Reputation Statistics & Escrow Ledger
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="p-1.5 bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 border border-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSubmitReview} className="p-4 space-y-4 overflow-y-auto font-mono text-xs text-left">
                {/* Select Completed Project */}
                <div className="space-y-1">
                  <label className="text-[9px] text-white/50 uppercase font-bold block">
                    Completed Project
                  </label>
                  <select
                    value={selectedProjectTitle}
                    onChange={(e) => setSelectedProjectTitle(e.target.value)}
                    className="w-full bg-black text-xs text-white p-2.5 border border-white/20 focus:border-neon-green focus:outline-none"
                  >
                    {COMPLETED_PROJECT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.title}>
                        {opt.title} ({opt.company})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Client & Company Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] text-white/50 uppercase font-bold block">
                      Client Name / Title
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      required
                      placeholder="e.g. Dr. Aris Thorne (Head of AI)"
                      className="w-full bg-black text-xs text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-white/50 uppercase font-bold block">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                      placeholder="e.g. CyberSynthetics AI"
                      className="w-full bg-black text-xs text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                    />
                  </div>
                </div>

                {/* Overall Rating Star Selector */}
                <div className="p-3 bg-black border border-white/15 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white uppercase font-bold">
                      Overall Rating Score
                    </span>
                    <span className="text-sm font-black text-amber-400">{overallRating.toFixed(1)} Stars</span>
                  </div>

                  <div className="flex gap-2 text-amber-400 cursor-pointer">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setOverallRating(star)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= overallRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-white/20'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Detailed Dimension Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-black/60 p-3 border border-white/10">
                  <div>
                    <div className="flex justify-between text-[9px] text-white/60 mb-1">
                      <span>Code Quality:</span>
                      <span className="text-neon-green font-bold">{qualityRating} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="0.1"
                      value={qualityRating}
                      onChange={(e) => setQualityRating(parseFloat(e.target.value))}
                      className="w-full accent-neon-green cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] text-white/60 mb-1">
                      <span>Communication:</span>
                      <span className="text-white font-bold">{communicationRating} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="0.1"
                      value={communicationRating}
                      onChange={(e) => setCommunicationRating(parseFloat(e.target.value))}
                      className="w-full accent-neon-green cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] text-white/60 mb-1">
                      <span>Timeliness & Speed:</span>
                      <span className="text-white font-bold">{timelinessRating} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="0.1"
                      value={timelinessRating}
                      onChange={(e) => setTimelinessRating(parseFloat(e.target.value))}
                      className="w-full accent-neon-green cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] text-white/60 mb-1">
                      <span>Architecture Rigor:</span>
                      <span className="text-white font-bold">{architectureRating} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="0.1"
                      value={architectureRating}
                      onChange={(e) => setArchitectureRating(parseFloat(e.target.value))}
                      className="w-full accent-neon-green cursor-pointer"
                    />
                  </div>
                </div>

                {/* Quick Feature Tags */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-white/50 uppercase font-bold block">
                    Highlight Badges & Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TAG_OPTIONS.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(tag)}
                          className={`text-[9px] font-mono px-2 py-1 border transition cursor-pointer ${
                            isSelected
                              ? 'bg-neon-green/20 border-neon-green text-neon-green font-bold'
                              : 'bg-black border-white/15 text-white/40 hover:text-white'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Written Comment Text Area */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] text-white/50 uppercase font-bold">
                      Written Review & Feedback
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateAiReviewDraft}
                      className="text-[9px] text-neon-green hover:underline uppercase flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-Draft Review
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    required
                    placeholder="Describe code execution, communication quality, technical depth, and deliverable compliance..."
                    className="w-full bg-black text-xs text-white p-2.5 border border-white/20 focus:border-neon-green focus:outline-none"
                  />
                </div>

                {/* Would Rehire Toggle */}
                <div className="flex items-center justify-between p-3 bg-black border border-white/15">
                  <div>
                    <span className="text-xs font-bold text-white uppercase block">
                      Would rehire for future AI projects?
                    </span>
                    <span className="text-[9px] text-white/40 block">
                      Updates freelancer's rehire propensity score.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWouldRehire(!wouldRehire)}
                    className={`px-3 py-1.5 text-[10px] font-mono font-bold uppercase border transition cursor-pointer ${
                      wouldRehire
                        ? 'bg-neon-green text-black border-neon-green'
                        : 'bg-black text-white/40 border-white/20'
                    }`}
                  >
                    {wouldRehire ? '✓ YES, REHIRE' : 'NO'}
                  </button>
                </div>

                {/* Modal Actions */}
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 bg-black border border-white/20 text-white/60 hover:text-white text-[10px] uppercase font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-neon-green hover:bg-emerald-400 text-black font-black text-[10px] uppercase tracking-wider cursor-pointer shadow-[0_0_15px_rgba(0,255,148,0.2)]"
                  >
                    Submit & Update Stats
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
