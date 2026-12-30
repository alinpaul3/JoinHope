export type Role = 'VOLUNTEER' | 'ADMIN';

export type ParticipationType = 'ON_SITE' | 'REMOTE' | 'HYBRID';

export type ProjectStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'ONGOING'
  | 'COMPLETED'
  | 'CANCELLED';

export type ApplicationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface UserSummary {
  id: string;
  email: string;
  role: Role;
  emailVerified: boolean;
  hasProfile: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VolunteerProfile {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  phone: string | null;
  location: string;
  preferredLocation: string | null;
  preferredParticipationType: ParticipationType | null;
  skills: string[];
  interests: string[];
  relevantExperience: string | null;
  background: string | null;
  availability: string;
  bio: string | null;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VolunteerProfileInput {
  fullName: string;
  phone?: string;
  location: string;
  preferredLocation?: string;
  preferredParticipationType?: ParticipationType | '';
  skills: string[];
  interests: string[];
  relevantExperience?: string;
  background?: string;
  availability: string;
  bio?: string;
  profileImage?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  objectives: string;
  category: string;
  location: string;
  requiredSkills: string[];
  volunteerCapacity: number;
  startDate: string;
  endDate: string | null;
  expectedDuration: string | null;
  applicationDeadline: string;
  participationType: ParticipationType;
  status: ProjectStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: string;
    email: string;
  };
}

export interface ProjectInput {
  title: string;
  description: string;
  objectives: string;
  category: string;
  location: string;
  requiredSkills: string[];
  volunteerCapacity: number;
  startDate: string;
  endDate?: string | null;
  expectedDuration?: string | null;
  applicationDeadline: string;
  participationType: ParticipationType;
  status?: ProjectStatus;
}

export interface AdminDashboardStats {
  totalVolunteers: number;
  totalProjects: number;
  openProjects: number;
  ongoingProjects: number;
  completedProjects: number;
  draftProjects: number;
  cancelledProjects: number;
}

export interface RecentProjectSummary {
  id: string;
  title: string;
  category: string;
  location: string;
  participationType: ParticipationType;
  status: ProjectStatus;
  volunteerCapacity: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDashboardApplicationStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  withdrawnApplications: number;
}

export interface AdminDashboardData {
  stats: AdminDashboardStats;
  applicationStats?: AdminDashboardApplicationStats;
  recentProjects: RecentProjectSummary[];
}

export interface AdminVolunteerRecord {
  id: string;
  email: string;
  createdAt: string;
  profileCompleted: boolean;
  profile: {
    fullName: string;
    location: string;
    availability: string;
    skills: string[];
    interests: string[];
    updatedAt: string;
  } | null;
}

export const PARTICIPATION_TYPE_LABELS: Record<ParticipationType, string> = {
  ON_SITE: 'On-site',
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  DRAFT: 'Draft',
  OPEN: 'Open',
  ONGOING: 'Ongoing',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

export interface OpportunityApplicationSummary {
  id: string;
  status: ApplicationStatus;
  appliedAt: string;
  motivation?: string | null;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
}

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  objectives: string;
  category: string;
  location: string;
  requiredSkills: string[];
  volunteerCapacity: number;
  startDate: string;
  endDate: string | null;
  expectedDuration: string | null;
  applicationDeadline: string;
  participationType: ParticipationType;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  isAcceptingApplications: boolean;
  closureReason: 'NOT_OPEN' | 'DEADLINE_PASSED' | null;
  myApplication: OpportunityApplicationSummary | null;
}

export interface VolunteerApplication {
  id: string;
  volunteerId: string;
  projectId: string;
  motivation: string | null;
  status: ApplicationStatus;
  rejectionReason: string | null;
  appliedAt: string;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    title: string;
    category: string;
    location: string;
    participationType: ParticipationType;
    status: ProjectStatus;
    startDate: string;
    endDate: string | null;
    expectedDuration: string | null;
    applicationDeadline: string;
    volunteerCapacity: number;
  };
}

