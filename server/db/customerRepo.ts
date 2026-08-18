import { Customer, CustomerStatus, CustomerFilterParams } from '../../src/types/customer.ts';
import { getPostgresPool } from './postgres.ts';
import { CreateCustomerDTO, UpdateCustomerDTO } from '../validators/customerValidator.ts';
import crypto from 'crypto';

// Initial sample customer leads with rich CRM context for AI summarization
const initialSeedCustomers: Customer[] = [
  {
    id: 'cust_01jm9x7a11',
    firstName: 'Sarah',
    lastName: 'Chen',
    email: 'sarah.chen@apextechnologies.io',
    phone: '+1 (415) 555-0182',
    company: 'Apex Technologies',
    status: 'Qualified',
    notes: 'CTO evaluating AI automation solutions for a team of 180 engineers. Had 45-minute discovery call on Monday. High interest in custom LLM pipelines, security audit compliance, and SOC2 certification. Target budget $60,000/year. Next step is technical architecture review with security committee.',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'cust_01jm9x7a22',
    firstName: 'Marcus',
    lastName: 'Vance',
    email: 'marcus.vance@nordiclogistics.com',
    phone: '+44 20 7946 0912',
    company: 'Nordic Logistics Global',
    status: 'Proposal',
    notes: 'VP of Supply Chain operations. Sent formal proposal for 350-seat rollout across 4 European fulfillment centers. Main pain point is delivery route bottlenecks and dispatch response lag. Budget authorized by CFO ($95,000). Awaiting contract sign-off by end of month.',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'cust_01jm9x7a33',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.r@biovanguard.org',
    phone: '+1 (617) 555-0149',
    company: 'BioVanguard Labs',
    status: 'Won',
    notes: 'Head of Clinical Research Informatics. Signed multi-year enterprise agreement ($120,000 ARR). Onboarding kick-off scheduled with customer success team next Tuesday. Key champions are Elena and Dr. Paul Miller.',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'cust_01jm9x7a44',
    firstName: 'David',
    lastName: 'Kim',
    email: 'david.kim@zenithfintech.co',
    phone: '+1 (212) 555-0198',
    company: 'Zenith Financial Tech',
    status: 'Contacted',
    notes: 'Inbound inquiry from webinar on real-time transaction intelligence. Scheduled introductory call for next Thursday. Expressed curiosity around latency benchmarks and webhook integrations.',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'cust_01jm9x7a55',
    firstName: 'Amara',
    lastName: 'Okafor',
    email: 'amara@solargreenenergy.com',
    phone: '+1 (512) 555-0134',
    company: 'SolarGreen Dynamics',
    status: 'New',
    notes: 'Website lead form submission. Interested in enterprise CRM analytics and lead scoring dashboards. Company recently closed Series B funding ($28M) and is expanding sales team from 10 to 45 reps.',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'cust_01jm9x7a66',
    firstName: 'Julian',
    lastName: 'Bisset',
    email: 'julian.b@alpinemedia.fr',
    phone: '+33 1 42 68 55 00',
    company: 'Alpine Digital Media',
    status: 'Lost',
    notes: 'Director of Growth. Decided to postpone vendor selection until Q3 due to internal team restructuring. Keep in touch with quarterly product updates.',
    createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
];

// In-memory persistent state (synchronized fallback)
let memoryCustomers: Customer[] = [...initialSeedCustomers];

function generateId(): string {
  return 'cust_' + crypto.randomBytes(6).toString('hex');
}

export class CustomerRepository {
  /**
   * Initialize table if running with PostgreSQL
   */
  static async initPostgresTable(): Promise<void> {
    const pool = getPostgresPool();
    if (!pool) return;

    try {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS customers (
            id VARCHAR(64) PRIMARY KEY,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            email VARCHAR(255) NOT NULL,
            phone VARCHAR(50) DEFAULT '',
            company VARCHAR(150) NOT NULL,
            status VARCHAR(50) NOT NULL DEFAULT 'New',
            notes TEXT DEFAULT '',
            created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
          );
          CREATE INDEX IF NOT EXISTS idx_customers_email ON customers (email);
          CREATE INDEX IF NOT EXISTS idx_customers_company ON customers (company);
          CREATE INDEX IF NOT EXISTS idx_customers_status ON customers (status);
        `);

        // Check if customers table is empty, seed if so
        const countRes = await client.query('SELECT COUNT(*) FROM customers');
        if (parseInt(countRes.rows[0].count, 10) === 0) {
          for (const c of initialSeedCustomers) {
            await client.query(
              `INSERT INTO customers (id, first_name, last_name, email, phone, company, status, notes, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
              [c.id, c.firstName, c.lastName, c.email, c.phone, c.company, c.status, c.notes, c.createdAt, c.updatedAt]
            );
          }
          console.log('PostgreSQL seeded with initial customer leads');
        }
      } finally {
        client.release();
      }
    } catch (err) {
      console.warn('PostgreSQL table init skipped (using fallback):', (err as Error).message);
    }
  }

  /**
   * Find all customers matching search & filter criteria
   */
  static async findAll(params: CustomerFilterParams = {}): Promise<Customer[]> {
    const pool = getPostgresPool();

    if (pool) {
      try {
        const conditions: string[] = [];
        const values: any[] = [];
        let index = 1;

        if (params.search && params.search.trim()) {
          const searchPattern = `%${params.search.trim().toLowerCase()}%`;
          conditions.push(`(
            LOWER(first_name) LIKE $${index} OR
            LOWER(last_name) LIKE $${index} OR
            LOWER(email) LIKE $${index} OR
            LOWER(company) LIKE $${index} OR
            LOWER(notes) LIKE $${index}
          )`);
          values.push(searchPattern);
          index++;
        }

        if (params.status && params.status !== 'All') {
          conditions.push(`status = $${index}`);
          values.push(params.status);
          index++;
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const sortCol = params.sortBy === 'company' ? 'company'
          : params.sortBy === 'firstName' ? 'first_name'
          : params.sortBy === 'lastName' ? 'last_name'
          : params.sortBy === 'status' ? 'status'
          : params.sortBy === 'updatedAt' ? 'updated_at'
          : 'created_at';
        const sortDir = params.sortOrder === 'asc' ? 'ASC' : 'DESC';

        const sql = `SELECT 
          id,
          first_name as "firstName",
          last_name as "lastName",
          email,
          phone,
          company,
          status,
          notes,
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM customers ${whereClause} ORDER BY ${sortCol} ${sortDir}`;

        const res = await pool.query(sql, values);
        return res.rows.map(row => ({
          ...row,
          createdAt: new Date(row.createdAt).toISOString(),
          updatedAt: new Date(row.updatedAt).toISOString(),
        }));
      } catch (err) {
        console.warn('PostgreSQL findAll failed, falling back to memory:', (err as Error).message);
      }
    }

    // Memory Store Implementation
    let result = [...memoryCustomers];

    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.firstName.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.notes.toLowerCase().includes(q)
      );
    }

    if (params.status && params.status !== 'All') {
      result = result.filter((c) => c.status === params.status);
    }

    const sortField = params.sortBy || 'createdAt';
    const sortDir = params.sortOrder === 'asc' ? 1 : -1;

    result.sort((a, b) => {
      const valA = (a as any)[sortField] || '';
      const valB = (b as any)[sortField] || '';
      if (valA < valB) return -1 * sortDir;
      if (valA > valB) return 1 * sortDir;
      return 0;
    });

    return result;
  }

  /**
   * Find single customer by ID
   */
  static async findById(id: string): Promise<Customer | null> {
    const pool = getPostgresPool();
    if (pool) {
      try {
        const sql = `SELECT 
          id,
          first_name as "firstName",
          last_name as "lastName",
          email,
          phone,
          company,
          status,
          notes,
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM customers WHERE id = $1`;
        const res = await pool.query(sql, [id]);
        if (res.rows.length === 0) return null;
        const row = res.rows[0];
        return {
          ...row,
          createdAt: new Date(row.createdAt).toISOString(),
          updatedAt: new Date(row.updatedAt).toISOString(),
        };
      } catch (err) {
        console.warn('PostgreSQL findById failed, falling back to memory:', (err as Error).message);
      }
    }

    const found = memoryCustomers.find((c) => c.id === id);
    return found ? { ...found } : null;
  }

  /**
   * Create new customer
   */
  static async create(data: CreateCustomerDTO): Promise<Customer> {
    const now = new Date().toISOString();
    const newCustomer: Customer = {
      id: generateId(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email.toLowerCase(),
      phone: data.phone || '',
      company: data.company,
      status: (data.status as CustomerStatus) || 'New',
      notes: data.notes || '',
      createdAt: now,
      updatedAt: now,
    };

    const pool = getPostgresPool();
    if (pool) {
      try {
        const sql = `INSERT INTO customers (
          id, first_name, last_name, email, phone, company, status, notes, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING 
          id, first_name as "firstName", last_name as "lastName", email, phone, company, status, notes,
          created_at as "createdAt", updated_at as "updatedAt"`;
        const res = await pool.query(sql, [
          newCustomer.id,
          newCustomer.firstName,
          newCustomer.lastName,
          newCustomer.email,
          newCustomer.phone,
          newCustomer.company,
          newCustomer.status,
          newCustomer.notes,
          newCustomer.createdAt,
          newCustomer.updatedAt,
        ]);
        const row = res.rows[0];
        const saved: Customer = {
          ...row,
          createdAt: new Date(row.createdAt).toISOString(),
          updatedAt: new Date(row.updatedAt).toISOString(),
        };
        // also sync memory
        memoryCustomers.unshift(saved);
        return saved;
      } catch (err) {
        console.warn('PostgreSQL create failed, falling back to memory:', (err as Error).message);
      }
    }

    memoryCustomers.unshift(newCustomer);
    return newCustomer;
  }

  /**
   * Update existing customer
   */
  static async update(id: string, data: UpdateCustomerDTO): Promise<Customer | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const updatedCustomer: Customer = {
      ...existing,
      firstName: data.firstName !== undefined ? data.firstName : existing.firstName,
      lastName: data.lastName !== undefined ? data.lastName : existing.lastName,
      email: data.email !== undefined ? data.email.toLowerCase() : existing.email,
      phone: data.phone !== undefined ? data.phone : existing.phone,
      company: data.company !== undefined ? data.company : existing.company,
      status: (data.status as CustomerStatus) !== undefined ? (data.status as CustomerStatus) : existing.status,
      notes: data.notes !== undefined ? data.notes : existing.notes,
      updatedAt: now,
    };

    const pool = getPostgresPool();
    if (pool) {
      try {
        const sql = `UPDATE customers SET
          first_name = $1,
          last_name = $2,
          email = $3,
          phone = $4,
          company = $5,
          status = $6,
          notes = $7,
          updated_at = $8
        WHERE id = $9
        RETURNING 
          id, first_name as "firstName", last_name as "lastName", email, phone, company, status, notes,
          created_at as "createdAt", updated_at as "updatedAt"`;
        const res = await pool.query(sql, [
          updatedCustomer.firstName,
          updatedCustomer.lastName,
          updatedCustomer.email,
          updatedCustomer.phone,
          updatedCustomer.company,
          updatedCustomer.status,
          updatedCustomer.notes,
          updatedCustomer.updatedAt,
          id,
        ]);
        if (res.rows.length > 0) {
          const row = res.rows[0];
          const saved: Customer = {
            ...row,
            createdAt: new Date(row.createdAt).toISOString(),
            updatedAt: new Date(row.updatedAt).toISOString(),
          };
          const memIdx = memoryCustomers.findIndex((c) => c.id === id);
          if (memIdx !== -1) memoryCustomers[memIdx] = saved;
          return saved;
        }
      } catch (err) {
        console.warn('PostgreSQL update failed, falling back to memory:', (err as Error).message);
      }
    }

    const memIdx = memoryCustomers.findIndex((c) => c.id === id);
    if (memIdx !== -1) {
      memoryCustomers[memIdx] = updatedCustomer;
      return updatedCustomer;
    }

    return null;
  }

  /**
   * Delete customer by ID
   */
  static async delete(id: string): Promise<boolean> {
    const pool = getPostgresPool();
    let deletedFromPg = false;

    if (pool) {
      try {
        const sql = `DELETE FROM customers WHERE id = $1`;
        const res = await pool.query(sql, [id]);
        deletedFromPg = (res.rowCount ?? 0) > 0;
      } catch (err) {
        console.warn('PostgreSQL delete failed, falling back to memory:', (err as Error).message);
      }
    }

    const initialLen = memoryCustomers.length;
    memoryCustomers = memoryCustomers.filter((c) => c.id !== id);
    const deletedFromMem = memoryCustomers.length < initialLen;

    return deletedFromPg || deletedFromMem;
  }

  /**
   * Reset data to initial seed set
   */
  static async resetSeed(): Promise<Customer[]> {
    memoryCustomers = [...initialSeedCustomers];
    const pool = getPostgresPool();
    if (pool) {
      try {
        await pool.query('TRUNCATE TABLE customers');
        for (const c of initialSeedCustomers) {
          await pool.query(
            `INSERT INTO customers (id, first_name, last_name, email, phone, company, status, notes, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [c.id, c.firstName, c.lastName, c.email, c.phone, c.company, c.status, c.notes, c.createdAt, c.updatedAt]
          );
        }
      } catch (err) {
        console.warn('Failed to reset PostgreSQL seed:', (err as Error).message);
      }
    }
    return [...memoryCustomers];
  }
}
