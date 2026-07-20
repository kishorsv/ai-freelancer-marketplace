import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Brain, 
  ArrowUpRight, 
  Cpu, 
  Zap, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  FileCode, 
  FolderGit2, 
  Clock, 
  Layers 
} from 'lucide-react';
import { Job, Contract, UserProfile } from '../types';

interface FreelancerRecommendationsProps {
  jobs: Job[];
  user: UserProfile;
  contracts: Contract[];
  onNavigateTab: (tabId: string, payload?: any) => void;
}

interface MatchResult {
  jobId: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  analysis: string;
}

export function FreelancerRecommendations({ jobs, user, contracts, onNavigateTab }: FreelancerRecommendationsProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [useFallbackMode, setUseFallbackMode] = useState<boolean>(false);

  const openJobs = jobs.filter(j => j.status === 'open');

  // Load portfolio projects from localStorage
  const getPortfolioProjects = () => {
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
        technologies: ['PyTorch', 'CUDA', 'Triton', 'C++', 'Deepspeed']
      },
      {
        id: '2',
        title: 'Autonomous Swarm Broker with LangGraph',
        category: 'Agentic Workflows',
        description: 'Constructed an autonomous team of 15 containerized agents negotiating legal compliance reviews. Implemented backoff retry schedules and local vector persistence databases to index intermediate states.',
        technologies: ['LangGraph', 'LangChain', 'FastAPI', 'Qdrant', 'Docker']
      }
    ];
  };

  // Compile project history from actual contracts (completed/active)
  const getProjectHistory = () => {
    return contracts.map(c => ({
      title: c.jobTitle,
      client: c.clientName,
      status: c.status,
      budget: c.budget,
      submittedDeliverablesCount: c.deliverablesSubmitted?.length || 0
    }));
  };

  const calculateMatches = async () => {
    setLoading(true);
    setError(null);
    setUseFallbackMode(false);

    const portfolio = getPortfolioProjects();
    const history = getProjectHistory();

    try {
      const response = await fetch('/api/match-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freelancerSkills: user.skills || [],
          expertBadges: user.expertBadges || [],
          portfolioProjects: portfolio,
          projectHistory: history,
          jobs: openJobs
        })
      });

      if (!response.ok) {
        throw new Error('Neural API returned an error.');
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setMatches(data);
        setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } else {
        throw new Error('Invalid match payload returned.');
      }
    } catch (err: any) {
      console.warn('API Match failed, falling back to local heuristics:', err);
      setError('Neural gateway busy. Employing local heuristics alignment.');
      setUseFallbackMode(true);
      runLocalHeuristics();
    } finally {
      setLoading(false);
    }
  };

  const runLocalHeuristics = () => {
    const portfolio = getPortfolioProjects();
    const portfolioTechs = new Set(portfolio.flatMap((p: any) => p.technologies || []).map((t: string) => t.toLowerCase()));
    const userSkills = new Set((user.skills || []).map(s => s.toLowerCase()));

    const heuristicMatches = openJobs.map(job => {
      const jobSkills = job.skills || [];
      const matchingSkills: string[] = [];
      const missingSkills: string[] = [];

      jobSkills.forEach(skill => {
        const skillLower = skill.toLowerCase();
        if (userSkills.has(skillLower) || portfolioTechs.has(skillLower)) {
          matchingSkills.push(skill);
        } else {
          missingSkills.push(skill);
        }
      });

      // Calculate matching ratio
      const matchRatio = jobSkills.length > 0 ? (matchingSkills.length / jobSkills.length) : 0.5;
      let score = Math.round(70 + matchRatio * 25);
      
      // Expert badges bonus
      if (user.expertBadges && user.expertBadges.length > 0) {
        score = Math.min(100, score + 4);
      }

      // Generate a dynamic local description
      const firstMatch = matchingSkills[0] || 'Machine Learning';
      const portfolioText = portfolio.length > 0 
        ? `correlates directly with your portfolio entry: "${portfolio[0].title}"`
        : `complements your declared skills.`;
      
      const analysis = `Strong local heuristics match. The project requires expert-level focus on ${jobSkills.join(', ')}. Your competence in ${firstMatch} ${portfolioText}`;

      return {
        jobId: job.id,
        matchScore: score,
        matchingSkills,
        missingSkills,
        analysis
      };
    });

    // Sort descending
    heuristicMatches.sort((a, b) => b.matchScore - a.matchScore);
    setMatches(heuristicMatches.slice(0, 5));
    setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' (Heuristic Engine)');
  };

  // Run on mount
  useEffect(() => {
    calculateMatches();
  }, [jobs.length]);

  return (
    <div className="space-y-6" id="freelancer-recommendations-panel">
      {/* Header card */}
      <div className="p-6 rounded-[24px] bg-white/[0.01] border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-neon-green/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1.5 flex-1">
          <h3 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Brain className="w-5 h-5 text-neon-green animate-pulse animate-duration-2000" /> Neural Compatibility recommendations
          </h3>
          <p className="text-xs text-white/50 font-mono leading-relaxed">
            Automated similarity indexing correlating your verified skill vectors, completed portfolio examples, past contract history, and assessment certifications against open marketplace requirements.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[9px] font-mono uppercase text-white/40">
            <span className="flex items-center gap-1">
              <FolderGit2 className="w-3.5 h-3.5 text-neon-green" /> Portfolio Sources: {getPortfolioProjects().length} Added
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-neon-green" /> History Records: {getProjectHistory().length} Contracts
            </span>
            {lastUpdated && (
              <span className="text-neon-green/80">
                Last calculated: {lastUpdated}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <button
            onClick={() => calculateMatches()}
            disabled={loading}
            className="w-full md:w-auto py-2.5 px-4 bg-black hover:bg-white/5 border border-white/15 hover:border-neon-green text-white hover:text-neon-green text-[9px] font-mono font-bold uppercase tracking-widest transition flex items-center justify-center gap-2 rounded-none cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Analyzing Weights...' : 'Recalculate Matches'}
          </button>
        </div>
      </div>

      {/* Warnings / Fallback Banner */}
      {useFallbackMode && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono uppercase tracking-wide flex items-center gap-2 rounded-none">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>Active telemetry API is utilizing local correlation fallback mode. Results optimized locally.</span>
        </div>
      )}

      {/* Main recommended board */}
      <div className="space-y-4" id="recommendations-board-list">
        {loading && matches.length === 0 ? (
          <div className="bg-black border border-white/10 p-16 text-center space-y-4 rounded-[24px]">
            <LoaderPipeLine />
          </div>
        ) : openJobs.length === 0 ? (
          <div className="bg-black rounded-[24px] border border-white/10 p-12 text-center text-white/50 font-mono text-xs uppercase tracking-widest">
            No active open jobs are indexed on the platform right now. Check back shortly.
          </div>
        ) : (
          openJobs.map((job) => {
            const matchInfo = matches.find(m => m.jobId === job.id);
            // Default matching score if not computed yet
            const score = matchInfo ? matchInfo.matchScore : 75;
            const analysis = matchInfo ? matchInfo.analysis : 'General algorithmic overlap matching core mathematical constraints.';
            const matchedSkillsList = matchInfo?.matchingSkills || [];
            const missingSkillsList = matchInfo?.missingSkills || [];

            return (
              <div key={job.id} className="bg-black border border-white/10 p-6 rounded-[24px] flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-neon-green/30 transition duration-300 relative group overflow-hidden">
                <div className="space-y-3 max-w-2xl">
                  {/* Matching Indicator tag */}
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="bg-neon-green/10 border border-neon-green/30 text-neon-green text-[9px] font-mono font-black px-3 py-0.5 rounded-full uppercase flex items-center gap-1.5 shadow-[0_2px_8px_rgba(0,255,148,0.05)]">
                      <Sparkles className="w-3.5 h-3.5 text-neon-green animate-pulse" /> {score}% Compatibility Score
                    </span>
                    <span className="text-[10px] text-white/45 font-mono uppercase tracking-wider">Budget: ${job.budget.toLocaleString()} ({job.budgetType})</span>
                    <span className="text-[10px] text-white/45 font-mono uppercase tracking-wider">Level: {job.level}</span>
                  </div>

                  <div>
                    <h4 className="text-base font-black text-white uppercase tracking-tight">{job.title}</h4>
                    <span className="text-[9px] font-mono text-white/40 block mt-0.5 uppercase">Posted by: {job.companyName || 'Enterprise Partner'}</span>
                  </div>

                  <p className="text-xs text-white/60 leading-relaxed font-mono line-clamp-2">
                    {job.description}
                  </p>

                  {/* Skills lists block */}
                  <div className="flex flex-wrap gap-y-2 gap-x-4 text-[9px] font-mono uppercase">
                    {matchedSkillsList.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-neon-green font-bold">Matches:</span>
                        <div className="flex flex-wrap gap-1">
                          {matchedSkillsList.map(s => (
                            <span key={s} className="bg-neon-green/5 text-neon-green border border-neon-green/20 px-1.5 py-0.2 rounded-[4px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {missingSkillsList.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-white/40">Gaps:</span>
                        <div className="flex flex-wrap gap-1">
                          {missingSkillsList.map(s => (
                            <span key={s} className="bg-white/5 text-white/50 border border-white/5 px-1.5 py-0.2 rounded-[4px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Analysis Bubble */}
                  <div className="p-3 bg-white/[0.02] border border-white/5 rounded-[16px] text-[10px] font-mono text-white/80 space-y-1 relative">
                    <div className="flex items-center gap-1 text-[8px] uppercase tracking-widest text-neon-green font-bold">
                      <Cpu className="w-3 h-3 text-neon-green" /> AI Match Explanation:
                    </div>
                    <p className="leading-relaxed">
                      {analysis}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  <button
                    onClick={() => {
                      onNavigateTab('browse', { selectJobId: job.id });
                    }}
                    className="w-full md:w-auto py-3 px-5 bg-neon-green hover:bg-emerald-400 text-black text-[10px] font-bold uppercase tracking-widest rounded-[16px] transition flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(0,255,148,0.1)] cursor-pointer"
                  >
                    Open Pitch Interface <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function LoaderPipeLine() {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <RefreshCw className="w-10 h-10 text-neon-green animate-spin" />
      <div className="space-y-1.5">
        <span className="block text-xs font-mono uppercase tracking-widest text-neon-green font-bold animate-pulse">Running Neural Alignment Matcher</span>
        <span className="block text-[8px] font-mono uppercase tracking-widest text-white/40">
          Interrogating vector embeddings, correlation matrices, and feedback heuristics...
        </span>
      </div>
    </div>
  );
}