export interface AdminApplicationRecord {
  id: string;
  volunteerId: string;
  projectId: string;
  motivation: string | null;
  status: ApplicationStatus;
  rejectionReason: string | null;
  appliedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  createdAt: string;
  updatedAt: string;
  volunteer: {
    id: string;
    email: string;
    createdAt: string;
    volunteerProfile: {
      fullName: string;
      phone: string | null;
      location: string;
      skills: string[];
      interests: string[];
      background: string | null;
      availability: string;
      bio: string | null;
      profileImage: string | null;
      updatedAt: string;
    } | null;
  };
  project: {
    id: string;
    title: string;
    category: string;
    location: string;
    participationType: ParticipationType;
    status: ProjectStatus;
    volunteerCapacity: number;
    applicationDeadline: string;
    startDate: string;
    endDate: string | null;
  };
  reviewer: {
    id: string;
    email: string;
  } | null;
}

export interface ProjectApplicationStatsRow {
  projectId: string;
  projectTitle: string;
  projectStatus: ProjectStatus;
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  withdrawn: number;
}

export interface AdminApplicationStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  withdrawnApplications: number;
  byProject: ProjectApplicationStatsRow[];
}

// ---------------------------------------------------------------------------
// Phase 3: Smart Matching, Volunteer Allocation & Project Teams
// ---------------------------------------------------------------------------

export type MatchFactorStatus = 'MATCH' | 'PARTIAL' | 'MISMATCH' | 'UNAVAILABLE';

export interface MatchFactorDetail {
  key:
    | 'skills'
    | 'interests'
    | 'availability'
    | 'locationParticipation'
    | 'experience';
  label: string;
  weight: number;
  score: number;
  weightedScore: number;
  status: MatchFactorStatus;
  summary: string;
}

export interface MatchBreakdown {
  compatibilityScore: number;
  profileComplete: boolean;
  summary: string;
  matchingSkills: string[];
  missingSkills: string[];
  matchingInterests: string[];
  factors: MatchFactorDetail[];
}

export interface MatchingWeightsConfig {
  skills: number;
  interests: number;
  availability: number;
  locationParticipation: number;
  experience: number;
}

