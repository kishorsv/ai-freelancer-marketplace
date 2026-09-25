import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthStore, calculateProfileCompletion } from './auth.store';

export const authRouter = Router();

// Extend Request interface
export interface AuthenticatedRequest extends Request {
  user?: any;
  profile?: any;
  sessionToken?: string;
}

// ====================================================================
// AUTHENTICATION MIDDLEWARE
// ====================================================================

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.headers['x-session-token']) {
      token = req.headers['x-session-token'] as string;
    } else if (req.query.token) {
      token = req.query.token as string;
    }

    if (!token) {
      return res.status(401).json({
        error: 'Authentication required. Please log in or create an account to access this feature.',
        code: 'AUTH_REQUIRED'
      });
    }

    const sessionData = await AuthStore.validateSession(token);
    if (!sessionData) {
      return res.status(401).json({
        error: 'Your session has expired or is invalid. Please log in again.',
        code: 'SESSION_EXPIRED'
      });
    }

    req.user = sessionData.user;
    req.profile = sessionData.profile;
    req.sessionToken = token;
    next();
  } catch (err: any) {
    console.error('requireAuth middleware error:', err);
    res.status(500).json({ error: 'Internal authentication verification error.' });
  }
}

// Optional Auth (populates req.user if token is present, does not reject if not)
export async function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    let token = '';
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.headers['x-session-token']) {
      token = req.headers['x-session-token'] as string;
    }

    if (token) {
      const sessionData = await AuthStore.validateSession(token);
      if (sessionData) {
        req.user = sessionData.user;
        req.profile = sessionData.profile;
        req.sessionToken = token;
      }
    }
    next();
  } catch {
    next();
  }
}

// ====================================================================
// AUTHENTICATION ENDPOINTS
// ====================================================================

// 1. REGISTER
authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const fullName = (req.body.fullName || req.body.full_name || '').trim();
    let username = (req.body.username || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    const confirmPassword = req.body.confirmPassword;
    const phone = req.body.phone;
    const role = req.body.role;

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter a valid full name (minimum 2 characters).' });
    }

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!username) {
      username = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
      if (username.length < 3) {
        username = `user_${Math.random().toString(36).substring(2, 7)}`;
      }
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const { user, profile } = await AuthStore.createUser({
      fullName,
      username,
      email,
      password,
      phone,
      role: role || 'freelancer',
      isVerified: false
    });

    const session = await AuthStore.createSession(
      user.id,
      req.ip || req.socket.remoteAddress,
      req.headers['user-agent']
    );

    const completion = calculateProfileCompletion(user, profile, [], []);

    // Never return password hash!
    const { password_hash, ...safeUser } = user;

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to Marlet.ai!',
      token: session.token,
      user: safeUser,
      profile,
      completion
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Registration failed.' });
  }
});

// 2. LOGIN
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { emailOrUsername, email, password } = req.body;
    const identifier = (emailOrUsername || email || '').trim();

    if (!identifier) {
      return res.status(400).json({ error: 'Email or username is required.' });
    }

    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    const { user, profile, session } = await AuthStore.authenticate(identifier, password);
    const projects = await AuthStore.getProjects(user.id);
    const skills = await AuthStore.getSkills(user.id);
    const completion = calculateProfileCompletion(user, profile, projects, skills);

    const { password_hash, ...safeUser } = user;

    res.json({
      success: true,
      message: `Welcome back, ${user.full_name}!`,
      token: session.token,
      user: safeUser,
      profile,
      completion
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'Authentication failed.' });
  }
});

// 3. LOGOUT
authRouter.post('/logout', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    let token = '';
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.headers['x-session-token']) {
      token = req.headers['x-session-token'] as string;
    } else if (req.body.token) {
      token = req.body.token;
    }

    if (token) {
      await AuthStore.revokeSession(token);
    }

    res.json({ success: true, message: 'Logged out successfully. All sessions cleared.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Logout encountered an issue.' });
  }
});

// 4. GET SESSION (Verify token & restore profile)
authRouter.get('/session', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    let token = '';
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.headers['x-session-token']) {
      token = req.headers['x-session-token'] as string;
    }

    if (!token) {
      return res.json({ authenticated: false, user: null, profile: null });
    }

    const sessionData = await AuthStore.validateSession(token);
    if (!sessionData) {
      return res.json({ authenticated: false, user: null, profile: null });
    }

    const { password_hash, ...safeUser } = sessionData.user;
    const projects = await AuthStore.getProjects(sessionData.user.id);
    const skills = await AuthStore.getSkills(sessionData.user.id);

    res.json({
      authenticated: true,
      token,
      user: safeUser,
      profile: sessionData.profile,
      projects,
      skills,
      completion: sessionData.completion
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Session verification error.' });
  }
});

