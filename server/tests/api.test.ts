/**
 * API Test Suite for AI Customer & Lead Management Dashboard
 * Run with: npm test (or tsx server/tests/api.test.ts)
 */

import http from 'http';
import express from 'express';
import { customerRouter } from '../routes/customerRoutes.ts';
import { CustomerRepository } from '../db/customerRepo.ts';

const app = express();
app.use(express.json());
app.use('/api', customerRouter);

let server: http.Server;
let baseUrl: string;

// Helper to make JSON HTTP requests
async function request(
  method: string,
  path: string,
  body?: any
): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const data = body ? JSON.stringify(body) : undefined;

    const req = http.request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let rawData = '';
        res.on('data', (chunk) => (rawData += chunk));
        res.on('end', () => {
          try {
            const parsed = rawData ? JSON.parse(rawData) : {};
            resolve({ status: res.statusCode || 500, body: parsed });
          } catch (e) {
            resolve({ status: res.statusCode || 500, body: rawData });
          }
        });
      }
    );

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }
  console.log(`  ✓ ${message}`);
}

async function runTests() {
  console.log('\n========================================');
  console.log('🚀 Starting Customer & Lead API Test Suite');
  console.log('========================================\n');

  // Start temporary test server on random open port
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });

  let createdCustomerId = '';

  try {
    // 1. Health Check
    console.log('1. Testing Health Endpoint:');
    const health = await request('GET', '/api/health');
    assert(health.status === 200, 'GET /api/health returns 200 OK');
    assert(health.body.status === 'healthy', 'Health status is "healthy"');

    // 2. Fetch Customers List
    console.log('\n2. Testing Customer Retrieval (GET /api/customers):');
    const listRes = await request('GET', '/api/customers');
    assert(listRes.status === 200, 'GET /api/customers returns 200 OK');
    assert(Array.isArray(listRes.body.data), 'Returns customer data array');
    assert(listRes.body.count > 0, `Initial seed customers present (count: ${listRes.body.count})`);

    // 3. Search & Filter
    console.log('\n3. Testing Search & Status Filters:');
    const searchRes = await request('GET', '/api/customers?search=Apex');
    assert(searchRes.status === 200, 'Search by keyword returns 200');
    assert(
      searchRes.body.data.some((c: any) => c.company.includes('Apex')),
      'Filter correctly matches company name'
    );

    const filterRes = await request('GET', '/api/customers?status=Won');
    assert(filterRes.status === 200, 'Status filter returns 200');
    assert(
      filterRes.body.data.every((c: any) => c.status === 'Won'),
      'All filtered results have status "Won"'
    );

    // 4. Create Customer (Valid Input)
    console.log('\n4. Testing Customer Creation (POST /api/customers):');
    const newCustomer = {
      firstName: 'Samantha',
      lastName: 'Reed',
      email: 'samantha.reed@quantumai.dev',
      phone: '+1 (650) 555-0199',
      company: 'QuantumAI Systems',
      status: 'Qualified',
      notes: 'Evaluating cloud deployment and AI summarization features for 50 users. Budget $35k.',
    };

    const createRes = await request('POST', '/api/customers', newCustomer);
    assert(createRes.status === 201, 'POST /api/customers returns 201 Created');
    assert(createRes.body.data.firstName === 'Samantha', 'Customer firstName matches');
    assert(createRes.body.data.email === 'samantha.reed@quantumai.dev', 'Customer email matches');
    assert(Boolean(createRes.body.data.id), 'Generated ID is present');
    createdCustomerId = createRes.body.data.id;

    // 5. Create Customer (Invalid Input Handling)
    console.log('\n5. Testing Input Validation (Invalid Payloads):');
    const invalidCustomer = {
      firstName: '',
      lastName: 'Reed',
      email: 'not-a-valid-email',
      company: '',
    };
    const invalidRes = await request('POST', '/api/customers', invalidCustomer);
    assert(invalidRes.status === 400, 'POST with invalid input returns 400 Bad Request');
    assert(Boolean(invalidRes.body.details), 'Validation details map is returned');
    assert(Boolean(invalidRes.body.details.email), 'Error identifies invalid email format');
    assert(Boolean(invalidRes.body.details.firstName), 'Error identifies missing firstName');

    // 6. Get Customer By ID
    console.log('\n6. Testing Customer Detail Fetch (GET /api/customers/:id):');
    const detailRes = await request('GET', `/api/customers/${createdCustomerId}`);
    assert(detailRes.status === 200, 'GET /api/customers/:id returns 200 OK');
    assert(detailRes.body.data.id === createdCustomerId, 'Retrieved customer ID matches requested');

    const notFoundRes = await request('GET', '/api/customers/non_existent_id_9999');
    assert(notFoundRes.status === 404, 'Non-existent customer ID returns 404 Not Found');

    // 7. Update Customer
    console.log('\n7. Testing Customer Update (PUT /api/customers/:id):');
    const updatePayload = {
      company: 'QuantumAI Global Corp',
      status: 'Proposal',
      notes: 'Contract proposal sent to legal for review.',
    };
    const updateRes = await request('PUT', `/api/customers/${createdCustomerId}`, updatePayload);
    assert(updateRes.status === 200, 'PUT /api/customers/:id returns 200 OK');
    assert(updateRes.body.data.company === 'QuantumAI Global Corp', 'Company updated successfully');
    assert(updateRes.body.data.status === 'Proposal', 'Status updated to Proposal');

    // 8. AI Lead Summary Endpoint
    console.log('\n8. Testing AI Lead Summary (POST /api/customers/:id/summary):');
    const summaryRes = await request('POST', `/api/customers/${createdCustomerId}/summary`);
    assert(summaryRes.status === 200, 'POST /api/customers/:id/summary returns 200 OK');
    assert(typeof summaryRes.body.data.summary === 'string', 'AI summary is string');
    assert(Array.isArray(summaryRes.body.data.keyPoints), 'keyPoints is an array');
    assert(Array.isArray(summaryRes.body.data.recommendedNextActions), 'recommendedNextActions is an array');
    assert(typeof summaryRes.body.data.dealHealthScore === 'number', 'dealHealthScore is a number');
    assert(
      summaryRes.body.data.dealHealthScore >= 0 && summaryRes.body.data.dealHealthScore <= 100,
      'dealHealthScore is within 0-100 bounds'
    );

    // 9. Delete Customer
    console.log('\n9. Testing Customer Deletion (DELETE /api/customers/:id):');
    const deleteRes = await request('DELETE', `/api/customers/${createdCustomerId}`);
    assert(deleteRes.status === 200, 'DELETE /api/customers/:id returns 200 OK');

    const verifyDeleted = await request('GET', `/api/customers/${createdCustomerId}`);
    assert(verifyDeleted.status === 404, 'Deleted customer is no longer found (404)');

    console.log('\n========================================');
    console.log('✅ ALL API & CRUD TESTS PASSED SUCCESSFULLY!');
    console.log('========================================\n');
  } catch (error) {
    console.error('\n❌ Test Suite Failed:', error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runTests();
