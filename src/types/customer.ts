export type CustomerStatus = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Won' | 'Lost';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type CreateCustomerInput = Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateCustomerInput = Partial<CreateCustomerInput>;

export interface AISummaryResult {
  summary: string;
  sentiment: 'Positive' | 'Neutral' | 'Needs Attention' | 'High Value';
  keyPoints: string[];
  recommendedNextActions: string[];
  dealHealthScore: number; // 0 - 100
  generatedAt: string;
}

export interface CustomerFilterParams {
  search?: string;
  status?: CustomerStatus | 'All';
  sortBy?: 'createdAt' | 'updatedAt' | 'firstName' | 'lastName' | 'company' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string[]>;
  message?: string;
}
