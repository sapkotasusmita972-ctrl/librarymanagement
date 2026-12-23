import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, Eye, Pencil, Trash2, Mail, Phone, MapPin, BookOpen } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Members() {
  const { members, issues, books, addMember, updateMember, deleteMember } = useLibrary();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [viewingMember, setViewingMember] = useState(null);
  const [deletingMember, setDeletingMember] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openAdd = () => {
    setEditingMember(null);
    reset({
      name: '',
      email: '',
      phone: '',
      address: '',
      gender: 'Female',
      membershipType: 'Student',
      status: 'Active',
    });
    setFormOpen(true);
  };

  const openEdit = (m) => {
    setEditingMember(m);
    reset({ ...m });
    setFormOpen(true);
  };

  const onSubmit = (data) => {
    if (editingMember) {
      updateMember(editingMember.id, data);
      showToast({ type: 'success', title: 'Member Updated', message: `${data.name}'s profile updated.` });
    } else {
      addMember(data);
      showToast({ type: 'success', title: 'Member Registered', message: `${data.name} added.` });
    }
    setFormOpen(false);
  };

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || m.membershipType === typeFilter;
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [members, search, typeFilter, statusFilter]);

  const getBorrowedBooks = (memberId) => {
    return issues
      .filter((i) => i.memberId === memberId && i.status !== 'Returned')
      .map((i) => ({
        ...i,
        book: books.find((b) => b.id === i.bookId),
      }));
  };

  const columns = [
    {
      key: 'name',
      label: 'Member',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar} alt={row.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{row.name}</p>
            <p className="text-xs text-slate-500">{row.id}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'membershipType', label: 'Type', sortable: true },
    {
      key: 'borrowed',
      label: 'Borrowed',
      render: (row) => (
        <span className="font-semibold text-secondary">{getBorrowedBooks(row.id).length} books</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            row.status === 'Active'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
              : row.status === 'Suspended'
              ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewingMember(row)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="Profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded-lg hover:bg-secondary/10 text-secondary"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeletingMember(row)}
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-600"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Member Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage {members.length} registered students, faculty, and institutional members.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Filters */}
      <div className="saas-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member by ID, name, or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
        >
          <option value="All">All Types</option>
          <option value="Student">Student</option>
          <option value="Faculty">Faculty</option>
          <option value="Researcher">Researcher</option>
          <option value="Public">Public</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      <DataTable columns={columns} data={filteredMembers} pageSize={8} />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMember ? `Edit Member (${editingMember.id})` : 'Register New Member'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              {...register('name', { required: 'Full name is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Email *
            </label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Phone Number *
            </label>
            <input
              {...register('phone', { required: 'Phone is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Gender
            </label>
            <select
              {...register('gender')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Membership Type
            </label>
            <select
              {...register('membershipType')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="Student">Student</option>
              <option value="Faculty">Faculty</option>
              <option value="Researcher">Researcher</option>
              <option value="Public">Public</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Status
            </label>
            <select
              {...register('status')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Address
            </label>
            <input
              {...register('address')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-secondary text-white text-sm font-semibold"
            >
              {editingMember ? 'Save Changes' : 'Register Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Member Profile Modal */}
      <Modal
        isOpen={Boolean(viewingMember)}
        onClose={() => setViewingMember(null)}
        title="Member Profile"
        subtitle={viewingMember?.id}
      >
        {viewingMember && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <img
                src={viewingMember.avatar}
                alt={viewingMember.name}
                className="w-20 h-20 rounded-2xl object-cover shadow-md"
              />
              <div className="text-center sm:text-left">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {viewingMember.name}
                </h3>
                <p className="text-xs font-semibold text-secondary mt-0.5">
                  {viewingMember.membershipType} • Joined {viewingMember.membershipDate}
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-3 mt-3 text-xs text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {viewingMember.email}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {viewingMember.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {viewingMember.address}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                Currently Borrowed Books ({getBorrowedBooks(viewingMember.id).length})
              </h4>
              {getBorrowedBooks(viewingMember.id).length === 0 ? (
                <p className="text-sm text-slate-500 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                  No books currently borrowed.
                </p>
              ) : (
                <div className="space-y-2">
                  {getBorrowedBooks(viewingMember.id).map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {item.book?.title || item.bookId}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          Issued: {item.issueDate} • Due: {item.dueDate}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          item.status === 'Overdue'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingMember)}
        onClose={() => setDeletingMember(null)}
        onConfirm={() => {
          deleteMember(deletingMember.id);
          showToast({
            type: 'success',
            title: 'Member Deleted',
            message: `${deletingMember.name} removed.`,
          });
        }}
        title="Delete Member"
        message={`Are you sure you want to delete ${deletingMember?.name}?`}
      />
    </div>
  );
}