// 5. GOOGLE OAUTH LOGIN / SIGN-UP
authRouter.post('/google', async (req: Request, res: Response) => {
  try {
    const { credential, googleId, email, name, avatarUrl, role } = req.body;

    let gId = googleId;
    let gEmail = email;
    let gName = name;
    let gAvatar = avatarUrl;

    // If a Google ID Token (credential) is passed from Google Identity Services:
    if (credential && typeof credential === 'string') {
      try {
        const parts = credential.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
          gId = payload.sub;
          gEmail = payload.email;
          gName = payload.name;
          gAvatar = payload.picture;
        }
      } catch (err) {
        console.warn('Could not decode Google JWT credential payload, using body params if provided');
      }
    }

    if (!gId && gEmail) {
      gId = `gid_${crypto.createHash('sha256').update(gEmail).digest('hex').substring(0, 24)}`;
    }

    if (!gEmail) {
      return res.status(400).json({
        error: 'Google authentication data missing or invalid. Please verify Google OAuth client ID settings.',
        code: 'GOOGLE_PAYLOAD_INVALID'
      });
    }

    const { user, profile, session, isNewUser } = await AuthStore.authenticateGoogle({
      googleId: gId,
      email: gEmail,
      fullName: gName || 'Google User',
      avatarUrl: gAvatar,
      role: role || undefined
    });

    const completion = calculateProfileCompletion(user, profile, [], []);
    const { password_hash, ...safeUser } = user;

    res.json({
      success: true,
      isNewUser,
      message: isNewUser ? 'Google account registered! Welcome to Marlet.ai.' : `Welcome back, ${user.full_name}!`,
      token: session.token,
      user: safeUser,
      profile,
      completion
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Google authentication failed.' });
  }
});

// 6. FORGOT PASSWORD
authRouter.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Please enter your email address.' });
    }

    const { token } = await AuthStore.createPasswordResetToken(email);

    res.json({
      success: true,
      message: 'Password reset link generated. Please check your email inbox to reset your password.',
      resetToken: token,
      devResetToken: token,
      resetLink: `/reset-password?token=${token}`
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to process password reset request.' });
  }
});

// 7. RESET PASSWORD
authRouter.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;
    if (!token) return res.status(400).json({ error: 'Password reset token is required.' });
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }
    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    await AuthStore.resetPassword(token, newPassword);
    res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Password reset failed.' });
  }
});

// 8. MOBILE / EMAIL OTP SEND
authRouter.post('/otp/send', async (req: Request, res: Response) => {
  try {
    const { identifier } = req.body; // Phone number or email
    if (!identifier || identifier.trim().length < 5) {
      return res.status(400).json({ error: 'Please provide a valid mobile number or email.' });
    }

    const code = await AuthStore.createOtp(identifier.trim());
    res.json({
      success: true,
      message: `A 6-digit verification code was generated for ${identifier}.`,
      debugCode: code // Exposed for seamless sandbox testing
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to dispatch verification code.' });
  }
});

// 9. MOBILE / EMAIL OTP VERIFY
authRouter.post('/otp/verify', async (req: Request, res: Response) => {
  try {
    const { identifier, code } = req.body;
    if (!identifier || !code) {
      return res.status(400).json({ error: 'Identifier and OTP code are required.' });
    }

    const isValid = await AuthStore.verifyOtp(identifier.trim(), code.trim());
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid or expired OTP code. Please request a new code.' });
    }

    res.json({ success: true, message: 'Verification code confirmed successfully!' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'OTP verification failed.' });
  }
});

// ====================================================================
// USER PROFILE & ONBOARDING ENDPOINTS (Protected by requireAuth)
// ====================================================================

// 10. GET PROFILE
authRouter.get('/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const profile = await AuthStore.getProfile(userId);
    const projects = await AuthStore.getProjects(userId);
    const skills = await AuthStore.getSkills(userId);
    const kyc = await AuthStore.getKyc(userId);
    const completion = calculateProfileCompletion(req.user, profile, projects, skills);

    const { password_hash, ...safeUser } = req.user;

    res.json({
      user: safeUser,
      profile,
      projects,
      skills,
      kyc,
      completion
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch user profile.' });
  }
});

// 11. UPDATE PROFILE
authRouter.patch('/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const {
      fullName,
      phone,
      avatarUrl,
      role,
      headline,
      bio,
      location,
      professionalCategory,
      hourlyRate,
      availabilityStatus,
      portfolioUrl,
      githubUrl,
      skills
    } = req.body;

    const { user, profile, completion } = await AuthStore.updateProfile(userId, {
      full_name: fullName,
      phone,
      avatar_url: avatarUrl,
      role,
      headline,
      bio,
      location,
      professional_category: professionalCategory,
      hourly_rate: hourlyRate !== undefined ? Number(hourlyRate) : undefined,
      availability_status: availabilityStatus,
      portfolio_url: portfolioUrl,
      github_url: githubUrl
    });

    if (Array.isArray(skills)) {
      await AuthStore.setSkills(userId, skills);
    }

    const { password_hash, ...safeUser } = user;
    const updatedSkills = await AuthStore.getSkills(userId);
    const projects = await AuthStore.getProjects(userId);

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: safeUser,
      profile,
      skills: updatedSkills,
      projects,
      completion
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to update profile.' });
  }
});

