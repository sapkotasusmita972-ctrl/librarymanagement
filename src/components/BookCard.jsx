import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Pencil, Trash2, MapPin, Layers } from 'lucide-react';

export default function BookCard({ book, onView, onEdit, onDelete }) {
  const isAvailable = book.availableQuantity > 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="saas-card overflow-hidden flex flex-col group"
    >
      <div className="relative h-52 bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <img
          src={book.cover}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
            isAvailable
              ? 'bg-emerald-500 text-white'
              : 'bg-red-500 text-white'
          }`}
        >
          {isAvailable ? `${book.availableQuantity} Available` : 'Out of Stock'}
        </span>
        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur-md text-white text-[11px] font-medium">
          {book.category}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <p className="text-[11px] font-semibold text-secondary dark:text-blue-400">
          {book.id} • {book.isbn}
        </p>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
          {book.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{book.author}</p>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            Shelf {book.shelfNumber}
          </span>
          <span className="inline-flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            {book.availableQuantity}/{book.totalQuantity}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <button
            onClick={() => onView(book)}
            className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            Details
          </button>
          <button
            onClick={() => onEdit(book)}
            className="p-2 rounded-xl bg-secondary/10 hover:bg-secondary/20 text-secondary dark:text-blue-400 transition-colors"
            title="Edit book"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(book)}
            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-colors"
            title="Delete book"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
