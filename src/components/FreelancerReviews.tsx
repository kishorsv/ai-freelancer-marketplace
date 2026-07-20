import React from 'react';
import { Star, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react';

interface Review {
  id: string;
  client: string;
  company: string;
  rating: number;
  comment: string;
  date: string;
  project: string;
  sentiment: 'positive' | 'neutral' | 'mixed';
}

export function FreelancerReviews() {
  const reviews: Review[] = [
    {
      id: '1',
      client: 'Sarah Jenkins (CTO)',
      company: 'Aperture Cognitive Systems',
      rating: 5.0,
      comment: 'Absolutely phenomenal execution. Transferred our custom legal LLM onto Arbitrum pipelines with zero weight loss and decreased batch latency. Highly communicative and elite developer.',
      date: 'June 18, 2026',
      project: 'LLaMA-3.1 Fine-Tuning & Swarm Alignment',
      sentiment: 'positive'
    },
    {
      id: '2',
      client: 'Marcus Vance (ML Lead)',
      company: 'OmniDoc Corp AI Labs',
      rating: 4.9,
      comment: 'Excellent understanding of semantic embedding systems and Triton thread-block grid configuration. Highly recommended for close-to-metal neural optimization.',
      date: 'May 04, 2026',
      project: 'BioGPT Medical Adapter Quantization',
      sentiment: 'positive'
    },
    {
      id: '3',
      client: 'David Chen (Founder)',
      company: 'Autonomous Retail Inc',
      rating: 5.0,
      comment: 'Engineered a brilliant multi-agent RAG broker in under two weeks. Our search relevance score jumped by 40% using his custom sliding chunking models.',
      date: 'April 20, 2026',
      project: 'Swarm Broker custom LangGraph nodes',
      sentiment: 'positive'
    }
  ];

  return (
    <div className="space-y-6" id="freelancer-reviews-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">Trust & Peer Reviews</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Vetted recommendations, sentiment indicators, and client ledger reviews.</p>
      </div>

      {/* Trust metric block row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="reviews-top-indicators">
        <div className="bg-black p-5 border border-white/10 rounded-[24px]">
          <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Overall Rating Score</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-mono font-black text-white">4.97</span>
            <div className="flex text-amber-400 gap-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            </div>
          </div>
          <span className="text-[9px] font-mono text-white/40 block mt-1.5 uppercase">across 14 certified contracts</span>
        </div>

        <div className="bg-black p-5 border border-white/10 rounded-[24px]">
          <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">NLP Sentiment Analysis</span>
          <h4 className="text-3xl font-mono font-black text-neon-green mt-2">99.4%</h4>
          <span className="text-[9px] font-mono text-white/45 block mt-1.5 uppercase">✓ Overwhelmingly positive text density</span>
        </div>

        <div className="bg-black p-5 border border-white/10 rounded-[24px] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Rehire Propensity</span>
            <h4 className="text-3xl font-mono font-black text-white mt-2">100%</h4>
            <span className="text-[9px] font-mono text-white/45 block mt-1.5 uppercase">Zero dispute or refund triggers</span>
          </div>
          <ShieldCheck className="w-8 h-8 text-neon-green" />
        </div>
      </div>

      {/* List of client cards */}
      <div className="space-y-4" id="client-reviews-list">
        {reviews.map((rev) => (
          <div key={rev.id} className="bg-black border border-white/10 p-6 rounded-[24px] space-y-4 hover:border-neon-green/10 transition duration-300">
            <div className="flex justify-between items-start flex-wrap gap-3">
              <div>
                <span className="text-[9px] font-mono text-neon-green uppercase font-bold tracking-widest">VERIFIED PROJECT: {rev.project}</span>
                <h4 className="text-sm font-bold text-white uppercase tracking-tight mt-1">{rev.client}</h4>
                <p className="text-xs text-white/50 font-mono">{rev.company}</p>
              </div>

              <div className="text-right shrink-0">
                <div className="flex text-amber-400 gap-0.5 mb-1.5 justify-end">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < Math.floor(rev.rating) ? 'fill-amber-400 text-amber-400' : 'text-white/20'}`} />
                  ))}
                </div>
                <span className="text-[10px] font-mono text-white/40">{rev.date}</span>
              </div>
            </div>

            <p className="text-xs text-white/80 leading-relaxed font-mono p-4 bg-[#050505] border border-white/5 rounded-[16px]">
              "{rev.comment}"
            </p>

            <div className="flex items-center gap-1.5 pt-1 text-[9px] font-mono uppercase text-neon-green font-bold">
              <Sparkles className="w-3.5 h-3.5" /> AI PROCTOR: COMMITTED ON BLOCKCHAIN LEDGER
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
