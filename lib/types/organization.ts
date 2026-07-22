export type OrganizationStatus = 'active' | 'pending' | 'suspended' | 'provisioning';

export interface ImageData {
  file?: File;
  preview: string; // Base64 string or URL
  name: string;
  size: number;
  type: string;
  url?: string; // S3 URL after upload
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status: OrganizationStatus;
  admin: {
    name: string;
    email: string;
    phone?: string;
    status: 'active' | 'pending' | 'inactive';
    lastLogin?: string;
  };
  tenant: {
    subdomain: string;
    customDomain?: string;
    sslStatus: 'active' | 'pending' | 'failed';
  };
  branding: {
    logo?: ImageData;
    favicon?: ImageData;
    primaryColor: string;
    secondaryColor: string;
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    ogImage?: ImageData;
  };
  stats: {
    totalAgents: number;
    activeAgents: number;
    pendingInvites: number;
    storageUsed: number; // in GB
    storageQuota: number; // in GB
  };
  provisioning: {
    status: 'complete' | 'in-progress' | 'failed';
    steps: {
      infrastructure: boolean;
      database: boolean;
      ssl: boolean;
      templates: boolean;
    };
  };
  createdAt: string;
  updatedAt: string;
  tenant_id: string;
}

export interface WizardFormData {
  step1: {
    name: string;
    slug: string;
    description: string;
  };
  step2: {
    adminName: string;
    adminEmail: string;
    adminPhone: string;
    sendInvite: boolean;
    inviteExpiry: '30min' | '1hour' | '24hours';
  };
  step3: {
    logo: ImageData | string | null; // ImageData object or S3 URL string
    favicon: ImageData | string | null; // ImageData object or S3 URL string
    primaryColor: string;
    secondaryColor: string;
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    ogImage: ImageData | string | null; // ImageData object or S3 URL string
  };
  step4: {
    subdomainType: 'auto' | 'custom';
    resources: string[];
    agentProvisioning: 'manual' | 'bulk';
  };
  step5: {
    confirmed: boolean;
  };
}

export interface WizardDraft {
  timestamp: number;
  currentStep: number;
  formData: WizardFormData;
  expiresAt: number;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'pending' | 'inactive';
  lastActive?: string;
  invitedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  ipAddress: string;
  actionType: 'create' | 'update' | 'delete' | 'login' | 'invite' | 'suspend';
}
