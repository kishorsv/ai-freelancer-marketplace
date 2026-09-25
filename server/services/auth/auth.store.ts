import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { query, getDatabasePool } from '../../db';

export interface UserRecord {
  id: string;
  email: string;
  username: string;
  password_hash: string | null;
  full_name: string;
  phone?: string;
  role: 'freelancer' | 'client' | 'company' | 'admin' | null;
  auth_provider: 'local' | 'google' | 'otp';
  google_id?: string;
  avatar_url?: string;
  is_verified: boolean;
  kyc_status: 'not_started' | 'pending' | 'verified' | 'rejected' | 'requires_action';
  created_at: string;
  updated_at: string;
}

export interface ProfileRecord {
  user_id: string;
  headline?: string;
  bio?: string;
  location?: string;
  professional_category?: string;
  hourly_rate?: number;
  availability_status?: 'available' | 'busy' | 'offline' | 'on-session';
  portfolio_url?: string;
  github_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  user_id: string;
  title: string;
  description: string;
  skills: string[];
  technologies: string[];
  project_image?: string;
  demo_url?: string;
  github_url?: string;
  portfolio_url?: string;
  category?: string;
  created_at: string;
  updated_at: string;
}

export interface SkillRecord {
  id: string;
  user_id: string;
  skill_name: string;
  proficiency: 'beginner' | 'intermediate' | 'expert';
  verified: boolean;
  created_at: string;
}

export interface KycRecord {
  id: string;
  user_id: string;
  document_type: string;
  document_number?: string;
  status: 'pending' | 'verified' | 'rejected' | 'requires_action';
  submitted_at: string;
  verified_at?: string;
  rejection_reason?: string;
}

export interface SessionRecord {
  token: string;
  user_id: string;
  user_agent?: string;
  ip_address?: string;
  expires_at: string;
  created_at: string;
}

export interface SettingsRecord {
  user_id: string;
  email_notifications: boolean;
  two_factor_enabled: boolean;
  theme: string;
  language: string;
  updated_at: string;
}

export interface PasswordResetRecord {
  token: string;
  user_id: string;
  expires_at: string;
  used: boolean;
  created_at: string;
}

export interface OtpRecord {
  identifier: string;
  code: string;
  expires_at: string;
  verified: boolean;
}

// In-Memory / File Persistent Store for Resilience
interface StoreData {
  users: Record<string, UserRecord>;
  profiles: Record<string, ProfileRecord>;
  sessions: Record<string, SessionRecord>;
  projects: Record<string, ProjectRecord>;
  skills: Record<string, SkillRecord>;
  kyc: Record<string, KycRecord>;
  settings: Record<string, SettingsRecord>;
  passwordResets: Record<string, PasswordResetRecord>;
  otpCodes: Record<string, OtpRecord>;
}

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const STORE_FILE = path.join(DATA_DIR, 'auth_store.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore(): StoreData {
  ensureDataDir();
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error loading persistent auth store:', err);
  }
  return {
    users: {},
    profiles: {},
    sessions: {},
    projects: {},
    skills: {},
    kyc: {},
    settings: {},
    passwordResets: {},
    otpCodes: {}
  };
}

let memoryStore: StoreData = loadStore();

function persistStore() {
  ensureDataDir();
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write auth store to disk:', err);
  }
}

// ====================================================================
// CRYPTOGRAPHY HELPERS
// ====================================================================

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const keyBuffer = Buffer.from(key, 'hex');
    const derived = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(keyBuffer, derived);
  } catch {
    return false;
  }
}

