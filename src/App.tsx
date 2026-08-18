/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Customer, CustomerStatus, CreateCustomerInput, AISummaryResult } from './types/customer.ts';
import { api, ApiError } from './services/api.ts';
import { Header } from './components/Header.tsx';
import { StatsOverview } from './components/StatsOverview.tsx';
import { CustomerFilters } from './components/CustomerFilters.tsx';
import { CustomerTable } from './components/CustomerTable.tsx';
import { CustomerCard } from './components/CustomerCard.tsx';
import { CustomerDetailModal } from './components/CustomerDetailModal.tsx';
import { CustomerFormModal } from './components/CustomerFormModal.tsx';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog.tsx';
import { EmptyState } from './components/EmptyState.tsx';
import { ToastContainer, ToastMessage } from './components/Toast.tsx';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  // Main Data States
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter and view states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Modal and Dialog States
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Summary cache (customerId -> AISummaryResult)
  const [summaryCache, setSummaryCache] = useState<Record<string, AISummaryResult>>({});

  // System status
  const [healthInfo, setHealthInfo] = useState<{
    database?: { isPostgres: boolean; message: string };
    aiService?: { configured: boolean; model: string };
  }>({});

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch Health on mount
  useEffect(() => {
    api.getHealth()
      .then((data) => {
        setHealthInfo({
          database: data.database,
          aiService: data.aiService,
        });
      })
      .catch(() => {
        // Non-blocking
      });
  }, []);

  // Fetch customers from REST API
  const loadCustomers = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      const data = await api.getCustomers({
        search: searchTerm,
        status: statusFilter,
        sortBy: sortBy as any,
        sortOrder,
      });
      setCustomers(data);
    } catch (err: any) {
      console.error('Failed to load customers:', err);
      setError(err.message || 'Unable to connect to the customer API server.');
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [searchTerm, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(true);
    }, 150);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  // Compute status counts for filter pills
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: customers.length };
    for (const c of customers) {
      counts[c.status] = (counts[c.status] || 0) + 1;
    }
    return counts;
  }, [customers]);

  // Open Details Modal & optionally pre-generate AI summary
  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDetailModalOpen(true);
  };

  // Quick AI Summary button click handler
  const handleAISummaryClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDetailModalOpen(true);
  };

  // Open Add modal
  const handleOpenAdd = () => {
    setCustomerToEdit(null);
    setFormModalOpen(true);
  };

  // Open Edit modal
  const handleOpenEdit = (customer: Customer) => {
    setCustomerToEdit(customer);
    setFormModalOpen(true);
  };

  // Open Delete dialog
  const handleOpenDelete = (customer: Customer) => {
    setCustomerToDelete(customer);
    setDeleteModalOpen(true);
  };

  // Create or Update handler
  const handleFormSubmit = async (input: CreateCustomerInput) => {
    setIsSaving(true);
    try {
      if (customerToEdit) {
        const updated = await api.updateCustomer(customerToEdit.id, input);
        addToast('success', 'Customer Updated', `${updated.firstName} ${updated.lastName} was updated successfully.`);
        // Update local list & selected modal customer if open
        setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        if (selectedCustomer?.id === updated.id) {
          setSelectedCustomer(updated);
        }
      } else {
        const created = await api.createCustomer(input);
        addToast('success', 'Customer Created', `${created.firstName} ${created.lastName} was added to pipeline.`);
        setCustomers((prev) => [created, ...prev]);
      }
      setFormModalOpen(false);
    } catch (err: any) {
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Customer handler
  const handleDeleteConfirm = async () => {
    if (!customerToDelete) return;
    setIsDeleting(true);
    try {
      await api.deleteCustomer(customerToDelete.id);
      addToast('success', 'Lead Deleted', `${customerToDelete.firstName} ${customerToDelete.lastName} was removed.`);
      setCustomers((prev) => prev.filter((c) => c.id !== customerToDelete.id));
      if (selectedCustomer?.id === customerToDelete.id) {
        setIsDetailModalOpen(false);
        setSelectedCustomer(null);
      }
      setDeleteModalOpen(false);
      setCustomerToDelete(null);
    } catch (err: any) {
      addToast('error', 'Deletion Failed', err.message || 'Could not delete customer.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Reset Demo Data
  const handleResetSeed = async () => {
    setIsLoading(true);
    try {
      const freshData = await api.resetSeed();
      setCustomers(freshData);
      setSummaryCache({});
      addToast('success', 'Demo Leads Loaded', 'Pipeline reset to default sample dataset.');
    } catch (err: any) {
      addToast('error', 'Reset Failed', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSummaryGenerated = (customerId: string, summary: AISummaryResult) => {
    setSummaryCache((prev) => ({ ...prev, [customerId]: summary }));
  };

  const isFiltered = Boolean(searchTerm.trim() || statusFilter !== 'All');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      
      {/* Top Navigation Bar */}
      <Header
        onAddClick={handleOpenAdd}
        onRefreshClick={() => loadCustomers(true)}
        onResetSeedClick={handleResetSeed}
        isLoading={isLoading}
        dbInfo={healthInfo.database}
        aiInfo={healthInfo.aiService}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Pipeline Metrics Overview */}
        <StatsOverview
          customers={customers}
          selectedStatus={statusFilter}
          onStatusSelect={(s) => setStatusFilter(s)}
        />

        {/* Filters, Search, and Stage Tabs */}
        <CustomerFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          sortOrder={sortOrder}
          onSortOrderToggle={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          statusCounts={statusCounts}
        />

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Error Communicating with Server</p>
                <p className="text-xs text-red-700 mt-0.5">{error}</p>
              </div>
            </div>
            <button
              onClick={() => loadCustomers(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-red-300 text-red-700 hover:bg-red-100 transition-colors shadow-2xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && customers.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="h-5 bg-slate-200 rounded-md w-48 animate-pulse" />
              <div className="h-5 bg-slate-200 rounded-md w-24 animate-pulse" />
            </div>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-slate-50 rounded-lg animate-pulse flex items-center px-4 justify-between border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-slate-200" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-32" />
                    <div className="h-2.5 bg-slate-200 rounded w-24" />
                  </div>
                </div>
                <div className="h-6 bg-slate-200 rounded-md w-20" />
              </div>
            ))}
          </div>
        ) : customers.length === 0 ? (
          <EmptyState
            isFiltered={isFiltered}
            onClearFilters={() => {
              setSearchTerm('');
              setStatusFilter('All');
            }}
            onAddCustomer={handleOpenAdd}
            onResetSeed={handleResetSeed}
          />
        ) : viewMode === 'table' ? (
          <CustomerTable
            customers={customers}
            onView={handleViewCustomer}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
            onAISummary={handleAISummaryClick}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onView={handleViewCustomer}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
                onAISummary={handleAISummaryClick}
              />
            ))}
          </div>
        )}

      </main>

      {/* Customer Details Drawer / Modal */}
      <CustomerDetailModal
        customer={selectedCustomer}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onEdit={(customer) => {
          setIsDetailModalOpen(false);
          handleOpenEdit(customer);
        }}
        onDelete={(customer) => {
          handleOpenDelete(customer);
        }}
        initialSummary={selectedCustomer ? summaryCache[selectedCustomer.id] : null}
        onSummaryGenerated={handleSummaryGenerated}
      />

      {/* Add / Edit Customer Modal */}
      <CustomerFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleFormSubmit}
        customerToEdit={customerToEdit}
        isSaving={isSaving}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={deleteModalOpen}
        customer={customerToDelete}
        onClose={() => {
          setDeleteModalOpen(false);
          setCustomerToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Simple Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>LeadFlow AI • Clean Minimalism Architecture</span>
          <span className="text-slate-400">PostgreSQL Schema • REST API • Gemini 3.7 Intelligence</span>
        </div>
      </footer>

    </div>
  );
}
