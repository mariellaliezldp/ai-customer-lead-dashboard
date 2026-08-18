import {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
  AISummaryResult,
  CustomerFilterParams,
} from '../types/customer.ts';

const API_BASE = '/api';

export class ApiError extends Error {
  details?: Record<string, string[]>;
  status?: number;

  constructor(message: string, status?: number, details?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  let json: any = {};
  try {
    json = await res.json();
  } catch (e) {
    throw new ApiError(`Server returned status ${res.status}`, res.status);
  }

  if (!res.ok || json.success === false) {
    const errorMsg = json.error || json.message || `Request failed with status ${res.status}`;
    throw new ApiError(errorMsg, res.status, json.details);
  }

  return json.data !== undefined ? json.data : json;
}

export const api = {
  /**
   * Fetch customers with optional search & filter parameters
   */
  async getCustomers(params: CustomerFilterParams = {}): Promise<Customer[]> {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status && params.status !== 'All') query.append('status', params.status);
    if (params.sortBy) query.append('sortBy', params.sortBy);
    if (params.sortOrder) query.append('sortOrder', params.sortOrder);

    const queryString = query.toString();
    const url = `${API_BASE}/customers${queryString ? `?${queryString}` : ''}`;
    const res = await fetch(url);
    return handleResponse<Customer[]>(res);
  },

  /**
   * Fetch single customer by ID
   */
  async getCustomerById(id: string): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customers/${id}`);
    return handleResponse<Customer>(res);
  },

  /**
   * Create new customer lead
   */
  async createCustomer(input: CreateCustomerInput): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    return handleResponse<Customer>(res);
  },

  /**
   * Update existing customer
   */
  async updateCustomer(id: string, input: UpdateCustomerInput): Promise<Customer> {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    return handleResponse<Customer>(res);
  },

  /**
   * Delete customer by ID
   */
  async deleteCustomer(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'DELETE',
    });
    await handleResponse<{ success: boolean; message: string }>(res);
  },

  /**
   * Generate AI executive summary for a customer lead
   */
  async generateSummary(id: string): Promise<AISummaryResult> {
    const res = await fetch(`${API_BASE}/customers/${id}/summary`, {
      method: 'POST',
    });
    return handleResponse<AISummaryResult>(res);
  },

  /**
   * Reset to initial sample seed leads
   */
  async resetSeed(): Promise<Customer[]> {
    const res = await fetch(`${API_BASE}/seed`, {
      method: 'POST',
    });
    return handleResponse<Customer[]>(res);
  },

  /**
   * Fetch system health & database connection info
   */
  async getHealth(): Promise<{
    status: string;
    database: { isPostgres: boolean; message: string };
    aiService: { provider: string; model: string; configured: boolean };
  }> {
    const res = await fetch(`${API_BASE}/health`);
    return handleResponse(res);
  },
};