export function generateSecureToken(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function generateOtpCode(length: number = 6): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ====================================================================
// DYNAMIC PROFILE COMPLETION CALCULATOR
// ====================================================================

export function calculateProfileCompletion(user: UserRecord, profile?: ProfileRecord, userProjects: ProjectRecord[] = [], userSkills: SkillRecord[] = []): { percentage: number; missing: string[] } {
  let score = 0;
  const missing: string[] = [];

  // 1. Full Name (10%)
  if (user.full_name && user.full_name.trim().length > 2) {
    score += 10;
  } else {
    missing.push('Full name');
  }

  // 2. Email Verified (10%)
  if (user.is_verified) {
    score += 10;
  } else {
    missing.push('Email verification');
  }

  // 3. Username Set (10%)
  if (user.username && user.username.length >= 3) {
    score += 10;
  } else {
    missing.push('Username');
  }

  // 4. Professional Headline (10%)
  if (profile?.headline && profile.headline.trim().length >= 5) {
    score += 10;
  } else {
    missing.push('Professional headline');
  }

  // 5. Professional Bio (15%)
  if (profile?.bio && profile.bio.trim().length >= 30) {
    score += 15;
  } else {
    missing.push('Professional bio (min 30 characters)');
  }

  // 6. Skills - at least 3 skills (15%)
  if (userSkills.length >= 3) {
    score += 15;
  } else {
    missing.push(`Skills (${Math.max(0, 3 - userSkills.length)} more required)`);
  }

  // 7. Rate or Category (10%)
  if ((profile?.hourly_rate && profile.hourly_rate > 0) || profile?.professional_category) {
    score += 10;
  } else {
    missing.push('Hourly rate & Category');
  }

  // 8. Portfolio Project (10%)
  if (userProjects.length >= 1) {
    score += 10;
  } else {
    missing.push('Portfolio project');
  }

  // 9. Profile Photo (10%)
  if (user.avatar_url && user.avatar_url.trim().length > 5) {
    score += 10;
  } else {
    missing.push('Profile photo');
  }

  return { percentage: Math.min(100, score), missing };
}

// ====================================================================
// AUTHENTICATION & PROFILE METHODS
// ====================================================================

export class AuthStore {
  // Check if PostgreSQL is connected
  static hasPg(): boolean {
    const p = getDatabasePool();
    return Boolean(p);
  }

  // Initialize DB tables if PG connected
  static async initDb(): Promise<void> {
    const p = getDatabasePool();
    if (!p) return;
    try {
      const schemaPath = path.join(__dirname, '..', '..', 'db', 'auth_profile_schema.sql');
      if (fs.existsSync(schemaPath)) {
        const sql = fs.readFileSync(schemaPath, 'utf8');
        await p.query(sql);
        console.log('Authentication & profile tables initialized in PostgreSQL.');
      }
    } catch (err: any) {
      console.warn('PostgreSQL auth table initialization warning:', err.message);
    }
  }

  // 1. Create User (Register)
  static async createUser(data: {
    fullName: string;
    username: string;
    email: string;
    password?: string;
    phone?: string;
    role?: 'freelancer' | 'client' | 'company' | 'admin';
    authProvider?: 'local' | 'google' | 'otp';
    googleId?: string;
    avatarUrl?: string;
    isVerified?: boolean;
  }): Promise<{ user: UserRecord; profile: ProfileRecord }> {
    const normalizedEmail = data.email.toLowerCase().trim();
    const normalizedUsername = data.username.toLowerCase().trim();

    // Check duplicate email
    const existingEmail = await this.findUserByEmail(normalizedEmail);
    if (existingEmail) {
      throw new Error('An account with this email address already exists. Please log in.');
    }

    // Check duplicate username
    const existingUsername = await this.findUserByUsername(normalizedUsername);
    if (existingUsername) {
      throw new Error('This username is already taken. Please choose another username.');
    }

    const userId = `usr_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const passwordHash = data.password ? hashPassword(data.password) : null;
    const now = new Date().toISOString();

    const user: UserRecord = {
      id: userId,
      email: normalizedEmail,
      username: normalizedUsername,
      password_hash: passwordHash,
      full_name: data.fullName.trim(),
      phone: data.phone?.trim() || undefined,
      role: data.role || 'freelancer',
      auth_provider: data.authProvider || 'local',
      google_id: data.googleId || undefined,
      avatar_url: data.avatarUrl || undefined,
      is_verified: data.isVerified ?? false,
      kyc_status: 'not_started',
      created_at: now,
      updated_at: now
    };

    const profile: ProfileRecord = {
      user_id: userId,
      headline: '',
      bio: '',
      location: '',
      professional_category: 'AI & Machine Learning',
      hourly_rate: 85,
      availability_status: 'available',
      created_at: now,
      updated_at: now
    };

    const settings: SettingsRecord = {
      user_id: userId,
      email_notifications: true,
      two_factor_enabled: false,
      theme: 'dark',
      language: 'en',
      updated_at: now
    };

    // Save to memoryStore & disk
    memoryStore.users[userId] = user;
    memoryStore.profiles[userId] = profile;
    memoryStore.settings[userId] = settings;
    persistStore();

    // If PostgreSQL pool available, also insert into PG
    if (this.hasPg()) {
      try {
        await query(
          `INSERT INTO users (id, email, username, password_hash, full_name, phone, role, auth_provider, google_id, avatar_url, is_verified, kyc_status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [user.id, user.email, user.username, user.password_hash, user.full_name, user.phone, user.role, user.auth_provider, user.google_id, user.avatar_url, user.is_verified, user.kyc_status, user.created_at, user.updated_at]
        );
        await query(
          `INSERT INTO profiles (user_id, headline, bio, location, professional_category, hourly_rate, availability_status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [profile.user_id, profile.headline, profile.bio, profile.location, profile.professional_category, profile.hourly_rate, profile.availability_status, profile.created_at, profile.updated_at]
        );
      } catch (err: any) {
        console.warn('PostgreSQL insert user sync warning:', err.message);
      }
    }

    this.recordAuthEvent(userId, 'register');
    return { user, profile };
  }

  // 2. Find User by Email
  static async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.toLowerCase().trim();
    if (this.hasPg()) {
      try {
        const rows = await query<UserRecord>(`SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1`, [normalized]);
        if (rows.length > 0) return rows[0];
      } catch (err) {
        // Fallback to memory
      }
    }
    const found = Object.values(memoryStore.users).find((u) => u.email.toLowerCase() === normalized);
    return found || null;
  }

  // 3. Find User by Username
  static async findUserByUsername(username: string): Promise<UserRecord | null> {
    const normalized = username.toLowerCase().trim();
    if (this.hasPg()) {
      try {
        const rows = await query<UserRecord>(`SELECT * FROM users WHERE LOWER(username) = $1 LIMIT 1`, [normalized]);
        if (rows.length > 0) return rows[0];
      } catch (err) {
        // Fallback
      }
    }
    const found = Object.values(memoryStore.users).find((u) => u.username.toLowerCase() === normalized);
    return found || null;
  }

  // 4. Find User by ID
  static async findUserById(id: string): Promise<UserRecord | null> {
    if (this.hasPg()) {
      try {
        const rows = await query<UserRecord>(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [id]);
        if (rows.length > 0) return rows[0];
      } catch (err) {}
    }
    return memoryStore.users[id] || null;
  }

  // 5. Authenticate Email & Password
  static async authenticate(emailOrUsername: string, password: string): Promise<{ user: UserRecord; profile: ProfileRecord; session: SessionRecord }> {
    const queryStr = emailOrUsername.toLowerCase().trim();
    let user = await this.findUserByEmail(queryStr);
    if (!user) {
      user = await this.findUserByUsername(queryStr);
    }

    if (!user) {
      throw new Error('No account found with this email or username.');
    }

    if (!user.password_hash) {
      if (user.auth_provider === 'google') {
        throw new Error('This account was created using Google Sign-In. Please click "Continue with Google".');
      }
      throw new Error('Password authentication is not configured for this account.');
    }

    const isValid = verifyPassword(password, user.password_hash);
    if (!isValid) {
      throw new Error('Incorrect password. Please verify your credentials and try again.');
    }

    const profile = await this.getProfile(user.id);
    const session = await this.createSession(user.id);
    this.recordAuthEvent(user.id, 'login');

    return { user, profile, session };
  }

  // 6. Authenticate or Register Google User (Unified Account Linking)
  static async authenticateGoogle(data: {
    googleId: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    role?: 'freelancer' | 'client' | 'company' | 'admin' | null;
  }): Promise<{ user: UserRecord; profile: ProfileRecord; session: SessionRecord; isNewUser: boolean }> {
    const normalizedEmail = data.email.toLowerCase().trim();

    // Check if user exists by google_id
    let user: UserRecord | null = null;
    if (this.hasPg()) {
      try {
        const rows = await query<UserRecord>(`SELECT * FROM users WHERE google_id = $1 LIMIT 1`, [data.googleId]);
        if (rows.length > 0) user = rows[0];
      } catch {}
    }
    if (!user) {
      user = Object.values(memoryStore.users).find((u) => u.google_id === data.googleId) || null;
    }

    let isNewUser = false;

    // Check if user exists by email (link Google ID to existing account)
    if (!user) {
      user = await this.findUserByEmail(normalizedEmail);
      if (user) {
        user.google_id = data.googleId;
        user.is_verified = true;
        if (!user.avatar_url && data.avatarUrl) {
          user.avatar_url = data.avatarUrl;
        }
        user.updated_at = new Date().toISOString();
        memoryStore.users[user.id] = user;
        persistStore();
        if (this.hasPg()) {
          try {
            await query(`UPDATE users SET google_id = $1, is_verified = TRUE, updated_at = NOW() WHERE id = $2`, [data.googleId, user.id]);
          } catch {}
        }
      }
    }

    // If still no user, create fresh account
    if (!user) {
      isNewUser = true;
      const baseUsername = data.email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() || 'user';
      let username = baseUsername;
      let counter = 1;
      while (await this.findUserByUsername(username)) {
        username = `${baseUsername}${counter++}`;
      }

      const created = await this.createUser({
        fullName: data.fullName || 'Google User',
        username,
        email: normalizedEmail,
        authProvider: 'google',
        role: data.role || 'freelancer',
        googleId: data.googleId,
        avatarUrl: data.avatarUrl,
        isVerified: true
      });
      user = created.user;
    }

    const profile = await this.getProfile(user.id);
    const session = await this.createSession(user.id);
    this.recordAuthEvent(user.id, 'login_google');

    return { user, profile, session, isNewUser };
  }

  // 7. Create Session
  static async createSession(userId: string, ip?: string, userAgent?: string): Promise<SessionRecord> {
    const token = generateSecureToken(32);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString(); // 7 days

    const session: SessionRecord = {
      token,
      user_id: userId,
      ip_address: ip,
      user_agent: userAgent,
      expires_at: expiresAt,
      created_at: now.toISOString()
    };

    memoryStore.sessions[token] = session;
    persistStore();

    if (this.hasPg()) {
      try {
        await query(
          `INSERT INTO user_sessions (token, user_id, ip_address, user_agent, expires_at, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [token, userId, ip, userAgent, expiresAt, session.created_at]
        );
      } catch (err: any) {
        console.warn('PostgreSQL insert session sync warning:', err.message);
      }
    }

    return session;
  }

  // 8. Validate Session
  static async validateSession(token: string): Promise<{ user: UserRecord; profile: ProfileRecord; completion: { percentage: number; missing: string[] } } | null> {
    if (!token) return null;

    let session: SessionRecord | null = null;
    if (this.hasPg()) {
      try {
        const rows = await query<SessionRecord>(
          `SELECT * FROM user_sessions WHERE token = $1 AND expires_at > NOW() LIMIT 1`,
          [token]
        );
        if (rows.length > 0) session = rows[0];
      } catch {}
    }

    if (!session) {
      session = memoryStore.sessions[token] || null;
      if (session) {
        if (new Date(session.expires_at).getTime() < Date.now()) {
          delete memoryStore.sessions[token];
          persistStore();
          return null;
        }
      }
    }

    if (!session) return null;

    const user = await this.findUserById(session.user_id);
    if (!user) return null;

    const profile = await this.getProfile(user.id);
    const projects = await this.getProjects(user.id);
    const skills = await this.getSkills(user.id);
    const completion = calculateProfileCompletion(user, profile, projects, skills);

    return { user, profile, completion };
  }

  // 9. Revoke Session (Logout)
  static async revokeSession(token: string): Promise<boolean> {
    const session = memoryStore.sessions[token];
    if (session) {
      this.recordAuthEvent(session.user_id, 'logout');
      delete memoryStore.sessions[token];
      persistStore();
    }
    if (this.hasPg()) {
      try {
        await query(`DELETE FROM user_sessions WHERE token = $1`, [token]);
      } catch {}
    }
    return true;
  }

  // 10. Get Profile
  static async getProfile(userId: string): Promise<ProfileRecord> {
    if (this.hasPg()) {
      try {
        const rows = await query<ProfileRecord>(`SELECT * FROM profiles WHERE user_id = $1 LIMIT 1`, [userId]);
        if (rows.length > 0) return rows[0];
      } catch {}
    }

    let profile = memoryStore.profiles[userId];
    if (!profile) {
      const now = new Date().toISOString();
      profile = {
        user_id: userId,
        headline: '',
        bio: '',
        location: '',
        professional_category: 'AI & Machine Learning',
        hourly_rate: 85,
        availability_status: 'available',
        created_at: now,
        updated_at: now
      };
      memoryStore.profiles[userId] = profile;
      persistStore();
    }
    return profile;
  }

  // 11. Update Profile
  static async updateProfile(userId: string, updates: Partial<ProfileRecord> & { full_name?: string; phone?: string; avatar_url?: string; role?: 'freelancer' | 'client' | 'company' | 'admin' }): Promise<{ user: UserRecord; profile: ProfileRecord; completion: { percentage: number; missing: string[] } }> {
    const user = await this.findUserById(userId);
    if (!user) throw new Error('User not found');

    const now = new Date().toISOString();

    // Update user table fields
    if (updates.full_name !== undefined) user.full_name = updates.full_name.trim();
    if (updates.phone !== undefined) user.phone = updates.phone.trim();
    if (updates.avatar_url !== undefined) user.avatar_url = updates.avatar_url;
    if (updates.role !== undefined) user.role = updates.role;
    user.updated_at = now;
    memoryStore.users[userId] = user;

    // Update profile table fields
    let profile = await this.getProfile(userId);
    if (updates.headline !== undefined) profile.headline = updates.headline;
    if (updates.bio !== undefined) profile.bio = updates.bio;
    if (updates.location !== undefined) profile.location = updates.location;
    if (updates.professional_category !== undefined) profile.professional_category = updates.professional_category;
    if (updates.hourly_rate !== undefined) profile.hourly_rate = Number(updates.hourly_rate);
    if (updates.availability_status !== undefined) profile.availability_status = updates.availability_status;
    if (updates.portfolio_url !== undefined) profile.portfolio_url = updates.portfolio_url;
    if (updates.github_url !== undefined) profile.github_url = updates.github_url;
    profile.updated_at = now;
    memoryStore.profiles[userId] = profile;

    persistStore();

    if (this.hasPg()) {
      try {
        await query(
          `UPDATE users SET full_name = $1, phone = $2, avatar_url = $3, role = $4, updated_at = NOW() WHERE id = $5`,
          [user.full_name, user.phone, user.avatar_url, user.role, userId]
        );
        await query(
          `UPDATE profiles SET headline = $1, bio = $2, location = $3, professional_category = $4, hourly_rate = $5, availability_status = $6, portfolio_url = $7, github_url = $8, updated_at = NOW() WHERE user_id = $9`,
          [profile.headline, profile.bio, profile.location, profile.professional_category, profile.hourly_rate, profile.availability_status, profile.portfolio_url, profile.github_url, userId]
        );
      } catch (err: any) {
        console.warn('PostgreSQL update profile sync warning:', err.message);
      }
    }

    const projects = await this.getProjects(userId);
    const skills = await this.getSkills(userId);
    const completion = calculateProfileCompletion(user, profile, projects, skills);

    return { user, profile, completion };
  }

  // 12. Portfolio Projects
  static async getProjects(userId: string): Promise<ProjectRecord[]> {
    if (this.hasPg()) {
      try {
        const rows = await query<ProjectRecord>(`SELECT * FROM user_projects WHERE user_id = $1 ORDER BY created_at DESC`, [userId]);
        return rows;
      } catch {}
    }
    return Object.values(memoryStore.projects).filter((p) => p.user_id === userId);
  }

  static async createProject(userId: string, data: Omit<ProjectRecord, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<ProjectRecord> {
    const id = `proj_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const now = new Date().toISOString();
    const project: ProjectRecord = {
      id,
      user_id: userId,
      title: data.title,
      description: data.description,
      skills: data.skills || [],
      technologies: data.technologies || [],
      project_image: data.project_image,
      demo_url: data.demo_url,
      github_url: data.github_url,
      portfolio_url: data.portfolio_url,
      category: data.category,
      created_at: now,
      updated_at: now
    };
    memoryStore.projects[id] = project;
    persistStore();

    if (this.hasPg()) {
      try {
        await query(
          `INSERT INTO user_projects (id, user_id, title, description, skills, technologies, project_image, demo_url, github_url, portfolio_url, category, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [project.id, project.user_id, project.title, project.description, JSON.stringify(project.skills), JSON.stringify(project.technologies), project.project_image, project.demo_url, project.github_url, project.portfolio_url, project.category, project.created_at, project.updated_at]
        );
      } catch {}
    }
    return project;
  }

  static async deleteProject(userId: string, projectId: string): Promise<boolean> {
    const project = memoryStore.projects[projectId];
    if (project && project.user_id === userId) {
      delete memoryStore.projects[projectId];
      persistStore();
    }
    if (this.hasPg()) {
      try {
        await query(`DELETE FROM user_projects WHERE id = $1 AND user_id = $2`, [projectId, userId]);
      } catch {}
    }
    return true;
  }

  // 13. Skills
  static async getSkills(userId: string): Promise<SkillRecord[]> {
    if (this.hasPg()) {
      try {
        const rows = await query<SkillRecord>(`SELECT * FROM user_skills WHERE user_id = $1 ORDER BY skill_name ASC`, [userId]);
        return rows;
      } catch {}
    }
    return Object.values(memoryStore.skills).filter((s) => s.user_id === userId);
  }

  static async setSkills(userId: string, skillsInput: any[]): Promise<SkillRecord[]> {
    // Clean old
    Object.keys(memoryStore.skills).forEach((id) => {
      if (memoryStore.skills[id].user_id === userId) {
        delete memoryStore.skills[id];
      }
    });

    const now = new Date().toISOString();
    const newSkills: SkillRecord[] = skillsInput.map((item) => {
      const id = `sk_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      let name = '';
      let proficiency: 'beginner' | 'intermediate' | 'expert' = 'intermediate';

      if (typeof item === 'string') {
        name = item.trim();
      } else if (item && typeof item === 'object') {
        name = (item.skill_name || item.name || '').trim();
        if (item.proficiency && ['beginner', 'intermediate', 'expert'].includes(item.proficiency)) {
          proficiency = item.proficiency;
        }
      }

      const record: SkillRecord = {
        id,
        user_id: userId,
        skill_name: name || 'Specialist Skill',
        proficiency,
        verified: false,
        created_at: now
      };
      memoryStore.skills[id] = record;
      return record;
    });
    persistStore();

    if (this.hasPg()) {
      try {
        await query(`DELETE FROM user_skills WHERE user_id = $1`, [userId]);
        for (const s of newSkills) {
          await query(
            `INSERT INTO user_skills (id, user_id, skill_name, proficiency, verified, created_at)
             VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
            [s.id, s.user_id, s.skill_name, s.proficiency, s.verified, s.created_at]
          );
        }
      } catch {}
    }
    return newSkills;
  }

  // 14. KYC / Verification
  static async submitKyc(userId: string, docType: string, docNumber: string): Promise<KycRecord> {
    const user = await this.findUserById(userId);
    if (!user) throw new Error('User not found');

    const id = `kyc_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const now = new Date().toISOString();

    const record: KycRecord = {
      id,
      user_id: userId,
      document_type: docType,
      document_number: docNumber,
      status: 'pending',
      submitted_at: now
    };

    memoryStore.kyc[userId] = record;
    user.kyc_status = 'pending';
    user.updated_at = now;
    memoryStore.users[userId] = user;
    persistStore();

    if (this.hasPg()) {
      try {
        await query(
          `INSERT INTO user_verification (id, user_id, document_type, document_number, status, submitted_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [record.id, record.user_id, record.document_type, record.document_number, record.status, record.submitted_at]
        );
        await query(`UPDATE users SET kyc_status = 'pending', updated_at = NOW() WHERE id = $1`, [userId]);
      } catch {}
    }

    this.recordAuthEvent(userId, 'kyc_submit');
    return record;
  }

  static async getKyc(userId: string): Promise<KycRecord | null> {
    if (this.hasPg()) {
      try {
        const rows = await query<KycRecord>(`SELECT * FROM user_verification WHERE user_id = $1 ORDER BY submitted_at DESC LIMIT 1`, [userId]);
        if (rows.length > 0) return rows[0];
      } catch {}
    }
    return memoryStore.kyc[userId] || null;
  }

  // 15. Password Reset Token Generation & Verification
  static async createPasswordResetToken(email: string): Promise<{ token: string; email: string }> {
    const user = await this.findUserByEmail(email);
    if (!user) {
      throw new Error('No account found matching this email address.');
    }

    const token = generateSecureToken(32);
    const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString(); // 1 hour

    memoryStore.passwordResets[token] = {
      token,
      user_id: user.id,
      expires_at: expiresAt,
      used: false,
      created_at: new Date().toISOString()
    };
    persistStore();

    if (this.hasPg()) {
      try {
        await query(
          `INSERT INTO password_resets (token, user_id, expires_at, used) VALUES ($1, $2, $3, FALSE)`,
          [token, user.id, expiresAt]
        );
      } catch {}
    }

    this.recordAuthEvent(user.id, 'password_reset_request');
    return { token, email: user.email };
  }

  static async resetPassword(token: string, newPassword: string): Promise<boolean> {
    let resetRecord = memoryStore.passwordResets[token];
    if (!resetRecord || resetRecord.used || new Date(resetRecord.expires_at).getTime() < Date.now()) {
      throw new Error('Password reset link is invalid or has expired. Please request a new one.');
    }

    if (newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const user = await this.findUserById(resetRecord.user_id);
    if (!user) throw new Error('User not found.');

    const newHash = hashPassword(newPassword);
    user.password_hash = newHash;
    user.updated_at = new Date().toISOString();
    resetRecord.used = true;
    persistStore();

    if (this.hasPg()) {
      try {
        await query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [newHash, user.id]);
        await query(`UPDATE password_resets SET used = TRUE WHERE token = $1`, [token]);
      } catch {}
    }

    this.recordAuthEvent(user.id, 'password_reset_success');
    return true;
  }

  // 16. OTP Code Generation & Verification (Mobile/Email OTP)
  static async createOtp(identifier: string): Promise<string> {
    const code = generateOtpCode(6);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    memoryStore.otpCodes[identifier] = {
      identifier,
      code,
      expires_at: expiresAt,
      verified: false
    };
    persistStore();

    if (this.hasPg()) {
      try {
        await query(
          `INSERT INTO otp_codes (identifier, code, expires_at, verified)
           VALUES ($1, $2, $3, FALSE) ON CONFLICT (identifier, code) DO UPDATE SET expires_at = $3, verified = FALSE`,
          [identifier, code, expiresAt]
        );
      } catch {}
    }

    return code;
  }

  static async verifyOtp(identifier: string, code: string): Promise<boolean> {
    const record = memoryStore.otpCodes[identifier];
    if (!record || record.code !== code || new Date(record.expires_at).getTime() < Date.now()) {
      return false;
    }
    record.verified = true;
    persistStore();
    return true;
  }

  // 17. Audit Events
  static recordAuthEvent(userId: string, eventType: string, ip?: string): void {
    const id = `ev_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();
    if (this.hasPg()) {
      try {
        query(`INSERT INTO auth_events (id, user_id, event_type, ip_address, created_at) VALUES ($1, $2, $3, $4, $5)`, [id, userId, eventType, ip, now]);
      } catch {}
    }
  }
}
