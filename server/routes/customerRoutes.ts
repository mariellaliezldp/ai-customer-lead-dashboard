import { Router, Request, Response } from 'express';
import { CustomerRepository } from '../db/customerRepo.ts';
import { createCustomerSchema, updateCustomerSchema } from '../validators/customerValidator.ts';
import { generateCustomerSummary } from '../gemini.ts';
import { checkDatabaseConnection } from '../db/postgres.ts';
import { CustomerFilterParams, CustomerStatus } from '../../src/types/customer.ts';

export const customerRouter = Router();

// GET /api/health - Health check and system status
customerRouter.get('/health', async (req: Request, res: Response) => {
  try {
    const dbStatus = await checkDatabaseConnection();
    const hasAiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');

    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: dbStatus,
      aiService: {
        provider: 'Google Gemini',
        model: 'gemini-3.7-flash',
        configured: hasAiKey,
      },
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Health check failed' });
  }
});

// GET /api/customers - List & Search Customers
customerRouter.get('/customers', async (req: Request, res: Response) => {
  try {
    const { search, status, sortBy, sortOrder } = req.query;

    const filterParams: CustomerFilterParams = {
      search: typeof search === 'string' ? search : undefined,
      status: typeof status === 'string' ? (status as CustomerStatus | 'All') : undefined,
      sortBy: typeof sortBy === 'string' ? (sortBy as any) : 'createdAt',
      sortOrder: sortOrder === 'asc' ? 'asc' : 'desc',
    };

    const customers = await CustomerRepository.findAll(filterParams);

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve customers. Please try again later.',
    });
  }
});

// GET /api/customers/:id - Retrieve single customer
customerRouter.get('/customers/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const customer = await CustomerRepository.findById(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: `Customer with ID '${id}' was not found.`,
      });
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error(`Error fetching customer ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve customer details.',
    });
  }
});

// POST /api/customers - Create new customer
customerRouter.post('/customers', async (req: Request, res: Response) => {
  try {
    const validationResult = createCustomerSchema.safeParse(req.body);

    if (!validationResult.success) {
      const errorFormatted = validationResult.error.flatten().fieldErrors;
      return res.status(400).json({
        success: false,
        error: 'Validation failed. Please check the provided customer fields.',
        details: errorFormatted,
      });
    }

    const created = await CustomerRepository.create(validationResult.data);

    res.status(201).json({
      success: true,
      message: 'Customer created successfully.',
      data: created,
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create customer record.',
    });
  }
});

// PUT /api/customers/:id - Update existing customer
customerRouter.put('/customers/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if customer exists
    const existing = await CustomerRepository.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: `Customer with ID '${id}' was not found.`,
      });
    }

    const validationResult = updateCustomerSchema.safeParse(req.body);
    if (!validationResult.success) {
      const errorFormatted = validationResult.error.flatten().fieldErrors;
      return res.status(400).json({
        success: false,
        error: 'Validation failed. Please check the updated fields.',
        details: errorFormatted,
      });
    }

    const updated = await CustomerRepository.update(id, validationResult.data);

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully.',
      data: updated,
    });
  } catch (error) {
    console.error(`Error updating customer ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to update customer record.',
    });
  }
});

// DELETE /api/customers/:id - Delete customer
customerRouter.delete('/customers/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await CustomerRepository.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: `Customer with ID '${id}' was not found.`,
      });
    }

    const success = await CustomerRepository.delete(id);

    if (success) {
      res.status(200).json({
        success: true,
        message: `Customer '${existing.firstName} ${existing.lastName}' was deleted successfully.`,
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to delete customer record.',
      });
    }
  } catch (error) {
    console.error(`Error deleting customer ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete customer.',
    });
  }
});

// POST /api/customers/:id/summary - AI Executive Lead Summary
customerRouter.post('/customers/:id/summary', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const customer = await CustomerRepository.findById(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: `Customer with ID '${id}' was not found.`,
      });
    }

    const summary = await generateCustomerSummary(customer);

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error(`Error generating summary for customer ${req.params.id}:`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate AI customer summary.',
    });
  }
});

// POST /api/seed - Reset demo seed data
customerRouter.post('/seed', async (req: Request, res: Response) => {
  try {
    const data = await CustomerRepository.resetSeed();
    res.status(200).json({
      success: true,
      message: 'Demo customer leads reset successfully.',
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to reset seed data.',
    });
  }
});
