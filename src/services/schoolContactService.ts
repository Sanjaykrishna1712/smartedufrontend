// services/schoolContactService.ts
interface SchoolContact {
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
  website: string;
  message: string;
  preferred_contact: string;
  timeline: string;
  grades: string[];
  interests: string[];
  is_approved: boolean;
  status: string;
  is_active: boolean;
  source: string;
  created_at: string;
  updated_at: string;
  admin_notes?: string;
  priority_level?: 'low' | 'normal' | 'high' | 'urgent';
  review_notes?: string;
  admin_assigned_to?: string;
  demo_date?: string;
  follow_up_date?: string;
  accepted_plan?: string;
  rejection_reason?: string;
}

export const SchoolContactService = {
  // Get all school contacts with optional filters
  async getSchoolContacts(filters?: {
    is_approved?: boolean;
    status?: string;
    priority_level?: string;
  }): Promise<SchoolContact[]> {
    try {
      let url = 'https://smartedubackend-1.onrender.com/api/school-contacts';
      
      // Build query parameters
      const params = new URLSearchParams();
      if (filters?.is_approved !== undefined) params.append('is_approved', filters.is_approved.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.priority_level) params.append('priority_level', filters.priority_level);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching school contacts:', error);
      throw error;
    }
  },

  // Update school contact status
  async updateSchoolContactStatus(
    contactId: string, 
    updates: {
      is_approved?: boolean;
      admin_notes?: string;
      priority_level?: string;
      review_notes?: string;
      admin_assigned_to?: string;
      demo_date?: string;
      follow_up_date?: string;
      accepted_plan?: string;
      rejection_reason?: string;
      status?: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`https://smartedubackend-1.onrender.com/api/school-contacts/${contactId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update contact');
      }

      return { success: true };
    } catch (error: any) {
      console.error('Error updating school contact:', error);
      return { 
        success: false, 
        error: error.message || 'Failed to update contact' 
      };
    }
  },

  // Generate a random password for new institution
  generatePassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
};