import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  INITIAL_BOOKS,
  INITIAL_MEMBERS,
  INITIAL_CATEGORIES,
  INITIAL_ISSUES,
  INITIAL_RESERVATIONS,
  INITIAL_FINES,
  INITIAL_SETTINGS,
} from '../data/mockData';

const LibraryContext = createContext(null);

export const useLibrary = () => {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
};

const loadState = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const calcOverdueDays = (dueDateStr, compareDateStr = null) => {
  const due = new Date(dueDateStr);
  const target = compareDateStr ? new Date(compareDateStr) : new Date();
  due.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diff = Math.floor((target - due) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

export function LibraryProvider({ children }) {
  const [books, setBooks] = useState(() => loadState('lms_books', INITIAL_BOOKS));
  const [members, setMembers] = useState(() => loadState('lms_members', INITIAL_MEMBERS));
  const [categories, setCategories] = useState(() => loadState('lms_categories', INITIAL_CATEGORIES));
  const [issues, setIssues] = useState(() => loadState('lms_issues', INITIAL_ISSUES));
  const [reservations, setReservations] = useState(() =>
    loadState('lms_reservations', INITIAL_RESERVATIONS)
  );
  const [fines, setFines] = useState(() => loadState('lms_fines', INITIAL_FINES));
  const [settings, setSettings] = useState(() => loadState('lms_settings', INITIAL_SETTINGS));
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => localStorage.setItem('lms_books', JSON.stringify(books)), [books]);
  useEffect(() => localStorage.setItem('lms_members', JSON.stringify(members)), [members]);
  useEffect(() => localStorage.setItem('lms_categories', JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem('lms_issues', JSON.stringify(issues)), [issues]);
  useEffect(
    () => localStorage.setItem('lms_reservations', JSON.stringify(reservations)),
    [reservations]
  );
  useEffect(() => localStorage.setItem('lms_fines', JSON.stringify(fines)), [fines]);
  useEffect(() => {
    localStorage.setItem('lms_settings', JSON.stringify(settings));
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  // --- Books CRUD ---
  const addBook = (bookData) => {
    const newBook = {
      ...bookData,
      id: bookData.id || `BK-${1000 + books.length + Math.floor(Math.random() * 90)}`,
      totalQuantity: Number(bookData.totalQuantity),
      availableQuantity: Number(bookData.availableQuantity ?? bookData.totalQuantity),
      year: Number(bookData.year),
      borrowCount: 0,
      addedAt: new Date().toISOString().split('T')[0],
      status: Number(bookData.availableQuantity ?? bookData.totalQuantity) > 0 ? 'Available' : 'Checked Out',
    };
    setBooks((prev) => [newBook, ...prev]);
    return newBook;
  };

  const updateBook = (id, updates) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const totalQuantity = Number(updates.totalQuantity ?? b.totalQuantity);
        const availableQuantity = Math.min(
          totalQuantity,
          Number(updates.availableQuantity ?? b.availableQuantity)
        );
        return {
          ...b,
          ...updates,
          totalQuantity,
          availableQuantity,
          year: Number(updates.year ?? b.year),
          status: updates.status || (availableQuantity > 0 ? 'Available' : 'Checked Out'),
        };
      })
    );
  };

  const deleteBook = (id) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
  };

  // --- Categories CRUD ---
  const addCategory = (catData) => {
    const newCat = {
      ...catData,
      id: `CAT-${String(categories.length + 1).padStart(2, '0')}-${Math.floor(Math.random() * 99)}`,
    };
    setCategories((prev) => [newCat, ...prev]);
    return newCat;
  };

  const updateCategory = (id, updates) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  // --- Members CRUD ---
  const addMember = (memberData) => {
    const initials = memberData.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#3157D5"/><text x="64" y="74" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="44" font-weight="700">${initials || 'MB'}</text></svg>`;
    const newMember = {
      ...memberData,
      id: memberData.id || `MEM-${2000 + members.length + Math.floor(Math.random() * 90)}`,
      avatar: memberData.avatar || `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
      membershipDate: memberData.membershipDate || new Date().toISOString().split('T')[0],
      status: memberData.status || 'Active',
    };
    setMembers((prev) => [newMember, ...prev]);
    return newMember;
  };

  const updateMember = (id, updates) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const deleteMember = (id) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  // --- Circulation: Issue Book ---
  const issueBook = ({ memberId, bookId, issueDate, dueDate }) => {
    const member = members.find((m) => m.id === memberId);
    const book = books.find((b) => b.id === bookId);

    if (!member) return { success: false, error: 'Selected member was not found.' };
    if (member.status !== 'Active') {
      return { success: false, error: `Member ${member.name} is currently ${member.status}.` };
    }
    if (!book) return { success: false, error: 'Selected book was not found.' };
    if (book.availableQuantity <= 0) {
      return { success: false, error: 'No copies available for this book.' };
    }

    const activeMemberIssues = issues.filter(
      (i) => i.memberId === memberId && i.status !== 'Returned'
    ).length;
    if (activeMemberIssues >= settings.maxBooksPerMember) {
      return {
        success: false,
        error: `Member has reached the maximum limit of ${settings.maxBooksPerMember} borrowed books.`,
      };
    }

    const newIssue = {
      id: `ISS-${3000 + issues.length + Math.floor(Math.random() * 90)}`,
      memberId,
      bookId,
      issueDate,
      dueDate,
      returnDate: null,
      status: calcOverdueDays(dueDate) > 0 ? 'Overdue' : 'Issued',
    };

    setIssues((prev) => [newIssue, ...prev]);
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const nextAvail = Math.max(0, b.availableQuantity - 1);
        return {
          ...b,
          availableQuantity: nextAvail,
          borrowCount: (b.borrowCount || 0) + 1,
          status: nextAvail > 0 ? 'Available' : 'Checked Out',
        };
      })
    );

    return { success: true, issue: newIssue };
  };

  // --- Circulation: Return Book ---
  const returnBook = ({ issueId, returnDate }) => {
    const issue = issues.find((i) => i.id === issueId);
    if (!issue) return { success: false, error: 'Issue record not found.' };
    if (issue.status === 'Returned') return { success: false, error: 'Book is already returned.' };

    const overdueDays = calcOverdueDays(issue.dueDate, returnDate);
    const fineAmount = Number((overdueDays * settings.dailyFineRate).toFixed(2));

    setIssues((prev) =>
      prev.map((i) =>
        i.id === issueId ? { ...i, returnDate, status: 'Returned' } : i
      )
    );

    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== issue.bookId) return b;
        const nextAvail = Math.min(b.totalQuantity, b.availableQuantity + 1);
        return {
          ...b,
          availableQuantity: nextAvail,
          status: nextAvail > 0 ? 'Available' : 'Checked Out',
        };
      })
    );

    let createdFine = null;
    if (overdueDays > 0) {
      const existingFine = fines.find((f) => f.issueId === issueId);
      if (!existingFine) {
        createdFine = {
          id: `FIN-${5000 + fines.length + Math.floor(Math.random() * 90)}`,
          issueId,
          memberId: issue.memberId,
          bookId: issue.bookId,
          overdueDays,
          dailyRate: settings.dailyFineRate,
          amount: fineAmount,
          status: 'Unpaid',
          paymentDate: null,
        };
        setFines((prev) => [createdFine, ...prev]);
      }
    }

    return { success: true, overdueDays, fineAmount, createdFine };
  };

  // --- Reservations ---
  const addReservation = ({ memberId, bookId, reservationDate, expiryDate }) => {
    const newRes = {
      id: `RES-${4000 + reservations.length + Math.floor(Math.random() * 90)}`,
      memberId,
      bookId,
      reservationDate,
      expiryDate,
      status: 'Pending',
    };
    setReservations((prev) => [newRes, ...prev]);
    return newRes;
  };

  const updateReservationStatus = (id, status) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  // --- Fines ---
  const markFinePaid = (id) => {
    const today = new Date().toISOString().split('T')[0];
    setFines((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: 'Paid', paymentDate: today } : f))
    );
  };

  // --- Settings ---
  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const toggleDarkMode = () => {
    setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  // --- Derived Metrics ---
  const stats = useMemo(() => {
    const totalBooks = books.reduce((sum, b) => sum + Number(b.totalQuantity || 0), 0);
    const availableBooks = books.reduce((sum, b) => sum + Number(b.availableQuantity || 0), 0);
    const activeIssues = issues.filter((i) => i.status !== 'Returned');
    const overdueIssues = activeIssues.filter(
      (i) => i.status === 'Overdue' || calcOverdueDays(i.dueDate) > 0
    );
    const totalFineCollected = fines
      .filter((f) => f.status === 'Paid')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const totalUnpaidFines = fines
      .filter((f) => f.status === 'Unpaid')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);

    return {
      totalBooks,
      uniqueTitles: books.length,
      totalMembers: members.length,
      availableBooks,
      issuedBooks: activeIssues.length,
      overdueBooks: overdueIssues.length,
      totalFineCollected,
      totalUnpaidFines,
    };
  }, [books, members, issues, fines]);

  return (
    <LibraryContext.Provider
      value={{
        books,
        members,
        categories,
        issues,
        reservations,
        fines,
        settings,
        stats,
        globalSearch,
        setGlobalSearch,
        addBook,
        updateBook,
        deleteBook,
        addCategory,
        updateCategory,
        deleteCategory,
        addMember,
        updateMember,
        deleteMember,
        issueBook,
        returnBook,
        addReservation,
        updateReservationStatus,
        markFinePaid,
        updateSettings,
        toggleDarkMode,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}