// 12. PORTFOLIO PROJECTS CRUD
authRouter.get('/profile/projects', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const projects = await AuthStore.getProjects(req.user.id);
    res.json({ projects });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

authRouter.post('/profile/projects', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const title = req.body.title;
    const description = req.body.description;
    const skills = req.body.skills;
    const technologies = req.body.technologies;
    const demoUrl = req.body.demoUrl || req.body.demo_url;
    const githubUrl = req.body.githubUrl || req.body.github_url;
    const portfolioUrl = req.body.portfolioUrl || req.body.portfolio_url;
    const projectImage = req.body.projectImage || req.body.project_image;
    const category = req.body.category;

    if (!title || !description) {
      return res.status(400).json({ error: 'Project title and description are required.' });
    }

    const project = await AuthStore.createProject(req.user.id, {
      title,
      description,
      skills: Array.isArray(skills) ? skills : [],
      technologies: Array.isArray(technologies) ? technologies : [],
      demo_url: demoUrl,
      github_url: githubUrl,
      portfolio_url: portfolioUrl,
      project_image: projectImage,
      category: category || 'AI Architecture'
    });

    const profile = await AuthStore.getProfile(req.user.id);
    const projects = await AuthStore.getProjects(req.user.id);
    const userSkills = await AuthStore.getSkills(req.user.id);
    const completion = calculateProfileCompletion(req.user, profile, projects, userSkills);

    res.status(201).json({ success: true, project, completion });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

authRouter.delete('/profile/projects/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await AuthStore.deleteProject(req.user.id, req.params.id);
    const profile = await AuthStore.getProfile(req.user.id);
    const projects = await AuthStore.getProjects(req.user.id);
    const userSkills = await AuthStore.getSkills(req.user.id);
    const completion = calculateProfileCompletion(req.user, profile, projects, userSkills);

    res.json({ success: true, message: 'Project removed.', completion });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 13. SKILLS CRUD
authRouter.get('/profile/skills', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const skills = await AuthStore.getSkills(req.user.id);
    res.json({ skills });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

authRouter.post('/profile/skills', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { skills } = req.body;
    if (!Array.isArray(skills)) {
      return res.status(400).json({ error: 'Skills must be an array.' });
    }
    const updated = await AuthStore.setSkills(req.user.id, skills);
    const profile = await AuthStore.getProfile(req.user.id);
    const projects = await AuthStore.getProjects(req.user.id);
    const completion = calculateProfileCompletion(req.user, profile, projects, updated);

    res.json({ success: true, skills: updated, completion });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 14. KYC / VERIFICATION SUBMISSION & STATUS
authRouter.post('/verification/submit', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const docType = req.body.documentType || req.body.document_type;
    const docNum = req.body.documentNumber || req.body.document_number || 'CONFIDENTIAL';

    if (!docType) {
      return res.status(400).json({ error: 'Document type is required (e.g. passport, driving_license, national_id).' });
    }

    const record = await AuthStore.submitKyc(req.user.id, docType, docNum);
    res.json({
      success: true,
      message: 'KYC identity documents submitted for compliance review.',
      verification: record
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

authRouter.get('/verification/status', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await AuthStore.findUserById(req.user.id);
    const record = await AuthStore.getKyc(req.user.id);
    res.json({
      kyc: record,
      status: user?.kyc_status || 'not_started',
      kycStatus: user?.kyc_status || 'not_started',
      is_verified: user?.is_verified || false,
      verification: record
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
