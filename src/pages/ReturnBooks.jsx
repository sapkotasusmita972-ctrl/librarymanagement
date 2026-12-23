import React, { useState, useMemo } from 'react';
import { BookDown, Search, Calculator, CheckCircle2 } from 'lucide-react';
import { useLibrary, calcOverdueDays } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';

export default function ReturnBooks() {
  const { issues, members, books, settings, returnBook } = useLibrary();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0]);

  const activeIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues
      .filter((i) => i.status !== 'Returned')
      .map((i) => {
        const m = members.find((mem) => mem.id === i.memberId);
        const b = books.find((bk) => bk.id === i.bookId);
        const overdueDays = calcOverdueDays(i.dueDate, returnDate);
        return {
          ...i,
          memberName: m?.name || i.memberId,
          memberEmail: m?.email || '',
          bookTitle: b?.title || i.bookId,
          bookIsbn: b?.isbn || '',
          overdueDays,
          estimatedFine: Number((overdueDays * settings.dailyFineRate).toFixed(2)),
        };
      })
      .filter(
        (r) =>
          !q ||
          r.id.toLowerCase().includes(q) ||
          r.memberName.toLowerCase().includes(q) ||
          r.bookTitle.toLowerCase().includes(q)
      );
  }, [issues, members, books, search, returnDate, settings.dailyFineRate]);

  const previewOverdue = selectedIssue ? calcOverdueDays(selectedIssue.dueDate, returnDate) : 0;
  const previewFine = Number((previewOverdue * settings.dailyFineRate).toFixed(2));

  const handleConfirmReturn = () => {
    if (!selectedIssue) return;
    const res = returnBook({ issueId: selectedIssue.id, returnDate });
    if (!res.success) {
      showToast({ type: 'error', title: 'Return Failed', message: res.error });
      return;
    }

    showToast({
      type: 'success',
      title: 'Book Returned',
      message:
        res.overdueDays > 0
          ? `Returned with ${res.overdueDays} overdue days. Fine of $${res.fineAmount.toFixed(2)} recorded.`
          : 'Book returned on time. Stock updated.',
    });
    setSelectedIssue(null);
  };

  const columns = [
    { key: 'id', label: 'Issue ID', sortable: true },
    { key: 'memberName', label: 'Member', sortable: true },
    { key: 'bookTitle', label: 'Book Title', sortable: true },
    { key: 'issueDate', label: 'Issue Date', sortable: true },
    { key: 'dueDate', label: 'Due Date', sortable: true },
    {
      key: 'overdueDays',
      label: 'Overdue / Fine',
      render: (r) =>
        r.overdueDays > 0 ? (
          <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400 text-xs font-semibold">
            {r.overdueDays}d • ${r.estimatedFine.toFixed(2)}
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 text-xs font-semibold">
            On Time
          </span>
        ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => (
        <button
          onClick={() => setSelectedIssue(r)}
          className="px-3 py-1.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
        >
          Select Return
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Return Books
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Process book returns with automatic overdue day and fine calculation (${settings.dailyFineRate}/day).
        </p>
      </div>

      {/* Selected Return Calculator */}
      {selectedIssue && (
        <div className="saas-card p-6 border-2 border-secondary/30 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Processing Return • {selectedIssue.id}
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                {selectedIssue.bookTitle}
              </h2>
              <p className="text-xs text-slate-500">
                Borrowed by <strong>{selectedIssue.memberName}</strong> ({selectedIssue.memberId})
              </p>
            </div>
            <button
              onClick={() => setSelectedIssue(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 self-start"
            >
              Cancel Selection
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="text-xs text-slate-400 block">Issue Date</span>
              <strong className="text-sm text-slate-900 dark:text-white">
                {selectedIssue.issueDate}
              </strong>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800">
              <span className="text-xs text-slate-400 block">Due Date</span>
              <strong className="text-sm text-slate-900 dark:text-white">
                {selectedIssue.dueDate}
              </strong>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Return Date
              </label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
              <span className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-1 font-semibold">
                <Calculator className="w-3.5 h-3.5" /> Calculated Fine
              </span>
              <strong className="text-lg text-slate-900 dark:text-white block mt-0.5">
                ${previewFine.toFixed(2)}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({previewOverdue} days)
                </span>
              </strong>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleConfirmReturn}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-lg shadow-emerald-600/20 inline-flex items-center gap-2 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm Book Return
            </button>
          </div>
        </div>
      )}

      {/* Active Issued Books Table */}
      <div className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search issued books by ID, member, or book title..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <BookDown className="w-4 h-4 text-secondary" />
          <span>{activeIssues.length} active checkouts pending return</span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={activeIssues}
        pageSize={8}
        emptyMessage="All issued books have been returned!"
      />
    </div>
  );
}
