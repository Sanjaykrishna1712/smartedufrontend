// src/types/school.ts

// src/types/school.ts
export interface SchoolContact {
  id: string;
  school_name: string;
  principal_name: string;
  email: string;
  phone: string;
  school_type: string;
  student_count: string;
  address: string;
  city: string;
  state: string;
  country: string;
  website?: string;
  message?: string;
  preferred_contact: string;
  timeline: string;
  is_approved: boolean; // Changed from review_status
  review_notes?: string;
  admin_notes?: string;
  admin_assigned_to?: string;
  priority_level: string;
  reviewed_at?: Date;
  review_started_at?: Date;
  response_sent_at?: Date;
  accepted_plan?: string;
  proposal_sent?: boolean;
  demo_scheduled?: boolean;
  demo_date?: Date;
  rejection_reason?: string;
  follow_up_date?: Date;
  communication_count: number;
  last_communication_at?: Date;
  created_at: Date;
  updated_at?: Date;
  ip_address?: string;
  user_agent?: string;
  source: string;
  grades: string[];
  interests: string[];
  password_hash?: string;
  password_initial?: boolean;
  password_changed_at?: Date;
  user_id?: string;
  reset_link_sent?: boolean;
  reset_link_expires?: Date;
  processed_at?: Date;
  processed_by?: string;
  assigned_password?: string;
}
export interface InstitutionRequest {
  id: string;
  institutionName: string;
  principalName: string;
  email: string;
  phone: string;

  type: 'registration' | 'upgrade' | 'support' | 'customization';
  status: 'pending' | 'under_review' | 'accepted' | 'rejected' | 'follow_up' | 'completed';

  submittedBy: string;
  submittedDate: Date;
  details: string;

  adminNotes?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';

  address?: string;
  city?: string;
  country?: string;

  studentCount?: string;
  schoolType?: string;
  timeline?: string;

  reviewNotes?: string;
  adminAssignedTo?: string;

  demoDate?: Date;
  followUpDate?: Date;

  acceptedPlan?: string;
  rejectionReason?: string;
}
