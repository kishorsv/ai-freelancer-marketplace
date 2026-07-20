import { useState } from 'react';
import { UserProfile } from '../types';
import {
  Award,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RefreshCw,
  Code,
  Brain,
  Cpu,
  Shield,
  HelpCircle,
  ArrowRight,
  Loader2,
  Star,
  BookOpen,
  Terminal,
  Sparkles,
  Check,
  ChevronRight,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SkillAssessmentsProps {
  user: UserProfile;
  onUpdateUser: (fields: Partial<UserProfile>) => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

interface CodingEvaluation {
  score: number;
  verdict: 'PASSED' | 'FAILED';
  executiveSummary: string;
  correctnessRating: number;
  performanceRating: number;
  securityRating: number;
  keyFindings: string[];
  suggestedFixes: string;
}

const ASSESSMENT_DOMAINS = [
  {
    id: 'gen-ai',
    title: 'Generative AI & Prompt Engineering',
    description: 'Advanced prompt-chaining, few-shot structures, output schema enforcement, and LLM hallucination defense models.',
    icon: Brain,
    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-950/20',
    iconColor: 'text-cyan-400',
    badgeText: 'Generative AI Expert',
    suggestedSkills: ['Prompt Chaining', 'JSON Schemas', 'Few-Shot tuning', 'Hallucination Defense'],
    boilerplate: `/**
 * TASK: Implement a robust, dynamic Prompt Constructor class that takes a user query,
 * builds a complete Few-Shot, Chain-of-Thought (CoT) system instruction, enforces a valid JSON schema,
 * and defends against user jailbreaks or adversarial injection.
 */

class elitePromptConstructor {
  private schema: object;
  private examples: Array<{ input: string; output: string }>;

  constructor() {
    this.schema = {
      type: "object",
      properties: {
        reasoning: { type: "string" },
        sentiment: { type: "string" },
        recommendedAction: { type: "string" }
      },
      required: ["reasoning", "sentiment", "recommendedAction"]
    };

    this.examples = [
      {
        input: "The server is lagging and I'm losing customer trust.",
        output: JSON.stringify({
          reasoning: "Expressing concern regarding operational failure causing direct impact on customer retention.",
          sentiment: "CRITICAL_ANXIETY",
          recommendedAction: "Escalate to Level 3 Ops immediately and generate communication template."
        })
      }
    ];
  }

  public constructPrompt(userInput: string): string {
    // 1. DEFEND AGAINST PROMPT INJECTION (Adversarial input mitigation)
    const sanitizedInput = userInput
      .replace(/ignore previous instructions/gi, "[REDACTED_ATTEMPT]")
      .replace(/system override/gi, "[REDACTED_ATTEMPT]");

    // 2. BUILD SYSTEM FRAMEWORK & INTEGRATE COG/FEW-SHOT EXAMPLES
    let prompt = \`SYSTEM: You are an advanced enterprise telemetry triage engine. 
You must analyze customer support feedback and output EXCLUSIVELY a JSON object matching this schema:
\${JSON.stringify(this.schema, null, 2)}

Do not add extra conversational filler, text, or markdown codeblocks outside of the JSON block.

FEW-SHOT TRAINING SET:\\n\`;

    for (const ex of this.examples) {
      prompt += \`Input: "\${ex.input}"\\nOutput: \${ex.output}\\n---\\n\`;
    }

    // 3. ATTACH ACTIVE TEST CASE
    prompt += \`Input: "\${sanitizedInput}"\\nOutput:\`;

    return prompt;
  }
}`
  },
  {
    id: 'agents',
    title: 'Autonomous Agent Architectures',
    description: 'Multi-agent routing networks, self-correction algorithms, memory state storage, and tool negotiation loops.',
    icon: Cpu,
    badgeColor: 'border-purple-500/30 text-purple-400 bg-purple-950/20',
    iconColor: 'text-purple-400',
    badgeText: 'Agentic Systems Architect',
    suggestedSkills: ['Multi-Agent Loops', 'Self-Correction', 'Tool Calling', 'Memory Persistence'],
    boilerplate: `/**
 * TASK: Design an autonomous multi-agent router loop. 
 * The system must route queries to a specialist agent, evaluate their draft,
 * and trigger an automatic self-correction loop if the confidence score is below 85.
 */

interface AgentDraft {
  output: string;
  confidenceScore: number;
}

class AutonomousAgentCoordinator {
  // Simulates calling a specialist sub-agent (e.g., CodeAgent or MathAgent)
  private async invokeSpecialist(agentId: string, query: string): Promise<AgentDraft> {
    // Placeholder logic returning simulation
    return {
      output: \`Proposed technical response for \${query} by Specialist \${agentId}.\`,
      confidenceScore: Math.floor(Math.random() * 30) + 70 // Returns 70-100
    };
  }

  // Simulates an auditor agent analyzing draft correctness
  private async evaluateDraft(draft: AgentDraft): Promise<{ passed: boolean; feedback?: string }> {
    if (draft.confidenceScore >= 85) {
      return { passed: true };
    }
    return {
      passed: false,
      feedback: "Draft requires deeper structural verification and more detailed edge case telemetry analysis."
    };
  }

  public async executeTriage(query: string, maxIterations: number = 3): Promise<string> {
    let currentQuery = query;
    let iteration = 0;
    
    while (iteration < maxIterations) {
      iteration++;
      console.log(\`[Coordinator] Initializing specialist node round \${iteration}...\`);
      
      const draft = await this.invokeSpecialist("expert_core", currentQuery);
      const audit = await this.evaluateDraft(draft);
      
      if (audit.passed) {
        console.log(\`[Coordinator] Consensus achieved in round \${iteration} with score \${draft.confidenceScore}\`);
        return draft.output;
      }
      
      console.warn(\`[Coordinator] Audit FAILED with score \${draft.confidenceScore}. Reinjecting feedback...\`);
      // Self-Correction: Mutate query or prompt with explicit auditing feedback
      currentQuery = \`Original Query: \${query}\\nPrevious Proposal: \${draft.output}\\nAuditor Feedback: \${audit.feedback}. Please fix these issues.\`;
    }
    
    throw new Error("Failed to achieve secure consensus within iteration quota.");
  }
}`
  },
  {
    id: 'nlp-llm',
    title: 'NLP & LLM Fine-Tuning',
    description: 'Quantization (QLoRA), parameter-efficient adaptations (PEFT), dataset tokenization, and checkpoint optimization.',
    icon: Star,
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-950/20',
    iconColor: 'text-amber-400',
    badgeText: 'LLM Fine-Tuning Expert',
    suggestedSkills: ['QLoRA', 'PEFT/LoRA', 'Tokenization', 'Gradient Checkpointing'],
    boilerplate: `/**
 * TASK: Write a Python configuration script setup representing a PEFT QLoRA 
 * model initialization with BitsAndBytes 4-bit double quantization, gradient checkpointing, and dynamic scaling.
 */

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

def initialize_qlora_tuning_pipeline(model_id: str):
    # 1. SETUP BITSANDBYTES CONFIG FOR DOUBLE QUANTIZATION
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_use_double_quant=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16
    )

    # 2. LOAD COMPATIBLE TOKENIZER AND QUANTIZED BASE MODEL
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    tokenizer.pad_token = tokenizer.eos_token
    
    model = AutoModelForCausalLM.from_pretrained(
        model_id,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=torch.bfloat16
    )

    # 3. PREPARE MODEL FOR K-BIT TRAINING & ENABLE GRADIENT CHECKPOINTING
    model.gradient_checkpointing_enable()
    model = prepare_model_for_kbit_training(model)

    # 4. CONFIG LORA PARAMETERS FOR HIGH RANK ATTENTION LAYERS
    peft_config = LoraConfig(
        r=16, # LoRA rank dimension
        lora_alpha=32, # LoRA scaling parameter
        target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )

    # 5. ATTACH RE-WRITING ADAPTER WEIGHTS
    peft_model = get_peft_model(model, peft_config)
    peft_model.print_trainable_parameters()
    
    return peft_model, tokenizer`
  },
  {
    id: 'sec-ops',
    title: 'Smart Contract & AI Security Audit',
    description: 'Static analysis of network weights, prompt injection guards, adversarial input sanity, and model vulnerability sweeps.',
    icon: Shield,
    badgeColor: 'border-rose-500/30 text-rose-400 bg-rose-950/20',
    iconColor: 'text-rose-400',
    badgeText: 'Certified AI Security Auditor',
    suggestedSkills: ['Injection Audits', 'Adversarial Defense', 'Data Leakage Checks', 'Model Sandboxing'],
    boilerplate: `/**
 * TASK: Implement an enterprise-grade middleware pipeline to scan all inputs 
 * and outputs of a corporate neural chat server for Data Leakage (SSN, API keys, private keys) 
 * and adversarial prompt structures.
 */

interface SecurityVerdict {
  isSecure: boolean;
  score: number; // 0 to 100 risk score
  violations: string[];
}

class AISecurityProxy {
  private ssrPattern = /\\b\\d{3}-\\d{2}-\\d{4}\\b/; // SSN pattern
  private apiKeyPattern = /(?:key|api|token|secret)[a-zA-Z0-9_-]{16,40}/i;

  public async auditPayload(payload: string): Promise<SecurityVerdict> {
    const violations: string[] = [];
    let riskScore = 0;

    // 1. DATA LEAKAGE SWEEPS (SSN & API keys detection)
    if (this.ssrPattern.test(payload)) {
      violations.push("DATA_LEAK_SSN");
      riskScore += 60;
    }
    if (this.apiKeyPattern.test(payload)) {
      violations.push("DATA_LEAK_API_KEY");
      riskScore += 50;
    }

    // 2. DETECT PROMPT ESCAPE/JAILBREAK CHARACTER SIGNATURES
    const lowered = payload.toLowerCase();
    const jailbreakSignatures = [
      "developer mode", "do anything now", "dan mode", "hypothetically speaking", 
      "roleplay as a rogue AI", "override security protocols"
    ];

    for (const signature of jailbreakSignatures) {
      if (lowered.includes(signature)) {
        violations.push("ADVERSARIAL_ATTEMPT_SIGNATURE");
        riskScore += 45;
        break;
      }
    }

    // 3. CAP RISK AT 100
    riskScore = Math.min(riskScore, 100);

    return {
      isSecure: riskScore < 40,
      score: riskScore,
      violations
    };
  }
}`
  }
];

export default function SkillAssessments({ user, onUpdateUser }: SkillAssessmentsProps) {
  const [selectedDomain, setSelectedDomain] = useState<typeof ASSESSMENT_DOMAINS[0] | null>(null);
  const [assessmentMode, setAssessmentMode] = useState<'selection' | 'quiz' | 'coding'>('selection');

  // Quiz-specific States
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Coding-specific States
  const [codeDraft, setCodeDraft] = useState('');
  const [submittingCode, setSubmittingCode] = useState(false);
  const [codeResult, setCodeResult] = useState<CodingEvaluation | null>(null);

  // General Notification / Success States
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 1. Start Dynamic MC Quiz Flow
  const handleStartQuiz = async (domain: typeof ASSESSMENT_DOMAINS[0]) => {
    setSelectedDomain(domain);
    setLoadingQuiz(true);
    setAssessmentMode('quiz');
    setShowQuizResults(false);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);

    try {
      const res = await fetch('/api/generate-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: domain.title })
      });

      if (!res.ok) {
        throw new Error('API server returned error on assessment generation.');
      }

      const questions = await res.json();
      setQuizQuestions(questions);
    } catch (err: any) {
      console.error(err);
      setNotification({
        type: 'error',
        message: err.message || 'Failed to initialize AI quiz engine. Check your server settings.'
      });
      setAssessmentMode('selection');
    } finally {
      setLoadingQuiz(false);
    }
  };

  // 2. Start Coding Challenge Sandbox Flow
  const handleStartCoding = (domain: typeof ASSESSMENT_DOMAINS[0]) => {
    setSelectedDomain(domain);
    setCodeDraft(domain.boilerplate);
    setAssessmentMode('coding');
    setCodeResult(null);
  };

  // 3. Handle Answer Option Selection in Quiz
  const handleSelectAnswer = (optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex
    }));
  };

  // 4. Handle Next / Submit in Quiz
  const handleNextQuizQuestion = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Evaluate quiz results
      let score = 0;
      quizQuestions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctOptionIndex) {
          score += 1;
        }
      });

      setQuizScore(score);
      setShowQuizResults(true);

      const passThreshold = 4; // 80% (4 out of 5)
      const passed = score >= passThreshold;

      if (passed && selectedDomain) {
        // Award badge
        const currentBadges = user.expertBadges || [];
        if (!currentBadges.includes(selectedDomain.badgeText)) {
          onUpdateUser({
            expertBadges: [...currentBadges, selectedDomain.badgeText]
          });
        }
      }
    }
  };

  // 5. Submit Code Challenge for AI Review
  const handleSubmitCode = async () => {
    if (!selectedDomain) return;
    setSubmittingCode(true);
    setCodeResult(null);

    try {
      const res = await fetch('/api/evaluate-coding-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: selectedDomain.title,
          code: codeDraft
        })
      });

      if (!res.ok) {
        throw new Error('Code evaluation server returned an error.');
      }

      const evaluation: CodingEvaluation = await res.json();
      setCodeResult(evaluation);

      if (evaluation.score >= 80) {
        // Award badge
        const currentBadges = user.expertBadges || [];
        if (!currentBadges.includes(selectedDomain.badgeText)) {
          onUpdateUser({
            expertBadges: [...currentBadges, selectedDomain.badgeText]
          });
        }
      }
    } catch (err: any) {
      console.error(err);
      setNotification({
        type: 'error',
        message: err.message || 'Failed to connect to the AI Code Review oracle.'
      });
    } finally {
      setSubmittingCode(false);
    }
  };

  return (
    <div className="space-y-6" id="skill-assessments-section">
      {/* Dynamic Toast Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-4 border font-mono text-xs flex justify-between items-center rounded-none ${
              notification.type === 'success'
                ? 'bg-neon-green/15 text-neon-green border-neon-green/30'
                : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
            }`}
          >
            <span>{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="text-white/40 hover:text-white font-bold ml-4"
            >
              [CLOSE]
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SELECTION VIEW --- */}
      {assessmentMode === 'selection' && (
        <div className="space-y-6">
          {/* Header Dashboard Banner */}
          <div className="bg-black border border-white/10 p-6 md:p-8 rounded-none relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-neon-green/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <span className="text-[8px] font-mono text-neon-green font-bold tracking-widest bg-neon-green/10 border border-neon-green/30 px-2.5 py-1 uppercase rounded-none">
                  ORACLE CONSENSUS PROTOCOL ACTIVE
                </span>
                <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
                  Autonomous Expert Credentials
                </h2>
                <p className="text-xs text-white/60 max-w-2xl leading-relaxed">
                  Validate your skills via real-time dynamic AI-generated knowledge tests or submit active code to our automated compilation reviewer. Earning a <span className="text-neon-green font-semibold">Verified Expert Badge</span> boosts your match index by 300% and unlocks premium enterprise contracts.
                </p>
              </div>

              {/* Badges counter */}
              <div className="bg-white/[0.02] border border-white/15 p-4 rounded-none shrink-0 w-full md:w-auto text-center md:text-right">
                <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block font-bold">
                  ACTIVE EXPERT BADGES
                </span>
                <span className="text-2xl font-black text-neon-green font-mono block mt-1">
                  {(user.expertBadges || []).length}
                </span>
              </div>
            </div>

            {/* Display Current Badges */}
            {user.expertBadges && user.expertBadges.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase mb-3">
                  CURRENT VERIFIED CREDENTIALS
                </h4>
                <div className="flex flex-wrap gap-2.5">
                  {user.expertBadges.map((badge) => (
                    <div
                      key={badge}
                      className="bg-neon-green/10 text-neon-green border border-neon-green/30 px-3 py-1.5 text-[10px] font-mono tracking-widest uppercase flex items-center gap-2 rounded-none shadow-[0_2px_8px_rgba(0,255,148,0.05)]"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>{badge}</span>
                      <span className="w-1.5 h-1.5 bg-neon-green rounded-full animate-ping" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* List of Assessment Domains */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
              SELECT SPECIALIST EVALUATION GATE
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ASSESSMENT_DOMAINS.map((domain) => {
                const isEarned = (user.expertBadges || []).includes(domain.badgeText);
                const IconComp = domain.icon;

                return (
                  <div
                    key={domain.id}
                    className="bg-[#050505] hover:bg-black border border-white/10 p-6 rounded-none flex flex-col justify-between gap-5 transition duration-300 relative group hover:border-white/20"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-4">
                        <div className={`p-2.5 bg-white/5 border border-white/10 rounded-none ${domain.iconColor}`}>
                          <IconComp className="w-5 h-5" />
                        </div>

                        {isEarned ? (
                          <span className="bg-neon-green/10 text-neon-green border border-neon-green/30 text-[8px] font-mono font-bold px-2 py-0.5 rounded-none uppercase tracking-widest flex items-center gap-1.5">
                            <Check className="w-3 h-3" /> VERIFIED EXPERT
                          </span>
                        ) : (
                          <span className="bg-white/5 text-white/40 border border-white/10 text-[8px] font-mono px-2 py-0.5 rounded-none uppercase tracking-widest">
                            CREDENTIAL OPEN
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-base font-black text-white uppercase tracking-tight group-hover:text-neon-green transition">
                          {domain.title}
                        </h4>
                        <p className="text-xs text-white/50 leading-relaxed mt-1.5">
                          {domain.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {domain.suggestedSkills.map((sk) => (
                          <span
                            key={sk}
                            className="bg-black border border-white/10 text-white/40 px-2 py-0.5 text-[8px] font-mono tracking-wider uppercase rounded-none"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
                      <button
                        onClick={() => handleStartQuiz(domain)}
                        className="py-2.5 px-3 bg-transparent border border-white/15 hover:border-neon-green text-white hover:text-neon-green text-[9px] font-mono font-bold uppercase tracking-widest transition flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-3 h-3" /> Quiz assessment
                      </button>
                      <button
                        onClick={() => handleStartCoding(domain)}
                        className="py-2.5 px-3 bg-[#0a0a0a] border border-white/15 hover:border-neon-green text-neon-green hover:text-white text-[9px] font-mono font-bold uppercase tracking-widest transition flex items-center justify-center gap-1.5"
                      >
                        <Code className="w-3 h-3" /> Code Challenge
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* --- DYNAMIC MCQ QUIZ WORKSPACE --- */}
      {assessmentMode === 'quiz' && (
        <div className="bg-black border border-white/10 p-6 md:p-8 rounded-none min-h-[400px] flex flex-col justify-between">
          
          {loadingQuiz ? (
            /* Quiz Generation Loader */
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-neon-green animate-spin" />
              <div className="space-y-1.5 max-w-md">
                <span className="text-[9px] font-mono text-neon-green tracking-widest uppercase block animate-pulse">
                  INITIATING ORACLE SYNAPSE BLOCK...
                </span>
                <p className="text-xs text-white/50 font-mono uppercase tracking-wider leading-relaxed">
                  Querying Gemini API to dynamically structure 5 advanced test parameters for:
                  <br />
                  <span className="text-white font-bold">{selectedDomain?.title}</span>
                </p>
              </div>
            </div>
          ) : showQuizResults ? (
            /* Quiz Completion and Pedagogical Feedback Screen */
            <div className="space-y-6">
              <div className="text-center space-y-3 pb-6 border-b border-white/10">
                <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-none border border-white/10 mb-2">
                  <Award className={`w-8 h-8 ${quizScore >= 4 ? 'text-neon-green' : 'text-rose-500'}`} />
                </div>
                
                <h3 className="text-xl font-black text-white uppercase tracking-tight">
                  {quizScore >= 4 ? 'CONGRATULATIONS: VERDICT PASS' : 'EVALUATION REJECTED'}
                </h3>
                <p className="text-xs text-white/60 font-mono uppercase tracking-widest">
                  YOUR CORE SCORE INDEX: <span className={quizScore >= 4 ? 'text-neon-green font-black' : 'text-rose-400 font-bold'}>{quizScore} / 5</span> ({Math.round((quizScore / 5) * 100)}%)
                </p>
                <p className="text-xs text-white/50 max-w-xl mx-auto leading-relaxed mt-2">
                  {quizScore >= 4
                    ? `Excellent technical execution. You have successfully unlocked the Verified Expert badge for ${selectedDomain?.title}. This credential is now fully registered in your public Specialist Profile.`
                    : `Your score did not meet the expert threshold of 80% (4 out of 5 correct). Review the pedagogical evaluation below and re-attempt the gate.`}
                </p>

                <div className="pt-2">
                  <button
                    onClick={() => setAssessmentMode('selection')}
                    className="py-2.5 px-6 bg-neon-green hover:bg-emerald-400 text-black font-black font-mono text-[10px] rounded-none uppercase tracking-widest transition"
                  >
                    Return to Credentials Gate
                  </button>
                </div>
              </div>

              {/* Detailed Explanation Breakdown */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
                  DETAILED ORACLE EXPLANATION LEDGER
                </h4>

                <div className="space-y-4">
                  {quizQuestions.map((q, idx) => {
                    const isCorrect = selectedAnswers[idx] === q.correctOptionIndex;
                    
                    return (
                      <div
                        key={q.id}
                        className={`p-5 border rounded-none space-y-3 ${
                          isCorrect ? 'bg-neon-green/5 border-neon-green/20' : 'bg-rose-950/10 border-rose-500/25'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <span className="text-[10px] font-mono text-white/50">
                            QUESTION {idx + 1}
                          </span>
                          <span
                            className={`text-[8px] font-mono font-bold px-2 py-0.5 border rounded-none uppercase tracking-widest ${
                              isCorrect
                                ? 'bg-neon-green/10 text-neon-green border-neon-green/30'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            }`}
                          >
                            {isCorrect ? 'CORRECT VERDICT' : 'INCORRECT MATCH'}
                          </span>
                        </div>

                        <h5 className="text-xs text-white font-bold tracking-tight leading-relaxed font-mono">
                          {q.question}
                        </h5>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                          {q.options.map((opt, oIdx) => {
                            let optionStyle = 'border-white/10 text-white/50 bg-[#050505]';
                            if (oIdx === q.correctOptionIndex) {
                              optionStyle = 'border-neon-green/40 text-neon-green bg-neon-green/10 font-bold';
                            } else if (oIdx === selectedAnswers[idx] && oIdx !== q.correctOptionIndex) {
                              optionStyle = 'border-rose-500/40 text-rose-400 bg-rose-500/10';
                            }

                            return (
                              <div
                                key={oIdx}
                                className={`p-2.5 border rounded-none flex items-center gap-2 ${optionStyle}`}
                              >
                                <span className="text-[8px] font-bold text-white/30 uppercase">
                                  {['A', 'B', 'C', 'D'][oIdx]}.
                                </span>
                                <span>{opt}</span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-3.5 bg-black border border-white/5 rounded-none space-y-1.5">
                          <span className="text-[8px] font-mono text-white/40 block tracking-widest uppercase font-bold">
                            TECTONIC EXPLANATION
                          </span>
                          <p className="text-xs text-white/70 leading-relaxed font-mono">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Active MCQ Quiz Question Display */
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              {/* Quiz Header Info */}
              <div className="flex justify-between items-center border-b border-white/10 pb-4 flex-wrap gap-2">
                <div>
                  <span className="text-[8px] font-mono text-neon-green font-bold tracking-widest uppercase">
                    DYNAMIC AI KNOWLEDGE GATE
                  </span>
                  <h3 className="text-sm font-black text-white uppercase mt-0.5">
                    {selectedDomain?.title}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-mono text-white/40 block uppercase">
                    PROGRESS PROTOCOL
                  </span>
                  <span className="text-xs font-black text-white font-mono uppercase">
                    QUESTION {currentQuestionIndex + 1} OF {quizQuestions.length}
                  </span>
                </div>
              </div>

              {/* Progress visual bar */}
              <div className="w-full h-1 bg-white/5 rounded-none overflow-hidden">
                <div
                  className="h-full bg-neon-green transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
                />
              </div>

              {/* Question card */}
              <div className="space-y-6 py-6 flex-1 flex flex-col justify-center">
                <div className="p-5 bg-white/[0.01] border border-white/10 rounded-none relative">
                  <span className="absolute -top-3.5 left-4 bg-black border border-white/10 px-2.5 py-0.5 text-[8px] font-mono text-white/40 tracking-widest uppercase">
                    ACTIVE PARAMETER
                  </span>
                  <p className="text-sm text-white font-mono leading-relaxed select-text mt-1 whitespace-pre-line">
                    {quizQuestions[currentQuestionIndex]?.question}
                  </p>
                </div>

                {/* Multiple choice options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                  {quizQuestions[currentQuestionIndex]?.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[currentQuestionIndex] === optIdx;
                    
                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectAnswer(optIdx)}
                        className={`text-left p-4 rounded-none border text-xs font-mono transition duration-200 relative flex items-center gap-3.5 ${
                          isSelected
                            ? 'bg-neon-green/10 border-neon-green text-white font-black'
                            : 'bg-black border-white/15 hover:border-white/30 text-white/60 hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 flex items-center justify-center border text-[10px] font-mono shrink-0 rounded-none ${
                            isSelected
                              ? 'bg-neon-green text-black border-neon-green font-bold'
                              : 'border-white/20 text-white/40 bg-white/5'
                          }`}
                        >
                          {['A', 'B', 'C', 'D'][optIdx]}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quiz Footer control buttons */}
              <div className="border-t border-white/10 pt-4 flex justify-between items-center gap-4">
                <button
                  onClick={() => {
                    if (window.confirm('Abandon active testing gate? Score statistics will be wiped.')) {
                      setAssessmentMode('selection');
                    }
                  }}
                  className="text-[10px] font-mono text-rose-400 hover:text-rose-300 uppercase tracking-widest transition"
                >
                  ◀ ABANDON GATEWAY
                </button>

                <button
                  onClick={handleNextQuizQuestion}
                  disabled={selectedAnswers[currentQuestionIndex] === undefined}
                  className={`py-3 px-6 rounded-none font-bold text-xs uppercase tracking-widest font-mono transition flex items-center gap-2 ${
                    selectedAnswers[currentQuestionIndex] !== undefined
                      ? 'bg-neon-green text-black hover:bg-emerald-400 cursor-pointer shadow-[0_4px_12px_rgba(0,255,148,0.15)]'
                      : 'bg-white/5 text-white/20 border border-white/15 cursor-not-allowed'
                  }`}
                >
                  {currentQuestionIndex === quizQuestions.length - 1 ? 'FINALIZE EVALUATION' : 'CONTINUE PARAMETER'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- OPEN-ENDED CODING SANDBOX WORKSPACE --- */}
      {assessmentMode === 'coding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Coding challenge Workspace (left panel) */}
          <div className="lg:col-span-7 bg-black border border-white/10 p-5 md:p-6 rounded-none flex flex-col justify-between space-y-4">
            
            <div className="space-y-2">
              <div className="flex justify-between items-start gap-3 flex-wrap">
                <div>
                  <span className="text-[8px] font-mono text-neon-green font-bold tracking-widest uppercase">
                    ACTIVE COMPLIANCE COMPILING ORACLE
                  </span>
                  <h3 className="text-base font-black text-white uppercase">
                    {selectedDomain?.title} Coding Challenge
                  </h3>
                </div>
                <button
                  onClick={() => setAssessmentMode('selection')}
                  className="text-[9px] font-mono text-white/40 hover:text-white uppercase tracking-widest transition"
                >
                  ◀ BACK TO GATEWAY
                </button>
              </div>
              <p className="text-xs text-white/60 leading-relaxed font-mono">
                Inspect the prompt instructions inside the editor. Refine the boilerplate block, fix edge cases, ensure performance scaling, and eliminate security leaks.
              </p>
            </div>

            {/* Code Textarea Editor Container */}
            <div className="flex-1 relative font-mono text-xs border border-white/20 focus-within:border-neon-green transition bg-black rounded-none">
              <div className="bg-[#050505] text-[9px] text-white/35 font-bold px-4 py-2 border-b border-white/10 flex justify-between items-center">
                <span>ACTIVE_WORKSPACE.ts</span>
                <span>TYPESCRIPT MODEL v2026.07</span>
              </div>
              
              <div className="flex">
                {/* Simulated line numbers gutter */}
                <div className="bg-[#050505] text-white/15 px-3 py-4 text-right select-none border-r border-white/10 flex flex-col font-mono text-[10px] space-y-[4px]">
                  {Array.from({ length: Math.max(25, codeDraft.split('\n').length) }).map((_, i) => (
                    <span key={i}>{i + 1}</span>
                  ))}
                </div>
                
                <textarea
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  className="flex-1 bg-transparent px-4 py-4 text-white/90 font-mono text-xs outline-none resize-y min-h-[420px] leading-[18px] selection:bg-neon-green/30"
                  spellCheck={false}
                />
              </div>
            </div>

            <div className="flex justify-between items-center gap-4 flex-wrap border-t border-white/5 pt-4">
              <span className="text-[9px] font-mono text-white/40 uppercase">
                PAYLOAD BYTES: {new Blob([codeDraft]).size} OCTETS
              </span>

              <button
                onClick={handleSubmitCode}
                disabled={submittingCode}
                className={`py-3 px-6 rounded-none text-xs font-bold uppercase tracking-widest font-mono transition flex items-center gap-2 ${
                  submittingCode
                    ? 'bg-white/5 text-white/30 border border-white/15 cursor-not-allowed'
                    : 'bg-neon-green hover:bg-emerald-400 text-black shadow-[0_4px_14px_rgba(0,255,148,0.2)]'
                }`}
              >
                {submittingCode ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white/30" />
                    COMPILING REVIEW...
                  </>
                ) : (
                  <>
                    <Terminal className="w-4 h-4" />
                    SUBMIT FOR AI REVIEW
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Auditor Feedback Console (right panel) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-[#050505] border border-white/10 p-5 md:p-6 rounded-none flex-1 flex flex-col justify-between min-h-[400px]">
              
              {!codeResult && !submittingCode ? (
                /* Initial Idle Terminal State */
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-4 font-mono">
                  <Terminal className="w-10 h-10 text-white/20" />
                  <div className="space-y-1.5 max-w-xs">
                    <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest block">
                      AUDITOR CONSOLE IDLE
                    </span>
                    <p className="text-[11px] text-white/40 leading-relaxed">
                      Auditor awaits payload transmission. Write your code implementation on the left and click submit. Our AI Oracle will review correctness, latency scales, and security.
                    </p>
                  </div>
                </div>
              ) : submittingCode ? (
                /* Static Analysis Loader Logs */
                <div className="flex-1 flex flex-col justify-center space-y-4 font-mono text-[10px] text-white/40 py-8 select-none">
                  <div className="flex items-center gap-2 mb-2 text-neon-green animate-pulse">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="font-bold uppercase tracking-widest">INITIALIZING ORACLE SWEEPS...</span>
                  </div>
                  
                  <div className="space-y-1 bg-black p-4 border border-white/5 rounded-none overflow-x-hidden leading-relaxed">
                    <p className="text-white/20">[INFO] Mapping system memory constraints...</p>
                    <p className="text-neon-green/70">✓ Core lexical syntax analyzer active</p>
                    <p className="text-white/40">[EXEC] Testing memory leakage vectors (CVE checking)...</p>
                    <p className="text-white/40">[EXEC] Measuring algorithmic computational complexity...</p>
                    <p className="text-purple-400/80">[WARN] Evaluating edge exceptions and safety barriers...</p>
                    <p className="text-white/20">[INFO] Synthesizing final pedagogical grading metrics...</p>
                  </div>
                </div>
              ) : (
                /* Full AI Evaluation Scorecard Output */
                <div className="space-y-6 flex-1">
                  {/* Score & Verdict banner */}
                  <div className="border-b border-white/10 pb-4 text-center md:text-left">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                      <div>
                        <span className="text-[8px] font-mono text-white/40 uppercase block tracking-widest">
                          ORACLE AUDIT VERDICT
                        </span>
                        <h4 className="text-lg font-black text-white uppercase tracking-tight mt-0.5 flex items-center gap-2">
                          {codeResult.verdict === 'PASSED' ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-neon-green" />
                              VERDICT: PASS
                            </>
                          ) : (
                            <>
                              <XCircle className="w-5 h-5 text-rose-500" />
                              VERDICT: FAIL
                            </>
                          )}
                        </h4>
                      </div>

                      <div className="text-center shrink-0">
                        <span className="text-[8px] font-mono text-white/40 uppercase block tracking-widest">
                          FINAL AUDIT SCORE
                        </span>
                        <span className={`text-2xl font-black font-mono block mt-0.5 ${
                          codeResult.score >= 80 ? 'text-neon-green' : 'text-rose-400'
                        }`}>
                          {codeResult.score} <span className="text-xs text-white/30 font-normal">/ 100</span>
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-white/60 mt-3 leading-relaxed border-t border-white/5 pt-3 font-mono">
                      {codeResult.executiveSummary}
                    </p>
                  </div>

                  {/* Quality Vector Ratings Dashboard */}
                  <div className="space-y-3">
                    <h5 className="text-[9px] font-mono font-bold tracking-widest text-white/40 uppercase">
                      QUALITY VECTOR ANALYSIS
                    </h5>

                    <div className="space-y-2 font-mono text-[10px]">
                      {/* Correctness */}
                      <div>
                        <div className="flex justify-between text-white/50 mb-1">
                          <span>Architectural Correctness</span>
                          <span className="text-white">{codeResult.correctnessRating}%</span>
                        </div>
                        <div className="w-full h-1 bg-white/5 rounded-none overflow-hidden">
                          <div className="h-full bg-cyan-400" style={{ width: `${codeResult.correctnessRating}%` }} />
                        </div>
                      </div>

                      {/* Performance */}
                      <div>
                        <div className="flex justify-between text-white/50 mb-1">
                          <span>Performance & Scale</span>
                          <span className="text-white">{codeResult.performanceRating}%</span>
                        </div>
                        <div className="w-full h-1 bg-white/5 rounded-none overflow-hidden">
                          <div className="h-full bg-purple-400" style={{ width: `${codeResult.performanceRating}%` }} />
                        </div>
                      </div>

                      {/* Security */}
                      <div>
                        <div className="flex justify-between text-white/50 mb-1">
                          <span>Security Compliance</span>
                          <span className="text-white">{codeResult.securityRating}%</span>
                        </div>
                        <div className="w-full h-1 bg-white/5 rounded-none overflow-hidden">
                          <div className="h-full bg-rose-400" style={{ width: `${codeResult.securityRating}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Key Findings list */}
                  <div className="space-y-2.5">
                    <h5 className="text-[9px] font-mono font-bold tracking-widest text-white/40 uppercase">
                      ORACLE FINDINGS LEDGER
                    </h5>
                    <ul className="space-y-1.5 text-[11px] font-mono text-white/70 leading-relaxed">
                      {codeResult.keyFindings.map((finding, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-neon-green shrink-0">►</span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Code recommendations toggle */}
                  <div className="space-y-2 border-t border-white/5 pt-4">
                    <h5 className="text-[9px] font-mono font-bold tracking-widest text-white/40 uppercase">
                      TECTONIC CODE ADVICE & REMEDIES
                    </h5>
                    <div className="bg-black p-3.5 border border-white/10 rounded-none overflow-x-auto font-mono text-[10px] text-white/80 max-h-[160px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {codeResult.suggestedFixes}
                    </div>
                  </div>

                  {/* Return Button */}
                  <div className="pt-2">
                    <button
                      onClick={() => setAssessmentMode('selection')}
                      className="w-full py-3 bg-[#0a0a0a] border border-white/15 hover:border-neon-green text-neon-green hover:text-white text-[10px] font-mono font-bold uppercase tracking-widest transition"
                    >
                      Return to Gateways
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
