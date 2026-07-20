import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Cpu,
  Layers,
  Award,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  Check,
  Target,
  TrendingUp,
  Brain,
  Zap,
  Briefcase
} from 'lucide-react';
import { Job, UserProfile } from '../types';

interface AIJobMatcherProps {
  user: UserProfile;
  jobs: Job[];
  onApplyJob: (job: Job) => void;
}

interface MatchResult {
  jobId: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  analysis: string;
}

export default function AIJobMatcher({ user, jobs, onApplyJob }: AIJobMatcherProps) {
  const [matching, setMatching] = useState(false);
  const [results, setResults] = useState<MatchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [logIndex, setLogIndex] = useState(0);

  const logs = [
    'Initializing advanced semantic cross-matching layer...',
    'Extracting candidate self-declared skill set vectors...',
    'Retrieving verified expert badges and technical assessment checkpoints...',
    'Ingesting active marketplace contract descriptions and taxonomy maps...',
    'Executing multi-head cross-attention cosine alignment...',
    'Synthesizing personalized capability gap explanations...'
  ];

  // Handle simulation logs while API matches
  useEffect(() => {
    let interval: any;
    if (matching && logIndex < logs.length) {
      interval = setInterval(() => {
        setScanLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${logs[logIndex]}`]);
        setLogIndex((prev) => prev + 1);
      }, 400);
    }
    return () => clearInterval(interval);
  }, [matching, logIndex]);

  const handleRunMatcher = async () => {
    setMatching(true);
    setError(null);
    setScanLogs([]);
    setLogIndex(0);
    setResults([]);

    try {
      const res = await fetch('/api/match-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freelancerSkills: user.skills || [],
          expertBadges: user.expertBadges || [],
          jobs: jobs.filter(j => j.status === 'open') // only match open jobs
        })
      });

      if (!res.ok) {
        throw new Error('Talent match server returned an error response.');
      }

      const matchResults = await res.json();
      
      // Delay slightly if logs are still typing for a cool high-tech user experience
      const remainingLogs = logs.slice(logIndex);
      if (remainingLogs.length > 0) {
        await new Promise((resolve) => setTimeout(resolve, remainingLogs.length * 400 + 200));
      }

      setResults(matchResults);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during matching.');
    } finally {
      setMatching(false);
    }
  };

  // Find the full job details based on ID
  const getJobDetails = (id: string): Job | undefined => {
    return jobs.find((j) => j.id === id);
  };

  return (
    <div className="bg-[#050505] border border-white/10 p-6 font-mono text-xs rounded-none shadow-[0_4px_24px_rgba(0,0,0,0.8)] relative overflow-hidden" id="ai-job-matcher-widget">
      {/* Absolute high-tech neon details */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-neon-green/5 blur-3xl rounded-full -z-10" />
      <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-cyan-500/5 blur-3xl rounded-full -z-10" />

      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-4 mb-5 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-neon-green animate-pulse" />
            <h3 className="text-sm font-black text-white uppercase tracking-wider">AI Autonomous Job Matcher</h3>
          </div>
          <p className="text-[10px] text-white/50 mt-1 uppercase tracking-wide leading-relaxed">
            Scan and align active contracts based on your verified skills & assessment scores
          </p>
        </div>

        <button
          onClick={handleRunMatcher}
          disabled={matching}
          className={`py-2 px-5 font-black uppercase text-[10px] tracking-widest rounded-none transition duration-150 flex items-center gap-2 border ${
            matching
              ? 'bg-white/5 border-white/10 text-white/40 cursor-not-allowed'
              : 'bg-neon-green text-black border-neon-green hover:bg-emerald-400 hover:shadow-[0_0_15px_rgba(57,255,20,0.25)]'
          }`}
        >
          <Cpu className={`w-3.5 h-3.5 ${matching ? 'animate-spin' : ''}`} />
          {matching ? 'ENGINE ACTIVE...' : 'RUN COGNITIVE ALIGNMENT'}
        </button>
      </div>

      {/* Profile Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 bg-black/40 border border-white/5 p-4">
        <div>
          <span className="text-[8px] text-white/40 uppercase tracking-widest block font-bold mb-1.5">
            Ingested Skills Inventory:
          </span>
          {user.skills && user.skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {user.skills.map((skill) => (
                <span key={skill} className="text-[8px] font-mono font-bold text-white/80 bg-white/5 border border-white/10 px-2 py-0.5 rounded-none uppercase">
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[9px] text-yellow-500 uppercase">
              ⚠️ No skills entered. Configure your profile.
            </span>
          )}
        </div>

        <div>
          <span className="text-[8px] text-white/40 uppercase tracking-widest block font-bold mb-1.5">
            Verified Credentials & Assessment Badges:
          </span>
          {user.expertBadges && user.expertBadges.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {user.expertBadges.map((badge) => (
                <span key={badge} className="text-[8px] font-mono font-black text-neon-green bg-neon-green/10 border border-neon-green/20 px-2 py-0.5 rounded-none uppercase tracking-wide flex items-center gap-1">
                  <Award className="w-3 h-3" /> {badge}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[9px] text-white/40 uppercase leading-relaxed block">
              No badges earned. Complete assessments to heavily boost alignment scores!
            </span>
          )}
        </div>
      </div>

      {/* Error Output */}
      {error && (
        <div className="bg-rose-500/5 border border-rose-500/25 text-rose-400 p-4 mb-5 flex gap-2.5 items-start">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase text-[9px] tracking-wider mb-0.5">Matching Query Error</p>
            <p className="text-[10px] text-white/70 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Matching Loader View */}
      <AnimatePresence>
        {matching && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-5 border border-neon-green/20 bg-black p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-neon-green font-bold uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-ping" />
                Neural Matchmaker Core Executing:
              </span>
              <span className="text-[8px] text-white/30 font-mono uppercase">
                Step {logIndex} of {logs.length}
              </span>
            </div>

            {/* Simulated Scanning Logs Console */}
            <div className="bg-black/80 border border-white/5 p-3 font-mono text-[9px] text-white/60 space-y-1.5 max-h-36 overflow-y-auto leading-relaxed">
              {scanLogs.map((log, i) => (
                <div key={i} className="flex gap-1.5">
                  <span className="text-neon-green select-none">❯</span>
                  <span>{log}</span>
                </div>
              ))}
              <div className="flex gap-1.5 text-neon-green/40 animate-pulse">
                <span className="select-none">❯</span>
                <span>Synthesizing vectors and ranking...</span>
              </div>
            </div>

            {/* Static Visual Progress Track */}
            <div className="h-1 bg-white/5 relative overflow-hidden">
              <motion.div
                initial={{ left: '-100%' }}
                animate={{ left: '100%' }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                className="absolute top-0 bottom-0 w-1/3 bg-neon-green"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Initial Empty State */}
      {!matching && results.length === 0 && !error && (
        <div className="bg-black/20 border border-white/5 p-8 text-center space-y-3">
          <Brain className="w-8 h-8 text-white/20 mx-auto" />
          <p className="text-[10px] text-white/60 max-w-sm mx-auto leading-relaxed uppercase">
            Let the neural matchmaker evaluate your expert credentials. Hit the alignment button to extract optimal gigs.
          </p>
        </div>
      )}

      {/* Job Matching Results List */}
      {!matching && results.length > 0 && (
        <div className="space-y-4" id="matcher-results-panel">
          <div className="flex items-center justify-between">
            <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest">
              Top Cognitive Match Alignment Matches:
            </span>
            <span className="text-[9px] text-neon-green font-mono uppercase tracking-widest font-black">
              Optimal Match Complete (5 Gigs)
            </span>
          </div>

          <div className="space-y-3.5">
            {results.map((resItem, index) => {
              const fullJob = getJobDetails(resItem.jobId);
              if (!fullJob) return null;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={resItem.jobId}
                  className="p-5 bg-black border border-white/10 hover:border-neon-green/40 transition duration-150 flex flex-col md:flex-row gap-5 justify-between items-start"
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    {/* Header line with Score and Title */}
                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Score Indicator */}
                      <div className="flex items-center gap-1.5 bg-neon-green/10 border border-neon-green/20 px-2 py-0.5">
                        <Target className="w-3.5 h-3.5 text-neon-green" />
                        <span className="text-[10px] text-neon-green font-black font-mono">
                          {resItem.matchScore}% MATCH
                        </span>
                      </div>

                      <h4 className="text-xs font-black text-white uppercase tracking-tight truncate max-w-md">
                        {fullJob.title}
                      </h4>
                    </div>

                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[9px] text-white/40">
                      <span>Client: <span className="text-white/70 uppercase">{fullJob.companyName}</span></span>
                      <span>•</span>
                      <span>Budget: <span className="text-neon-green font-bold">${fullJob.budget.toLocaleString()}{fullJob.budgetType === 'hourly' ? '/hr' : ''}</span></span>
                      <span>•</span>
                      <span>Category: <span className="text-white/70 uppercase">{fullJob.category}</span></span>
                    </div>

                    {/* Personalized Match Explanation */}
                    <div className="text-[10px] text-white/80 leading-relaxed bg-white/[0.01] border-l-2 border-neon-green/30 px-3 py-2 italic">
                      "{resItem.analysis}"
                    </div>

                    {/* Technical Skill Breakdown */}
                    <div className="space-y-1.5">
                      {resItem.matchingSkills.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[8px] text-neon-green/60 font-bold uppercase tracking-wider">Matching:</span>
                          {resItem.matchingSkills.map((s) => (
                            <span key={s} className="text-[8px] font-bold text-neon-green bg-neon-green/5 border border-neon-green/15 px-1.5 py-0.2 rounded-none">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {resItem.missingSkills.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[8px] text-white/30 font-bold uppercase tracking-wider">Missing required:</span>
                          {resItem.missingSkills.map((s) => (
                            <span key={s} className="text-[8px] text-white/50 bg-white/5 border border-white/10 px-1.5 py-0.2 rounded-none">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex md:flex-col gap-2 shrink-0 w-full md:w-auto pt-2 md:pt-0">
                    <button
                      onClick={() => onApplyJob(fullJob)}
                      className="flex-1 py-2 px-4 bg-neon-green text-black font-black uppercase text-[9px] tracking-widest rounded-none hover:bg-emerald-400 transition duration-150 flex items-center justify-center gap-1"
                    >
                      Apply Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