export interface RecommendationProject {
  id: string;
  title: string;
  description: string;
  objectives: string;
  category: string;
  location: string;
  requiredSkills: string[];
  volunteerCapacity: number;
  startDate: string;
  endDate: string | null;
  expectedDuration: string | null;
  applicationDeadline: string;
  participationType: ParticipationType;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RecommendedOpportunity {
  project: RecommendationProject;
  match: MatchBreakdown;
}

export interface RecommendationsResponse {
  recommendations: RecommendedOpportunity[];
  categories: string[];
  hasProfile: boolean;
  weights: MatchingWeightsConfig;
}

export interface AdminApplicantMatchRecord {
  applicationId: string;
  applicationStatus: ApplicationStatus;
  motivation: string | null;
  rejectionReason: string | null;
  appliedAt: string;
  reviewedAt: string | null;
  isAllocated: boolean;
  assignment: {
    id: string;
    teamId: string | null;
    teamName: string | null;
  } | null;
  volunteer: {
    id: string;
    email: string;
    profile: {
      fullName: string;
      phone: string | null;
      location: string;
      preferredLocation: string | null;
      preferredParticipationType: ParticipationType | null;
      skills: string[];
      interests: string[];
      relevantExperience: string | null;
      background: string | null;
      availability: string;
      bio: string | null;
      profileImage: string | null;
      updatedAt: string;
    } | null;
  };
  match: MatchBreakdown;
}

export interface AdminProjectMatchingResponse {
  project: RecommendationProject & {
    assignedCount: number;
    remainingCapacity: number;
  };
  weights: MatchingWeightsConfig;
  applicants: AdminApplicantMatchRecord[];
}

export interface ProjectAssignmentMember {
  id: string;
  volunteerId: string;
  projectId: string;
  teamId: string | null;
  assignedBy: string | null;
  assignedAt: string;
  updatedAt: string;
  team: {
    id: string;
    name: string;
  } | null;
  assigner: {
    id: string;
    email: string;
  } | null;
  volunteer: {
    id: string;
    email: string;
    volunteerProfile: {
      fullName: string;
      location: string;
      preferredParticipationType: ParticipationType | null;
      skills: string[];
      interests: string[];
      availability: string;
      profileImage: string | null;
    } | null;
  };
}

export interface ProjectTeamRecord {
  id: string;
  projectId: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  members: ProjectAssignmentMember[];
}

export interface ApprovedUnassignedApplicant {
  id: string;
  volunteerId: string;
  appliedAt: string;
  reviewedAt: string | null;
  volunteer: {
    id: string;
    email: string;
    volunteerProfile: {
      fullName: string;
      location: string;
      skills: string[];
      availability: string;
      profileImage: string | null;
    } | null;
  };
}

export interface ProjectAllocationsOverview {
  project: {
    id: string;
    title: string;
    category: string;
    location: string;
    participationType: ParticipationType;
    status: ProjectStatus;
    volunteerCapacity: number;
    startDate: string;
    endDate: string | null;
  };
  capacity: {
    total: number;
    assigned: number;
    remaining: number;
    isFull: boolean;
  };
  approvedUnassignedApplicants: ApprovedUnassignedApplicant[];
  assignments: ProjectAssignmentMember[];
  teams: ProjectTeamRecord[];
}

// ---------------------------------------------------------------------------
// Phase 4: Project Lifecycle Management, Notifications & Contributions
// ---------------------------------------------------------------------------

export type AssignmentStatus = 'ACTIVE' | 'RELEASED';
export type MilestoneStatus = 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED';

export type NotificationType =
  | 'APPLICATION_APPROVED'
  | 'APPLICATION_REJECTED'
  | 'PROJECT_ASSIGNED'
  | 'TEAM_ASSIGNED'
  | 'TEAM_REASSIGNED'
  | 'ANNOUNCEMENT_PUBLISHED'
  | 'PROGRESS_UPDATED'
  | 'MILESTONE_COMPLETED'
  | 'PROJECT_COMPLETED'
  | 'ASSIGNMENT_RELEASED';

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  UPCOMING: 'Upcoming',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  APPLICATION_APPROVED: 'Application Approved',
  APPLICATION_REJECTED: 'Application Update',
  PROJECT_ASSIGNED: 'Project Assignment',
  TEAM_ASSIGNED: 'Team Assigned',
  TEAM_REASSIGNED: 'Team Changed',
  ANNOUNCEMENT_PUBLISHED: 'Announcement',
  PROGRESS_UPDATED: 'Progress Update',
  MILESTONE_COMPLETED: 'Milestone Completed',
  PROJECT_COMPLETED: 'Project Completed',
  ASSIGNMENT_RELEASED: 'Assignment Released',
};

export interface NotificationRecord {
  id: string;
  userId: string;
  projectId: string | null;
  applicationId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  project: {
    id: string;
    title: string;
    status: ProjectStatus;
  } | null;
}

export interface ProjectMilestoneRecord {
  id: string;
  projectId?: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  status: MilestoneStatus;
  completedAt: string | null;
  createdAt?: string;
  creator?: { id: string; email: string };
}

export interface ProjectProgressUpdateRecord {
  id: string;
  projectId?: string;
  title: string;
  description: string;
  progressPercentage: number;
  completedActivities: string | null;
  ongoingWork: string | null;
  challenges: string | null;
  updateDate: string;
  createdAt?: string;
  author?: { id: string; email: string };
}

export interface ProjectAnnouncementRecord {
  id: string;
  projectId?: string;
  title: string;
  content: string;
  publishedAt: string;
  createdAt?: string;
  author?: { id: string; email: string };
}

