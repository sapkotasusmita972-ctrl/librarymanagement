import React, { useState, useMemo } from 'react';
import { Search, DollarSign, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';

export default function Fines() {
  const { fines, members, books, stats, markFinePaid } = useLibrary();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fines
      .map((f) => ({
        ...f,
        memberName: members.find((m) => m.id === f.memberId)?.name || f.memberId,
        bookTitle: books.find((b) => b.id === f.bookId)?.title || f.bookId,
      }))
      .filter((r) => {
        const matchesSearch =
          !q ||
          r.id.toLowerCase().includes(q) ||
          r.memberName.toLowerCase().includes(q) ||
          r.bookTitle.toLowerCase().includes(q);
        const matchesStatus = paymentFilter === 'All' || r.status === paymentFilter;
        return matchesSearch && matchesStatus;
      });
  }, [fines, members, books, search, paymentFilter]);

  const handlePay = (fine) => {
    markFinePaid(fine.id);
    showToast({
      type: 'success',
      title: 'Fine Paid',
      message: `Recorded $${Number(fine.amount).toFixed(2)} payment for ${fine.memberName}.`,
    });
  };

  const columns = [
    { key: 'id', label: 'Fine ID', sortable: true },
    { key: 'memberName', label: 'Member Name', sortable: true },
    { key: 'bookTitle', label: 'Book Title', sortable: true },
    { key: 'overdueDays', label: 'Overdue Days', sortable: true, render: (r) => `${r.overdueDays} days` },
    {
      key: 'dailyRate',
      label: 'Daily Rate',
      render: (r) => `$${Number(r.dailyRate).toFixed(2)}`,
    },
    {
      key: 'amount',
      label: 'Total Fine',
      sortable: true,
      render: (r) => (
        <span className="font-bold text-slate-900 dark:text-white">
          ${Number(r.amount).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            r.status === 'Paid'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
              : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400'
          }`}
        >
          {r.status}
        </span>
      ),
    },
    {
      key: 'paymentDate',
      label: 'Payment Date',
      render: (r) => r.paymentDate || '—',
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) =>
        r.status === 'Unpaid' ? (
          <button
            onClick={() => handlePay(r)}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            Mark Paid
          </button>
        ) : (
          <span className="text-xs text-slate-400 font-medium">Settled</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Fine Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Track overdue penalties, collect payments, and audit settlement history.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Collected Fines"
          value={stats.totalFineCollected}
          prefix="$"
          decimals={2}
          description="Total settled fine revenue"
          icon={CheckCircle2}
          gradient="from-emerald-500/10 via-transparent to-transparent"
          iconBg="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          title="Unpaid Fines"
          value={stats.totalUnpaidFines}
          prefix="$"
          decimals={2}
          description="Outstanding member balances"
          icon={AlertCircle}
          gradient="from-red-500/10 via-transparent to-transparent"
          iconBg="bg-red-500/10 text-red-600"
        />
        <StatCard
          title="Total Fine Records"
          value={fines.length}
          description="Paid and unpaid entries"
          icon={DollarSign}
          gradient="from-amber-500/10 via-transparent to-transparent"
          iconBg="bg-amber-500/10 text-amber-600"
        />
      </div>

      <div className="saas-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fine ID, member, or book..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
        >
          <option value="All">All Payment Statuses</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={8} />
    </div>
  );
}
