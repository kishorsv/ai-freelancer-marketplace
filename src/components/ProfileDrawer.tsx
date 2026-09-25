import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Briefcase,
  DollarSign,
  MapPin,
  ExternalLink,
  Github,
  Plus,
  Trash2,
  LogOut,
  Save,
  Camera,
  Award,
  Sparkles,
  Lock,
  Bell
} from 'lucide-react';
import PremiumButton from './PremiumButton';
import {
  User as UserType,
  Profile,
  Project,
  Skill,
  ProfileCompletion,
  apiUpdateProfile,
  apiGetProfile,
  apiCreateProject,
  apiDeleteProject,
  apiSaveSkills,
  apiLogout
} from '../lib/authApi';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType | null;
  onUserUpdated: (updatedUser: UserType, updatedProfile: Profile) => void;
  onLogout: () => void;
}

export default function ProfileDrawer({
  isOpen,
  onClose,
  user,
  onUserUpdated,
  onLogout
}: ProfileDrawerProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'portfolio' | 'skills' | 'security'>('profile');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [completion, setCompletion] = useState<ProfileCompletion>({ percentage: 0, missing: [] });
  const [kycStatus, setKycStatus] = useState<string>('not_started');

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit form state
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [hourlyRate, setHourlyRate] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState<'available' | 'busy' | 'offline' | 'on-session'>('available');

  // New Project Form
  const [showAddProject, setShowAddProject] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectSkills, setProjectSkills] = useState('');
  const [projectDemoUrl, setProjectDemoUrl] = useState('');
  const [projectGithubUrl, setProjectGithubUrl] = useState('');

  // New Skill Input
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProficiency, setNewSkillProficiency] = useState<'beginner' | 'intermediate' | 'expert'>('intermediate');

  // Load profile data when opened
  useEffect(() => {
    if (isOpen && user) {
      loadProfileData();
    }
  }, [isOpen, user?.id]);

  const loadProfileData = async () => {
    setIsLoading(true);
    try {
      const data = await apiGetProfile();
      setProfile(data.profile);
      setProjects(data.projects || []);
      setSkills(data.skills || []);
      setCompletion(data.completion);
      setKycStatus(data.user.kyc_status);

      // Populate form
      setFullName(data.user.full_name || '');
      setAvatarUrl(data.user.avatar_url || '');
      setHeadline(data.profile?.headline || '');
      setBio(data.profile?.bio || '');
      setLocation(data.profile?.location || '');
      setHourlyRate(data.profile?.hourly_rate || '');
      setCategory(data.profile?.professional_category || '');
      setAvailability(data.profile?.availability_status || 'available');
    } catch (err: any) {
      console.error('Failed to load profile details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await apiUpdateProfile({
        full_name: fullName,
        avatar_url: avatarUrl,
        headline,
        bio,
        location,
        hourly_rate: hourlyRate ? Number(hourlyRate) : undefined,
        professional_category: category,
        availability_status: availability
      });

      setProfile(res.profile);
      setCompletion(res.completion);
      onUserUpdated(res.user, res.profile);
      setStatusMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim() || !projectDesc.trim()) return;

    try {
      const skillsArray = projectSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await apiCreateProject({
        title: projectTitle,
        description: projectDesc,
        skills: skillsArray,
        technologies: skillsArray,
        demo_url: projectDemoUrl,
        github_url: projectGithubUrl,
        category
      });

      setProjects((prev) => [res.project, ...prev]);
      setCompletion(res.completion);
      setShowAddProject(false);
      setProjectTitle('');
      setProjectDesc('');
      setProjectSkills('');
      setProjectDemoUrl('');
      setProjectGithubUrl('');
      setStatusMessage({ type: 'success', text: 'Project added to portfolio!' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to add project' });
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      const res = await apiDeleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setCompletion(res.completion);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete project' });
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    const updatedSkills = [
      ...skills,
      { skill_name: newSkillName.trim(), proficiency: newSkillProficiency }
    ];

    try {
      const res = await apiSaveSkills(updatedSkills);
      setSkills(res.skills);
      setCompletion(res.completion);
      setNewSkillName('');
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save skill' });
    }
  };

  const handleRemoveSkill = async (skillName: string) => {
    const updatedSkills = skills.filter((s) => s.skill_name !== skillName);
    try {
      const res = await apiSaveSkills(updatedSkills);
      setSkills(res.skills);
      setCompletion(res.completion);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to remove skill' });
    }
  };

  const handleLogoutClick = async () => {
    await apiLogout();
    onLogout();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-md flex justify-end">
        {/* Backdrop dismiss */}
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 240 }}
          className="relative w-full max-w-xl h-full bg-[#0a0c10] border-l border-white/10 shadow-2xl flex flex-col z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/40">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-neon-green/40 bg-purple-950/40 flex items-center justify-center">
                  {avatarUrl || user?.avatar_url ? (
                    <img
                      src={avatarUrl || user?.avatar_url}
                      alt={user?.full_name || 'User'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-neon-green" />
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0a0c10]" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-white text-base tracking-tight">
                    {user?.full_name || fullName || 'Specialist Profile'}
                  </h3>
                  {user?.is_verified && (
                    <span title="Verified Account">
                      <CheckCircle2 className="w-4 h-4 text-neon-green fill-neon-green/20" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-mono text-white/50">
                  @{user?.username || 'user'} • <span className="text-neon-green uppercase font-semibold">{user?.role || 'specialist'}</span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dynamic Profile Completion Gauge Banner */}
          <div className="px-6 py-4 bg-gradient-to-r from-purple-950/30 to-black border-b border-white/10">
            <div className="flex justify-between items-center mb-1.5 text-xs font-mono">
              <span className="text-white/70 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                <Sparkles className="w-3.5 h-3.5 text-neon-green" /> Profile Completion
              </span>
              <span className={`font-bold font-display ${completion.percentage === 100 ? 'text-neon-green' : completion.percentage >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                {completion.percentage}%
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completion.percentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className={`h-full rounded-full ${completion.percentage === 100 ? 'bg-gradient-to-r from-emerald-500 to-neon-green' : completion.percentage >= 60 ? 'bg-gradient-to-r from-amber-500 to-emerald-400' : 'bg-gradient-to-r from-rose-500 to-amber-500'}`}
              />
            </div>

            {/* Missing items pill suggestions */}
            {completion.missing && completion.missing.length > 0 && (
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] font-mono text-white/40 uppercase">Needs:</span>
                {completion.missing.slice(0, 3).map((item, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-amber-300 border border-amber-500/20"
                  >
                    + {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 px-6 bg-white/[0.01]">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 font-bold transition-colors ${
                activeTab === 'profile'
                  ? 'border-neon-green text-neon-green'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              Details
            </button>
            <button
              onClick={() => setActiveTab('portfolio')}
              className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 font-bold transition-colors ${
                activeTab === 'portfolio'
                  ? 'border-neon-green text-neon-green'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              Portfolio ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 font-bold transition-colors ${
                activeTab === 'skills'
                  ? 'border-neon-green text-neon-green'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              Skills ({skills.length})
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 font-bold transition-colors ${
                activeTab === 'security'
                  ? 'border-neon-green text-neon-green'
                  : 'border-transparent text-white/50 hover:text-white'
              }`}
            >
              Security
            </button>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`mx-6 mt-4 p-3 rounded-[12px] text-xs font-mono border ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* TAB 1: PROFILE DETAILS */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Elena Rostova"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                      Hourly Rate ($/hr)
                    </label>
                    <input
                      type="number"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 125"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                    Avatar Image URL
                  </label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                    Professional Headline
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Autonomous GIS & Orbital Telemetry Architect"
                    className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                      Primary Category
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Earth Observation & Satellite ML"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                      Geographic Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. London, UK (UTC+0)"
                      className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1.5">
                    Bio & Technical Focus (min 30 characters for completion)
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Provide a comprehensive summary of your engineering specializations, verifiable model architectures, and orbital data experience..."
                    className="w-full bg-white/[0.04] border border-white/10 rounded-[12px] px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:border-neon-green focus:outline-none"
                  />
                </div>

                <PremiumButton
                  type="submit"
                  variant="cta"
                  loading={isSaving}
                  leftIcon={<Save className="w-4 h-4" />}
                  className="w-full !py-3 !rounded-[14px] text-xs font-bold uppercase tracking-wider"
                >
                  Save Profile Changes
                </PremiumButton>
              </form>
            )}

            {/* TAB 2: PORTFOLIO */}
            {activeTab === 'portfolio' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-white/70">
                    Showcase Projects ({projects.length})
                  </h4>
                  <button
                    onClick={() => setShowAddProject(!showAddProject)}
                    className="px-3 py-1.5 rounded-[10px] bg-neon-green/10 border border-neon-green/30 text-neon-green hover:bg-neon-green hover:text-black transition-colors text-[10px] font-mono uppercase font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showAddProject ? 'Cancel' : 'Add Project'}
                  </button>
                </div>

                {showAddProject && (
                  <form onSubmit={handleAddProject} className="p-4 rounded-[16px] bg-white/[0.03] border border-white/10 space-y-3">
                    <div>
                      <label className="block text-[9px] font-mono text-white/50 uppercase tracking-widest mb-1">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="e.g. Real-Time Wildfire Predictor with MODIS"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-[10px] px-3 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono text-white/50 uppercase tracking-widest mb-1">
                        Description *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={projectDesc}
                        onChange={(e) => setProjectDesc(e.target.value)}
                        placeholder="Detailed engineering scope, satellite feed pipelines, and inference accuracy..."
                        className="w-full bg-white/[0.04] border border-white/10 rounded-[10px] px-3 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-mono text-white/50 uppercase tracking-widest mb-1">
                        Technologies / Skills (comma separated)
                      </label>
                      <input
                        type="text"
                        value={projectSkills}
                        onChange={(e) => setProjectSkills(e.target.value)}
                        placeholder="Python, PyTorch, NASA GIBS, Docker"
                        className="w-full bg-white/[0.04] border border-white/10 rounded-[10px] px-3 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] font-mono text-white/50 uppercase tracking-widest mb-1">
                          Live Demo URL
                        </label>
                        <input
                          type="url"
                          value={projectDemoUrl}
                          onChange={(e) => setProjectDemoUrl(e.target.value)}
                          placeholder="https://app.domain.com"
                          className="w-full bg-white/[0.04] border border-white/10 rounded-[10px] px-3 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono text-white/50 uppercase tracking-widest mb-1">
                          GitHub Repo URL
                        </label>
                        <input
                          type="url"
                          value={projectGithubUrl}
                          onChange={(e) => setProjectGithubUrl(e.target.value)}
                          placeholder="https://github.com/..."
                          className="w-full bg-white/[0.04] border border-white/10 rounded-[10px] px-3 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                        />
                      </div>
                    </div>

                    <PremiumButton
                      type="submit"
                      variant="primary"
                      className="w-full !py-2.5 !rounded-[12px] text-xs font-bold uppercase tracking-wider"
                    >
                      Publish Project
                    </PremiumButton>
                  </form>
                )}

                {projects.length === 0 ? (
                  <div className="p-8 text-center rounded-[16px] bg-white/[0.02] border border-white/5 space-y-2">
                    <Briefcase className="w-8 h-8 text-white/30 mx-auto" />
                    <p className="text-xs text-white/50 font-secondary">No portfolio projects published yet.</p>
                    <p className="text-[10px] font-mono text-neon-green">Add at least 1 project to increase profile completion by +10%.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div
                        key={proj.id}
                        className="p-4 rounded-[16px] bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all space-y-2.5 relative group"
                      >
                        <div className="flex justify-between items-start pr-8">
                          <h5 className="font-display font-bold text-white text-sm">
                            {proj.title}
                          </h5>
                          <button
                            onClick={() => handleDeleteProject(proj.id)}
                            className="text-white/40 hover:text-rose-400 transition-colors p-1"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-white/60 font-secondary leading-relaxed">
                          {proj.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {proj.skills?.map((s, idx) => (
                            <span
                              key={idx}
                              className="text-[9px] font-mono px-2 py-0.5 rounded-[8px] bg-white/5 border border-white/10 text-white/70 uppercase"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 pt-1 text-[10px] font-mono">
                          {proj.demo_url && (
                            <a
                              href={proj.demo_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-neon-green hover:underline flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> Live Demo
                            </a>
                          )}
                          {proj.github_url && (
                            <a
                              href={proj.github_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-purple-300 hover:underline flex items-center gap-1"
                            >
                              <Github className="w-3 h-3" /> Codebase
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                <form onSubmit={handleAddSkill} className="p-4 rounded-[16px] bg-white/[0.03] border border-white/10 flex gap-2 items-center">
                  <input
                    type="text"
                    required
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="e.g. Multispectral Analysis"
                    className="flex-1 bg-white/[0.04] border border-white/10 rounded-[10px] px-3 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                  />
                  <select
                    value={newSkillProficiency}
                    onChange={(e) => setNewSkillProficiency(e.target.value as any)}
                    className="bg-[#12141a] border border-white/10 rounded-[10px] px-2.5 py-2 text-xs text-white focus:border-neon-green focus:outline-none"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="expert">Expert</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-[10px] bg-neon-green text-black font-bold text-xs hover:bg-emerald-400 transition-colors"
                  >
                    Add
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 pt-2">
                  {skills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-[12px] bg-white/[0.04] border border-white/10 hover:border-white/20 transition-all"
                    >
                      <span className="text-xs font-mono text-white">{skill.skill_name}</span>
                      <span className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded-[6px] uppercase font-bold ${
                        skill.proficiency === 'expert'
                          ? 'bg-purple-950/80 text-purple-300 border border-purple-500/30'
                          : skill.proficiency === 'intermediate'
                          ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/30'
                          : 'bg-white/10 text-white/60'
                      }`}>
                        {skill.proficiency}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill.skill_name)}
                        className="text-white/30 hover:text-rose-400 ml-1 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {skills.length === 0 && (
                    <p className="text-xs text-white/40 font-mono">No skills added yet. Add at least 3 skills for +15% completion score.</p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: SECURITY & LOGOUT */}
            {activeTab === 'security' && (
              <div className="space-y-4">
                <div className="p-4 rounded-[16px] bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase text-neon-green font-bold">
                    <ShieldCheck className="w-4 h-4" /> Identity & Verification
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/60">KYC Status:</span>
                    <span className="font-mono uppercase font-bold text-neon-green">
                      {kycStatus}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/60">Authentication Provider:</span>
                    <span className="font-mono uppercase font-bold text-white">
                      {user?.auth_provider || 'Local Encrypted'}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <PremiumButton
                    variant="outline"
                    onClick={handleLogoutClick}
                    leftIcon={<LogOut className="w-4 h-4" />}
                    className="w-full !py-3 !rounded-[14px] text-xs font-bold uppercase tracking-wider !border-rose-500/30 hover:!border-rose-500 !text-rose-300"
                  >
                    Sign Out & Revoke Session
                  </PremiumButton>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