export interface VolunteerContributionRecord {
  id: string;
  volunteerId?: string;
  projectId?: string;
  title: string;
  description: string;
  contributionDate: string;
  createdAt?: string;
  volunteer?: {
    id: string;
    email: string;
    volunteerProfile: {
      fullName: string;
      location: string;
      skills: string[];
      profileImage: string | null;
    } | null;
  };
  project?: {
    id: string;
    title: string;
    category: string;
    location?: string;
    status: ProjectStatus;
  };
  recorder?: {
    id: string;
    email: string;
  };
}

export interface ProjectCompletionRecord {
  id?: string;
  projectId?: string;
  completionSummary: string;
  objectivesAchieved: string;
  finalOutcomes: string;
  outstandingTasks: string | null;
  additionalRemarks: string | null;
  objectivesVerified?: boolean;
  completionDate: string;
  closedAt: string;
  closer?: { id: string; email: string };
}

export interface AdminLifecycleAssignment {
  id: string;
  volunteerId: string;
  projectId: string;
  teamId: string | null;
  status: AssignmentStatus;
  assignedAt: string;
  releasedAt: string | null;
  releaseReason: string | null;
  team: { id: string; name: string } | null;
  volunteer: {
    id: string;
    email: string;
    volunteerProfile: {
      fullName: string;
      location: string;
      skills: string[];
      profileImage: string | null;
    } | null;
  };
}

export interface AdminProjectLifecycleData {
  project: {
    id: string;
    title: string;
    description: string;
    objectives: string;
    category: string;
    location: string;
    participationType: ParticipationType;
    status: ProjectStatus;
    progressPercentage: number;
    volunteerCapacity: number;
    startDate: string;
    endDate: string | null;
    applicationDeadline: string;
  };
  milestones: ProjectMilestoneRecord[];
  progressUpdates: ProjectProgressUpdateRecord[];
  announcements: ProjectAnnouncementRecord[];
  assignments: AdminLifecycleAssignment[];
  teams: Array<{
    id: string;
    name: string;
    description: string | null;
    members: AdminLifecycleAssignment[];
  }>;
  contributions: VolunteerContributionRecord[];
  completionRecord: ProjectCompletionRecord | null;
  reviewSummary: {
    totalMilestones: number;
    completedMilestones: number;
    incompleteMilestones: number;
    activeAssignments: number;
    releasedAssignments: number;
    totalContributions: number;
    hasOutstandingMilestones: boolean;
  };
}

export interface VolunteerAssignedProjectItem {
  id: string;
  status: AssignmentStatus;
  assignedAt: string;
  releasedAt: string | null;
  releaseReason: string | null;
  team: {
    id: string;
    name: string;
    description: string | null;
  } | null;
  project: {
    id: string;
    title: string;
    description: string;
    category: string;
    location: string;
    participationType: ParticipationType;
    status: ProjectStatus;
    progressPercentage: number;
    startDate: string;
    endDate: string | null;
    expectedDuration: string | null;
    completionRecord: {
      completionDate: string;
      completionSummary: string;
    } | null;
    _count: {
      milestones: number;
      progressUpdates: number;
      announcements: number;
    };
  };
}

export interface VolunteerProjectWorkspaceData {
  project: {
    id: string;
    title: string;
    description: string;
    objectives: string;
    category: string;
    location: string;
    participationType: ParticipationType;
    status: ProjectStatus;
    progressPercentage: number;
    startDate: string;
    endDate: string | null;
    expectedDuration: string | null;
  };
  assignment: {
    id: string;
    status: AssignmentStatus;
    assignedAt: string;
    releasedAt: string | null;
    releaseReason: string | null;
    team: {
      id: string;
      name: string;
      description: string | null;
    } | null;
  };
  milestones: ProjectMilestoneRecord[];
  progressUpdates: ProjectProgressUpdateRecord[];
  announcements: ProjectAnnouncementRecord[];
  myContributions: VolunteerContributionRecord[];
  completionRecord: ProjectCompletionRecord | null;
}

