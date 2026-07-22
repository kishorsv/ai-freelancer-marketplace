export type UserRole = 'freelancer' | 'client' | 'company' | 'admin';

export type OnboardingStep =
  | 'landing'
  | 'login'
  | 'register'
  | 'email-verification'
  | 'phone-verification'
  | 'kyc'
  | 'role-selection'
  | 'dashboard';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole | null;
  title?: string;
  skills?: string[];
  hourlyRate?: number;
  bio?: string;
  isVerified: boolean;
  kycDocumentType?: string;
  kycStatus?: 'unverified' | 'pending' | 'verified';
  avatarUrl?: string;
  expertBadges?: string[];
  availabilityStatus?: 'available' | 'busy' | 'offline' | 'on-session';
}

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  budgetType: 'fixed' | 'hourly';
  duration: string;
  category: string;
  skills: string[];
  postedBy: string;
  companyName: string;
  postedDate: string;
  level: 'Entry' | 'Intermediate' | 'Expert';
  applicationsCount: number;
  status: 'open' | 'closed' | 'in-progress';
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  freelancerId: string;
  freelancerName: string;
  freelancerTitle: string;
  freelancerRating: number;
  freelancerAvatar?: string;
  bidAmount: number;
  coverLetter: string;
  status: 'pending' | 'interviewing' | 'hired' | 'declined';
  date: string;
}

export interface Milestone {
  id: string;
  title: string;
  amount: number;
  status: 'pending' | 'escrow' | 'released';
  freelancerDelivered?: boolean;
  deliveryDetails?: string;
  deliveryDate?: string;
}

export interface Contract {
  id: string;
  jobId: string;
  jobTitle: string;
  clientId: string;
  clientName: string;
  freelancerId: string;
  freelancerName: string;
  budget: number;
  status: 'active' | 'completed' | 'disputed';
  milestones: Milestone[];
  deliverablesSubmitted: string[];
  createdDate: string;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface EnterpriseTeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
}

export interface AppNotification {
  id: string;
  type: 'invitation' | 'message' | 'milestone' | 'job_match' | 'file_update';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  linkTab: string;
  meta?: {
    jobId?: string;
    clientId?: string;
    contractId?: string;
    senderName?: string;
    channelId?: string;
    fileName?: string;
    matchScore?: number;
  };
}

export interface ProjectBlueprint {
  id: string;
  title: string;
  category: string;
  budget: number;
  budgetType: 'fixed' | 'hourly';
  duration: string;
  level: 'Entry' | 'Intermediate' | 'Expert';
  skills: string;
  description: string;
  blueprintName: string;
  isSystem?: boolean;
}
