import React, { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, FolderKanban, Pencil, Trash2, Eye } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Categories() {
  const { categories, books, addCategory, updateCategory, deleteCategory } = useLibrary();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [viewingCat, setViewingCat] = useState(null);
  const [deletingCat, setDeletingCat] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const enrichedCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories
      .map((cat) => {
        const catBooks = books.filter((b) => b.category === cat.name);
        return {
          ...cat,
          bookCount: catBooks.length,
          totalCopies: catBooks.reduce((s, b) => s + Number(b.totalQuantity || 0), 0),
          books: catBooks,
        };
      })
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
  }, [categories, books, search]);

  const openAdd = () => {
    setEditingCat(null);
    reset({ name: '', description: '', status: 'Active' });
    setFormOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    reset({ name: cat.name, description: cat.description, status: cat.status });
    setFormOpen(true);
  };

  const onSubmit = (data) => {
    if (editingCat) {
      updateCategory(editingCat.id, data);
      showToast({ type: 'success', title: 'Category Updated', message: `"${data.name}" saved.` });
    } else {
      addCategory(data);
      showToast({ type: 'success', title: 'Category Added', message: `"${data.name}" created.` });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Category Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Organize library subjects and track collection depth per category.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="saas-card p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {enrichedCategories.map((cat) => (
          <div key={cat.id} className="saas-card p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="p-2.5 rounded-xl bg-secondary/10 text-secondary dark:text-blue-400">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    cat.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {cat.status}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-3">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white">{cat.bookCount}</span>{' '}
                <span className="text-slate-500">titles ({cat.totalCopies} copies)</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setViewingCat(cat)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openEdit(cat)}
                  className="p-1.5 rounded-lg hover:bg-secondary/10 text-secondary"
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeletingCat(cat)}
                  className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-600"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add Category'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Category Name *
            </label>
            <input
              {...register('name', { required: 'Category name is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              {...register('description')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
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
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-secondary text-white text-sm font-semibold"
            >
              {editingCat ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingCat)}
        onClose={() => setViewingCat(null)}
        title={viewingCat?.name || 'Category Details'}
        subtitle={viewingCat?.description}
      >
        {viewingCat && (
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Books in this category ({viewingCat.books.length})
            </p>
            {viewingCat.books.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No books assigned yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {viewingCat.books.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{b.title}</p>
                      <p className="text-xs text-slate-500">{b.author}</p>
                    </div>
                    <span className="text-xs font-semibold text-secondary">
                      {b.availableQuantity}/{b.totalQuantity} avail
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingCat)}
        onClose={() => setDeletingCat(null)}
        onConfirm={() => {
          deleteCategory(deletingCat.id);
          showToast({
            type: 'success',
            title: 'Category Deleted',
            message: `"${deletingCat.name}" removed.`,
          });
        }}
        title="Delete Category"
        message={`Are you sure you want to delete "${deletingCat?.name}"?`}
      />
    </div>
  );
}
