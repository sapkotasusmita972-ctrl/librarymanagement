import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import BookCard from '../components/BookCard';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const generateFallbackCover = (title, author) => {
  const safeTitle = (title || 'Book').replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 24);
  const safeAuthor = (author || 'Author').replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="440" viewBox="0 0 320 440"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14213D"/><stop offset="100%" stop-color="#3157D5"/></linearGradient></defs><rect width="320" height="440" rx="16" fill="url(#g)"/><text x="36" y="140" fill="#ffffff" font-family="Inter, sans-serif" font-size="24" font-weight="800">${safeTitle}</text><text x="36" y="385" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="14" font-weight="600">${safeAuthor}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export default function Books() {
  const { books, categories, addBook, updateBook, deleteBook, globalSearch } = useLibrary();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState(globalSearch || '');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [gridPage, setGridPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);

  useEffect(() => {
    if (globalSearch) setSearch(globalSearch);
  }, [globalSearch]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openAddModal = () => {
    setEditingBook(null);
    reset({
      isbn: '',
      title: '',
      author: '',
      publisher: '',
      year: 2026,
      category: categories[0]?.name || 'Computer Science',
      language: 'English',
      totalQuantity: 5,
      availableQuantity: 5,
      shelfNumber: '',
      cover: '',
      description: '',
    });
    setFormOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    reset({ ...book });
    setFormOpen(true);
  };

  const onSubmit = (data) => {
    const coverUrl = data.cover?.trim()
      ? data.cover.trim()
      : generateFallbackCover(data.title, data.author);

    if (editingBook) {
      updateBook(editingBook.id, { ...data, cover: coverUrl });
      showToast({ type: 'success', title: 'Book Updated', message: `"${data.title}" saved.` });
    } else {
      addBook({ ...data, cover: coverUrl });
      showToast({ type: 'success', title: 'Book Added', message: `"${data.title}" added to catalog.` });
    }
    setFormOpen(false);
  };

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books
      .filter((b) => {
        const matchesSearch =
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q);
        const matchesCat = categoryFilter === 'All' || b.category === categoryFilter;
        const matchesStatus =
          statusFilter === 'All' ||
          (statusFilter === 'Available' ? b.availableQuantity > 0 : b.availableQuantity === 0);
        return matchesSearch && matchesCat && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'popular') return (b.borrowCount || 0) - (a.borrowCount || 0);
        if (sortBy === 'year') return Number(b.year) - Number(a.year);
        return (b.addedAt || '').localeCompare(a.addedAt || '');
      });
  }, [books, search, categoryFilter, statusFilter, sortBy]);

  const gridPageSize = 8;
  const gridTotalPages = Math.max(1, Math.ceil(filteredBooks.length / gridPageSize));
  const paginatedGridBooks = filteredBooks.slice(
    (gridPage - 1) * gridPageSize,
    gridPage * gridPageSize
  );

  const columns = [
    {
      key: 'title',
      label: 'Book',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.cover} alt={row.title} className="w-9 h-12 rounded-md object-cover shrink-0" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{row.title}</p>
            <p className="text-xs text-slate-500">
              {row.id} • {row.isbn}
            </p>
          </div>
        </div>
      ),
    },
    { key: 'author', label: 'Author', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'shelfNumber', label: 'Shelf', sortable: true },
    {
      key: 'availableQuantity',
      label: 'Stock',
      sortable: true,
      render: (row) => (
        <span className="font-semibold">
          {row.availableQuantity} / {row.totalQuantity}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            row.availableQuantity > 0
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
              : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400'
          }`}
        >
          {row.availableQuantity > 0 ? 'Available' : 'Checked Out'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewingBook(row)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            title="View"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditModal(row)}
            className="p-1.5 rounded-lg hover:bg-secondary/10 text-secondary"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeletingBook(row)}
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
            Book Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage {books.length} catalog titles, shelf locations, and stock availability.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 transition-all inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Book
        </button>
      </div>

      {/* Filters & View Toggle */}
      <div className="saas-card p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-1 gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setGridPage(1);
              }}
              placeholder="Search title, author, ISBN, or ID..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setGridPage(1);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setGridPage(1);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="Checked Out">Checked Out</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          >
            <option value="newest">Newest Added</option>
            <option value="title">Title (A-Z)</option>
            <option value="popular">Most Borrowed</option>
            <option value="year">Publication Year</option>
          </select>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-end lg:self-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-900 text-secondary shadow-sm'
                : 'text-slate-500'
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'table'
                ? 'bg-white dark:bg-slate-900 text-secondary shadow-sm'
                : 'text-slate-500'
            }`}
            title="Table View"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'grid' ? (
        <>
          {paginatedGridBooks.length === 0 ? (
            <div className="saas-card p-12 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No books match your search criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginatedGridBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onView={setViewingBook}
                  onEdit={openEditModal}
                  onDelete={setDeletingBook}
                />
              ))}
            </div>
          )}

          {filteredBooks.length > gridPageSize && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {Array.from({ length: gridTotalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setGridPage(p)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-colors ${
                    gridPage === p
                      ? 'bg-secondary text-white shadow-md'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <DataTable columns={columns} data={filteredBooks} pageSize={8} />
      )}

      {/* Add / Edit Book Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingBook ? `Edit Book (${editingBook.id})` : 'Add New Book'}
        subtitle="Complete the bibliographic details below."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Book Title *
            </label>
            <input
              {...register('title', { required: 'Title is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              ISBN *
            </label>
            <input
              {...register('isbn', { required: 'ISBN is required' })}
              placeholder="978-0-..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            {errors.isbn && <p className="text-xs text-red-500 mt-1">{errors.isbn.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Author Name *
            </label>
            <input
              {...register('author', { required: 'Author is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            {errors.author && <p className="text-xs text-red-500 mt-1">{errors.author.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Publisher *
            </label>
            <input
              {...register('publisher', { required: 'Publisher is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              {...register('category')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Publication Year
            </label>
            <input
              type="number"
              {...register('year', { required: true, min: 1500, max: 2030 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Language
            </label>
            <input
              {...register('language')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Shelf Number *
            </label>
            <input
              {...register('shelfNumber', { required: 'Shelf number is required' })}
              placeholder="e.g. CS-A12"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Total Quantity *
            </label>
            <input
              type="number"
              {...register('totalQuantity', { required: true, min: 1 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Available Quantity *
            </label>
            <input
              type="number"
              {...register('availableQuantity', { required: true, min: 0 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Cover Image URL (optional — auto-generated if blank)
            </label>
            <input
              {...register('cover')}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              {...register('description')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20"
            >
              {editingBook ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Book Details Modal */}
      <Modal
        isOpen={Boolean(viewingBook)}
        onClose={() => setViewingBook(null)}
        title="Book Details"
        subtitle={viewingBook?.id}
      >
        {viewingBook && (
          <div className="flex flex-col sm:flex-row gap-6">
            <img
              src={viewingBook.cover}
              alt={viewingBook.title}
              className="w-40 h-56 rounded-xl object-cover shadow-lg shrink-0 mx-auto sm:mx-0"
            />
            <div className="space-y-3 flex-1 text-sm">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary/10 text-secondary">
                  {viewingBook.category}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-2">
                  {viewingBook.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400">by {viewingBook.author}</p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {viewingBook.description || 'No description provided.'}
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block">ISBN</span>
                  <strong className="text-slate-800 dark:text-white">{viewingBook.isbn}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block">Publisher & Year</span>
                  <strong className="text-slate-800 dark:text-white">
                    {viewingBook.publisher} ({viewingBook.year})
                  </strong>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block">Shelf & Language</span>
                  <strong className="text-slate-800 dark:text-white">
                    {viewingBook.shelfNumber} • {viewingBook.language}
                  </strong>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block">Stock</span>
                  <strong className="text-slate-800 dark:text-white">
                    {viewingBook.availableQuantity} of {viewingBook.totalQuantity} available
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingBook)}
        onClose={() => setDeletingBook(null)}
        onConfirm={() => {
          deleteBook(deletingBook.id);
          showToast({
            type: 'success',
            title: 'Book Deleted',
            message: `"${deletingBook.title}" removed from catalog.`,
          });
        }}
        title="Delete Book"
        message={`Are you sure you want to delete "${deletingBook?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
