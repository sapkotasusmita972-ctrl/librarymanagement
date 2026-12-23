import React, { useState, useMemo } from 'react';
import { BookUp, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';

export default function IssueBooks() {
  const { members, books, issues, settings, issueBook } = useLibrary();
  const { showToast } = useToast();

  const today = new Date().toISOString().split('T')[0];
  const defaultDue = new Date(Date.now() + settings.defaultBorrowDays * 86400000)
    .toISOString()
    .split('T')[0];

  const [memberQuery, setMemberQuery] = useState('');
  const [bookQuery, setBookQuery] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(defaultDue);
  const [historySearch, setHistorySearch] = useState('');

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return members.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)
    );
  }, [members, memberQuery]);

  const filteredBooks = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    return books.filter(
      (b) =>
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
    );
  }, [books, bookQuery]);

  const selectedMember = members.find((m) => m.id === selectedMemberId);
  const selectedBook = books.find((b) => b.id === selectedBookId);

  const handleIssue = (e) => {
    e.preventDefault();
    if (!selectedMemberId || !selectedBookId) {
      showToast({
        type: 'warning',
        title: 'Missing Selection',
        message: 'Please select both a member and a book.',
      });
      return;
    }

    const res = issueBook({
      memberId: selectedMemberId,
      bookId: selectedBookId,
      issueDate,
      dueDate,
    });

    if (!res.success) {
      showToast({ type: 'error', title: 'Cannot Issue Book', message: res.error });
      return;
    }

    showToast({
      type: 'success',
      title: 'Book Issued',
      message: `${selectedBook?.title} issued to ${selectedMember?.name}.`,
    });
    setSelectedBookId('');
  };

  const historyRows = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return issues
      .map((i) => {
        const m = members.find((mem) => mem.id === i.memberId);
        const b = books.find((bk) => bk.id === i.bookId);
        return {
          ...i,
          memberName: m?.name || i.memberId,
          bookTitle: b?.title || i.bookId,
        };
      })
      .filter(
        (r) =>
          !q ||
          r.id.toLowerCase().includes(q) ||
          r.memberName.toLowerCase().includes(q) ||
          r.bookTitle.toLowerCase().includes(q)
      );
  }, [issues, members, books, historySearch]);

  const columns = [
    { key: 'id', label: 'Issue ID', sortable: true },
    {
      key: 'memberName',
      label: 'Member',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{r.memberName}</p>
          <p className="text-xs text-slate-400">{r.memberId}</p>
        </div>
      ),
    },
    {
      key: 'bookTitle',
      label: 'Book',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{r.bookTitle}</p>
          <p className="text-xs text-slate-400">{r.bookId}</p>
        </div>
      ),
    },
    { key: 'issueDate', label: 'Issue Date', sortable: true },
    { key: 'dueDate', label: 'Due Date', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            r.status === 'Returned'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
              : r.status === 'Overdue'
              ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400'
              : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
          }`}
        >
          {r.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Issue Books
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Checkout books to active members with automatic stock validation.
        </p>
      </div>

      {/* Issue Form Card */}
      <form onSubmit={handleIssue} className="saas-card p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Member Selection */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Select Member
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="Filter member by ID or name..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="">-- Choose a member --</option>
              {filteredMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} — {m.name} ({m.status})
                </option>
              ))}
            </select>
            {selectedMember && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs flex items-center justify-between">
                <span>
                  <strong>{selectedMember.name}</strong> • {selectedMember.membershipType}
                </span>
                <span
                  className={`font-semibold ${
                    selectedMember.status === 'Active' ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  {selectedMember.status}
                </span>
              </div>
            )}
          </div>

          {/* Book Selection */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Select Book
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
                placeholder="Filter book by title or ISBN..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="">-- Choose a book --</option>
              {filteredBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.availableQuantity}/{b.totalQuantity} avail)
                </option>
              ))}
            </select>
            {selectedBook && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 text-xs flex items-center justify-between">
                <span>
                  ISBN: <strong>{selectedBook.isbn}</strong> • Shelf {selectedBook.shelfNumber}
                </span>
                {selectedBook.availableQuantity > 0 ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {selectedBook.availableQuantity} Available
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" /> Out of Stock
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Issue Date
            </label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 inline-flex items-center justify-center gap-2 transition-all"
          >
            <BookUp className="w-4 h-4" />
            Confirm Book Issue
          </button>
        </div>
      </form>

      {/* Issue History */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Issue History</h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search issue history..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
            />
          </div>
        </div>
        <DataTable columns={columns} data={historyRows} pageSize={6} />
      </div>
    </div>
  );
}
