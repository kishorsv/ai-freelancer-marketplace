// Frontend Authentication & Profile API Client
// Secure token storage, real session management, profile & portfolio synchronization

export type UserRole = 'freelancer' | 'client' | 'company' | 'admin';

export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  phone?: string;
  role: UserRole | null;
  auth_provider: 'local' | 'google' | 'otp';
  avatar_url?: string;
  is_verified: boolean;
  kyc_status: 'not_started' | 'pending' | 'verified' | 'rejected' | 'requires_action';
  created_at?: string;
}

export interface Profile {
  user_id: string;
  headline?: string;
  bio?: string;
  location?: string;
  professional_category?: string;
  hourly_rate?: number;
  availability_status?: 'available' | 'busy' | 'offline' | 'on-session';
  portfolio_url?: string;
  github_url?: string;
}

export interface Project {
  id: string;
  user_id?: string;
  title: string;
  description: string;
  skills: string[];
  technologies: string[];
  project_image?: string;
  demo_url?: string;
  github_url?: string;
  portfolio_url?: string;
  category?: string;
  created_at?: string;
}

export interface Skill {
  id?: string;
  skill_name: string;
  proficiency: 'beginner' | 'intermediate' | 'expert';
  verified?: boolean;
}

export interface ProfileCompletion {
  percentage: number;
  missing: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
  profile: Profile;
  completion: ProfileCompletion;
  expiresAt: string;
}

export interface SessionResponse {
  authenticated: boolean;
  user: User | null;
  profile: Profile | null;
  completion?: ProfileCompletion;
  kyc?: any;
  skills?: Skill[];
  projects?: Project[];
}

const TOKEN_KEY = 'auth_session_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (err) {
    console.error('Failed to store session token:', err);
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (err) {
    console.error('Failed to clear session token:', err);
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['x-session-token'] = token;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({ error: 'Invalid response from server' }));

  if (!response.ok) {
    if (response.status === 401) {
      // Clear token on 401
      clearStoredToken();
    }
    throw new Error(data.error || `HTTP error ${response.status}`);
  }

  return data as T;
}

// 1. Session verification & restore
export async function apiGetSession(): Promise<SessionResponse> {
  const token = getStoredToken();
  if (!token) {
    return { authenticated: false, user: null, profile: null };
  }

  try {
    const data = await request<SessionResponse>('/api/auth/session');
    return data;
  } catch {
    clearStoredToken();
    return { authenticated: false, user: null, profile: null };
  }
}

// 2. Register
export async function apiRegister(params: {
  email: string;
  password: string;
  full_name: string;
  username?: string;
  role?: UserRole | null;
}): Promise<AuthResponse> {
  const data = await request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(params)
  });
  if (data.token) {
    setStoredToken(data.token);
  }
  return data;
}

// 3. Login
export async function apiLogin(params: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const data = await request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(params)
  });
  if (data.token) {
    setStoredToken(data.token);
  }
  return data;
}

// 4. Logout
export async function apiLogout(): Promise<void> {
  try {
    await request<{ success: boolean }>('/api/auth/logout', {
      method: 'POST'
    });
  } catch {
    // Ignore network error on logout
  } finally {
    clearStoredToken();
  }
}

// 5. Google OAuth Login / Register
export async function apiGoogleAuth(params: {
  credential?: string;
  googleId?: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role?: UserRole | null;
}): Promise<AuthResponse> {
  const data = await request<AuthResponse>('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify(params)
  });
  if (data.token) {
    setStoredToken(data.token);
  }
  return data;
}

// 6. Forgot Password
export async function apiForgotPassword(email: string): Promise<{ success: boolean; message: string; devResetToken?: string }> {
  return await request('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email })
  });
}

// 7. Reset Password
export async function apiResetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  return await request('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword })
  });
}

// 8. OTP send & verify
export async function apiSendOtp(identifier: string): Promise<{ success: boolean; message: string; devCode?: string }> {
  return await request('/api/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ identifier })
  });
}

export async function apiVerifyOtp(identifier: string, code: string, role?: UserRole | null): Promise<AuthResponse> {
  const data = await request<AuthResponse>('/api/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ identifier, code, role })
  });
  if (data.token) {
    setStoredToken(data.token);
  }
  return data;
}

// 9. Profile Get & Update
export async function apiGetProfile(): Promise<{ user: User; profile: Profile; completion: ProfileCompletion; kyc: any; skills: Skill[]; projects: Project[] }> {
  return await request('/api/profile');
}

export async function apiUpdateProfile(payload: {
  full_name?: string;
  avatar_url?: string;
  role?: UserRole | null;
  headline?: string;
  bio?: string;
  location?: string;
  professional_category?: string;
  hourly_rate?: number;
  availability_status?: 'available' | 'busy' | 'offline' | 'on-session';
  portfolio_url?: string;
  github_url?: string;
}): Promise<{ success: boolean; user: User; profile: Profile; completion: ProfileCompletion }> {
  return await request('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

// 10. Portfolio Projects
export async function apiGetProjects(): Promise<{ projects: Project[] }> {
  return await request('/api/profile/projects');
}

export async function apiCreateProject(project: {
  title: string;
  description: string;
  skills?: string[];
  technologies?: string[];
  project_image?: string;
  demo_url?: string;
  github_url?: string;
  category?: string;
}): Promise<{ success: boolean; project: Project; completion: ProfileCompletion }> {
  return await request('/api/profile/projects', {
    method: 'POST',
    body: JSON.stringify(project)
  });
}

export async function apiDeleteProject(id: string): Promise<{ success: boolean; completion: ProfileCompletion }> {
  return await request(`/api/profile/projects/${id}`, {
    method: 'DELETE'
  });
}

// 11. Skills
export async function apiGetSkills(): Promise<{ skills: Skill[] }> {
  return await request('/api/profile/skills');
}

export async function apiSaveSkills(skills: Array<{ skill_name: string; proficiency?: 'beginner' | 'intermediate' | 'expert' }>): Promise<{ success: boolean; skills: Skill[]; completion: ProfileCompletion }> {
  return await request('/api/profile/skills', {
    method: 'POST',
    body: JSON.stringify({ skills })
  });
}

// 12. Verification & KYC
export async function apiSubmitKyc(payload: {
  document_type: string;
  document_number?: string;
  file_data?: string;
}): Promise<{ success: boolean; kyc: any; message: string }> {
  return await request('/api/verification/submit', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function apiGetKycStatus(): Promise<{ kyc: any; status: string; is_verified: boolean }> {
  return await request('/api/verification/status');
}
