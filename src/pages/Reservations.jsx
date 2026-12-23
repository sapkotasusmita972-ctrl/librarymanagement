import React, { useState, useMemo } from 'react';
import { Plus, Search, Check, X, CheckCircle } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

const STATUS_BADGES = {
  Pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
  Approved: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400',
  Completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
  Cancelled: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  Expired: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400',
};

export default function Reservations() {
  const { reservations, members, books, addReservation, updateReservationStatus } = useLibrary();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const [memberId, setMemberId] = useState('');
  const [bookId, setBookId] = useState('');
  const [reservationDate, setReservationDate] = useState(today);
  const [expiryDate, setExpiryDate] = useState(nextWeek);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations
      .map((r) => ({
        ...r,
        memberName: members.find((m) => m.id === r.memberId)?.name || r.memberId,
        bookTitle: books.find((b) => b.id === r.bookId)?.title || r.bookId,
      }))
      .filter((r) => {
        const matchesSearch =
          !q ||
          r.id.toLowerCase().includes(q) ||
          r.memberName.toLowerCase().includes(q) ||
          r.bookTitle.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
        return matchesSearch && matchesStatus;
      });
  }, [reservations, members, books, search, statusFilter]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!memberId || !bookId) {
      showToast({ type: 'warning', title: 'Missing Fields', message: 'Select member and book.' });
      return;
    }
    addReservation({ memberId, bookId, reservationDate, expiryDate });
    showToast({ type: 'success', title: 'Reservation Created', message: 'Book reserved successfully.' });
    setModalOpen(false);
    setMemberId('');
    setBookId('');
  };

  const handleStatusChange = (id, status) => {
    updateReservationStatus(id, status);
    showToast({ type: 'info', title: 'Reservation Updated', message: `Status changed to ${status}.` });
  };

  const columns = [
    { key: 'id', label: 'Reservation ID', sortable: true },
    { key: 'memberName', label: 'Member', sortable: true },
    { key: 'bookTitle', label: 'Book Title', sortable: true },
    { key: 'reservationDate', label: 'Reserved On', sortable: true },
    { key: 'expiryDate', label: 'Expires On', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => (
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_BADGES[r.status]}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          {r.status === 'Pending' && (
            <button
              onClick={() => handleStatusChange(r.id, 'Approved')}
              className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"
              title="Approve"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          {(r.status === 'Pending' || r.status === 'Approved') && (
            <>
              <button
                onClick={() => handleStatusChange(r.id, 'Completed')}
                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                title="Mark Completed"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleStatusChange(r.id, 'Cancelled')}
                className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Book Reservations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage hold requests, approvals, and reservation expiry windows.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Reservation
        </button>
      </div>

      <div className="saas-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reservation ID, member, or book..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={8} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Book Reservation"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Member *
            </label>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="">-- Select Member --</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} — {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Book *
            </label>
            <select
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="">-- Select Book --</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.author})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Reservation Date
              </label>
              <input
                type="date"
                value={reservationDate}
                onChange={(e) => setReservationDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Expiry Date
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-secondary text-white text-sm font-semibold"
            >
              Reserve Book
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