// ---------------------------------------------------------------------------
// Phase 5: AI Chatbot, FAQ, Analytics, Feedback & Certificates
// ---------------------------------------------------------------------------

export type CertificateStatus = 'VALID' | 'REVOKED';

export interface ChatRecommendedProject {
  id: string;
  title: string;
  category: string;
  location: string;
  participationType: ParticipationType;
  applicationDeadline: string;
  compatibilityScore: number;
  reason: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendedProjects?: ChatRecommendedProject[];
  aiConfigured?: boolean;
  timestamp: string;
}

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  author?: { id: string; email: string };
}

export interface VolunteerFeedbackRecord {
  id: string;
  projectId: string;
  volunteerId: string;
  rating: number;
  title: string;
  description: string;
  suggestions: string | null;
  createdAt: string;
  updatedAt: string;
  project?: {
    id: string;
    title: string;
    category: string;
    status: ProjectStatus;
  };
  volunteer?: {
    id: string;
    email: string;
    volunteerProfile: { fullName: string } | null;
  };
}

export interface FeedbackEligibleProject {
  id: string;
  title: string;
  category: string;
  location: string;
  completionRecord: { completionDate: string } | null;
  existingFeedback: VolunteerFeedbackRecord | null;
}

export interface AdminFeedbackOverview {
  summary: {
    totalResponses: number;
    averageRating: number;
  };
  projectRatings: Array<{
    projectId: string;
    projectTitle: string;
    category: string;
    responseCount: number;
    averageRating: number;
  }>;
  completedProjects: Array<{
    id: string;
    title: string;
    category: string;
  }>;
  entries: VolunteerFeedbackRecord[];
}

export interface VolunteerCertificateRecord {
  id: string;
  certificateCode: string;
  volunteerId: string;
  projectId: string;
  volunteerName: string;
  projectTitle: string;
  contributionSummary: string;
  projectCompletionDate: string;
  issuedAt: string;
  signatoryName: string;
  status: CertificateStatus;
  revokedAt: string | null;
  revokeReason: string | null;
  project?: {
    id: string;
    title: string;
    category: string;
    status: ProjectStatus;
  };
  volunteer?: { id: string; email: string };
  issuer?: { id: string; email: string };
}

export interface EligibleUnissuedCertificateItem {
  assignmentId: string;
  volunteerId: string;
  volunteerName: string;
  volunteerEmail: string;
  projectId: string;
  projectTitle: string;
  projectCategory: string;
  completionDate: string | null;
}

export interface PublicCertificateVerification {
  found: boolean;
  certificate: {
    certificateCode: string;
    volunteerName: string;
    projectTitle: string;
    issuedAt: string;
    status: CertificateStatus;
    revokedAt: string | null;
  } | null;
}

export interface TrendPoint {
  month: string;
  count: number;
}

export interface LabelCount {
  label: string;
  count: number;
}

export interface AdminAnalyticsData {
  filterOptions: {
    projects: Array<{
      id: string;
      title: string;
      category: string;
      status: ProjectStatus;
    }>;
    categories: string[];
  };
  volunteers: {
    totalRegistered: number;
    activeVolunteers: number;
    completedProjectParticipants: number;
    registrationTrend: TrendPoint[];
    topSkills: LabelCount[];
    topInterests: LabelCount[];
  };
  projects: {
    total: number;
    byStatus: Record<ProjectStatus, number>;
    completionTrend: TrendPoint[];
    participationByProject: LabelCount[];
  };
  applications: {
    total: number;
    byStatus: Record<ApplicationStatus, number>;
    approvalTrend: TrendPoint[];
  };
  contributions: {
    total: number;
    byProject: LabelCount[];
  };
  feedback: {
    totalResponses: number;
    averageRating: number;
  };
}
