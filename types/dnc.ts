export interface DNCEntry {
  id: string;
  organization_id?: string;
  consumer_first_name: string;
  consumer_last_name: string;
  phone_1: string;
  phone_2?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  email?: string | null;
  created_at?: string;
  updated_at?: string;
  status?: string;
  agent_id?: string;
  remarks?: string;
  removed_at?: string | null;
  removed_by?: string | null;
  created_by?: string;
  created_by_name?: string;
  created_by_email?: string;
  deactivation_request_status?: 'pending' | 'approved' | 'rejected' | null;
}
