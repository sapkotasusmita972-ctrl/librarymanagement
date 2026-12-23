import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  BookCheck,
  BookUp,
  AlertTriangle,
  DollarSign,
  ArrowRight,
  Clock,
  UserPlus,
  BookPlus,
  RotateCcw,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import {
  IssuingReturnsChart,
  CategoryDistributionChart,
  MemberGrowthChart,
  MostBorrowedChart,
} from '../components/Charts';
import { useLibrary, calcOverdueDays } from '../context/LibraryContext';
import { MONTHLY_STATS_SEED } from '../data/mockData';

export default function Dashboard() {
  const { books, members, issues, stats, settings } = useLibrary();

  const categoryData = useMemo(() => {
    const counts = {};
    books.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + Number(b.totalQuantity || 1);
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [books]);

  const popularBooks = useMemo(() => {
    return [...books]
      .sort((a, b) => (b.borrowCount || 0) - (a.borrowCount || 0))
      .slice(0, 5);
  }, [books]);

  const mostBorrowedChartData = useMemo(
    () =>
      popularBooks.map((b) => ({
        shortTitle: b.title.length > 20 ? `${b.title.slice(0, 18)}...` : b.title,
        borrowCount: b.borrowCount || 0,
      })),
    [popularBooks]
  );

  const overdueRecords = useMemo(() => {
    return issues
      .filter((i) => i.status !== 'Returned' && (i.status === 'Overdue' || calcOverdueDays(i.dueDate) > 0))
      .map((i) => {
        const member = members.find((m) => m.id === i.memberId);
        const book = books.find((b) => b.id === i.bookId);
        const days = calcOverdueDays(i.dueDate);
        return {
          ...i,
          memberName: member?.name || i.memberId,
          bookTitle: book?.title || i.bookId,
          overdueDays: days,
          fineAmount: (days * settings.dailyFineRate).toFixed(2),
        };
      });
  }, [issues, members, books, settings.dailyFineRate]);

  const recentActivities = useMemo(() => {
    const items = [];
    books.slice(0, 2).forEach((b) =>
      items.push({
        id: `act-b-${b.id}`,
        icon: BookPlus,
        color: 'text-secondary bg-secondary/10',
        title: `Added "${b.title}"`,
        meta: `${b.category} • ${b.addedAt || 'Recent'}`,
      })
    );
    issues.slice(0, 3).forEach((i) => {
      const book = books.find((b) => b.id === i.bookId);
      const member = members.find((m) => m.id === i.memberId);
      const isReturned = i.status === 'Returned';
      items.push({
        id: `act-i-${i.id}`,
        icon: isReturned ? RotateCcw : BookUp,
        color: isReturned
          ? 'text-emerald-600 bg-emerald-500/10'
          : 'text-violet-600 bg-violet-500/10',
        title: `${isReturned ? 'Returned' : 'Issued'} "${book?.title || i.bookId}"`,
        meta: `${member?.name || i.memberId} • ${isReturned ? i.returnDate : i.issueDate}`,
      });
    });
    members.slice(0, 2).forEach((m) =>
      items.push({
        id: `act-m-${m.id}`,
        icon: UserPlus,
        color: 'text-amber-600 bg-amber-500/10',
        title: `New member: ${m.name}`,
        meta: `${m.membershipType} • ${m.membershipDate}`,
      })
    );
    return items.slice(0, 6);
  }, [books, issues, members]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Library Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time circulation metrics, catalog health, and member activity.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/issue"
            className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 transition-all inline-flex items-center gap-2"
          >
            <BookUp className="w-4 h-4" />
            Issue Book
          </Link>
          <Link
            to="/return"
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-all"
          >
            Return Book
          </Link>
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        <StatCard
          title="Total Books"
          value={stats.totalBooks}
          description={`${stats.uniqueTitles} unique catalog titles`}
          icon={BookOpen}
          trend="+8.4%"
          trendUp={true}
          gradient="from-blue-500/10 via-transparent to-transparent"
          iconBg="bg-secondary/10 text-secondary dark:bg-secondary/20 dark:text-blue-400"
        />
        <StatCard
          title="Total Members"
          value={stats.totalMembers}
          description="Registered students & faculty"
          icon={Users}
          trend="+12.1%"
          trendUp={true}
          gradient="from-violet-500/10 via-transparent to-transparent"
          iconBg="bg-accent/10 text-accent dark:bg-accent/20 dark:text-violet-400"
        />
        <StatCard
          title="Available Books"
          value={stats.availableBooks}
          description="Ready on shelves for checkout"
          icon={BookCheck}
          trend="+4.2%"
          trendUp={true}
          gradient="from-emerald-500/10 via-transparent to-transparent"
          iconBg="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
        />
        <StatCard
          title="Issued Books"
          value={stats.issuedBooks}
          description="Currently checked out"
          icon={BookUp}
          trend="+5.7%"
          trendUp={true}
          gradient="from-sky-500/10 via-transparent to-transparent"
          iconBg="bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400"
        />
        <StatCard
          title="Overdue Books"
          value={stats.overdueBooks}
          description="Requires follow-up & return"
          icon={AlertTriangle}
          trend="-2.3%"
          trendUp={false}
          gradient="from-red-500/10 via-transparent to-transparent"
          iconBg="bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400"
        />
        <StatCard
          title="Total Fine Collection"
          value={stats.totalFineCollected}
          prefix="$"
          decimals={2}
          description={`$${stats.totalUnpaidFines.toFixed(2)} unpaid pending`}
          icon={DollarSign}
          trend="+14.5%"
          trendUp={true}
          gradient="from-amber-500/10 via-transparent to-transparent"
          iconBg="bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="saas-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Book Issuing & Returns
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                6-month circulation volume comparison
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-secondary hover:underline inline-flex items-center gap-1"
            >
              Full Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <IssuingReturnsChart data={MONTHLY_STATS_SEED} />
        </div>

        <div className="saas-card p-5">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Categories Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inventory share across top subjects
            </p>
          </div>
          <CategoryDistributionChart data={categoryData} />
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="saas-card p-5">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Member Registration Statistics
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly new library memberships
            </p>
          </div>
          <MemberGrowthChart data={MONTHLY_STATS_SEED} />
        </div>

        <div className="saas-card p-5">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Most Borrowed Books
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top 5 highest-circulating titles
            </p>
          </div>
          <MostBorrowedChart data={mostBorrowedChartData} />
        </div>
      </div>

      {/* Bottom Sections: Recent Activities, Popular Books, Overdue Books */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Recent Activities */}
        <div className="saas-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Activities</h2>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="space-y-3.5">
            {recentActivities.map((act) => {
              const Icon = act.icon;
              return (
                <div key={act.id} className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl shrink-0 ${act.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {act.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{act.meta}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Popular Books */}
        <div className="saas-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Popular Books</h2>
            <Link to="/books" className="text-xs font-semibold text-secondary hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {popularBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <img
                  src={book.cover}
                  alt={book.title}
                  className="w-10 h-14 rounded-lg object-cover shadow-sm shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {book.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {book.author}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-secondary/10 text-secondary dark:text-blue-400 text-xs font-bold shrink-0">
                  {book.borrowCount} borrows
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Overdue Books */}
        <div className="saas-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Overdue Books</h2>
            <Link to="/return" className="text-xs font-semibold text-red-600 hover:underline">
              Process Returns
            </Link>
          </div>
          {overdueRecords.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No overdue books right now.</p>
          ) : (
            <div className="space-y-3">
              {overdueRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl bg-red-50/70 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {rec.bookTitle}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Member: {rec.memberName}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold shrink-0">
                      ${rec.fineAmount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-red-600 dark:text-red-400 mt-2 font-medium">
                    <span>Due: {rec.dueDate}</span>
                    <span>{rec.overdueDays} days overdue</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
