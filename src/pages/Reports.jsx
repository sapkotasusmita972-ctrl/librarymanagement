import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download, Printer, FileBarChart2 } from 'lucide-react';
import { useLibrary, calcOverdueDays } from '../context/LibraryContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import { MONTHLY_STATS_SEED } from '../data/mockData';

const REPORT_TABS = [
  { id: 'books', label: 'Total Books' },
  { id: 'issued', label: 'Issued Books' },
  { id: 'returned', label: 'Returned Books' },
  { id: 'overdue', label: 'Overdue Books' },
  { id: 'members', label: 'Member Activity' },
  { id: 'fines', label: 'Fine Collection' },
  { id: 'categories', label: 'Category-wise' },
];

const COLORS = ['#3157D5', '#8B5CF6', '#0EA5E9', '#16A34A', '#F59E0B', '#EC4899'];

export default function Reports() {
  const { books, members, issues, fines, categories, settings } = useLibrary();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('books');
  const [period, setPeriod] = useState('monthly');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');

  const chartSeries = useMemo(() => {
    if (period === 'yearly') {
      return [
        { label: '2023', issued: 1240, returned: 1180, fines: 420, members: 210 },
        { label: '2024', issued: 1580, returned: 1510, fines: 510, members: 295 },
        { label: '2025', issued: 1890, returned: 1810, fines: 480, members: 340 },
        { label: '2026', issued: 2140, returned: 2050, fines: 560, members: 410 },
      ];
    }
    return MONTHLY_STATS_SEED.map((m) => ({
      label: m.month,
      issued: m.issued,
      returned: m.returned,
      fines: Math.round(m.issued * 1.4),
      members: m.members,
    }));
  }, [period]);

  const categoryChartData = useMemo(() => {
    return categories.map((c) => ({
      name: c.name,
      value: books
        .filter((b) => b.category === c.name)
        .reduce((s, b) => s + Number(b.totalQuantity || 0), 0),
    }));
  }, [categories, books]);

  const reportData = useMemo(() => {
    switch (activeTab) {
      case 'books':
        return {
          columns: [
            { key: 'id', label: 'Book ID', sortable: true },
            { key: 'title', label: 'Title', sortable: true },
            { key: 'author', label: 'Author', sortable: true },
            { key: 'category', label: 'Category', sortable: true },
            { key: 'totalQuantity', label: 'Total', sortable: true },
            { key: 'availableQuantity', label: 'Available', sortable: true },
          ],
          rows: books,
        };
      case 'issued':
        return {
          columns: [
            { key: 'id', label: 'Issue ID', sortable: true },
            { key: 'memberName', label: 'Member', sortable: true },
            { key: 'bookTitle', label: 'Book', sortable: true },
            { key: 'issueDate', label: 'Issue Date', sortable: true },
            { key: 'dueDate', label: 'Due Date', sortable: true },
            { key: 'status', label: 'Status', sortable: true },
          ],
          rows: issues
            .filter((i) => i.status !== 'Returned' && i.issueDate >= dateFrom && i.issueDate <= dateTo)
            .map((i) => ({
              ...i,
              memberName: members.find((m) => m.id === i.memberId)?.name || i.memberId,
              bookTitle: books.find((b) => b.id === i.bookId)?.title || i.bookId,
            })),
        };
      case 'returned':
        return {
          columns: [
            { key: 'id', label: 'Issue ID', sortable: true },
            { key: 'memberName', label: 'Member', sortable: true },
            { key: 'bookTitle', label: 'Book', sortable: true },
            { key: 'issueDate', label: 'Issued', sortable: true },
            { key: 'returnDate', label: 'Returned', sortable: true },
          ],
          rows: issues
            .filter((i) => i.status === 'Returned')
            .map((i) => ({
              ...i,
              memberName: members.find((m) => m.id === i.memberId)?.name || i.memberId,
              bookTitle: books.find((b) => b.id === i.bookId)?.title || i.bookId,
            })),
        };
      case 'overdue':
        return {
          columns: [
            { key: 'id', label: 'Issue ID', sortable: true },
            { key: 'memberName', label: 'Member', sortable: true },
            { key: 'bookTitle', label: 'Book', sortable: true },
            { key: 'dueDate', label: 'Due Date', sortable: true },
            { key: 'overdueDays', label: 'Overdue Days', sortable: true },
            { key: 'fineAmount', label: 'Accrued Fine', sortable: true },
          ],
          rows: issues
            .filter((i) => i.status !== 'Returned' && calcOverdueDays(i.dueDate) > 0)
            .map((i) => {
              const days = calcOverdueDays(i.dueDate);
              return {
                ...i,
                memberName: members.find((m) => m.id === i.memberId)?.name || i.memberId,
                bookTitle: books.find((b) => b.id === i.bookId)?.title || i.bookId,
                overdueDays: days,
                fineAmount: `$${(days * settings.dailyFineRate).toFixed(2)}`,
              };
            }),
        };
      case 'members':
        return {
          columns: [
            { key: 'id', label: 'Member ID', sortable: true },
            { key: 'name', label: 'Name', sortable: true },
            { key: 'membershipType', label: 'Type', sortable: true },
            { key: 'membershipDate', label: 'Joined', sortable: true },
            { key: 'status', label: 'Status', sortable: true },
          ],
          rows: members,
        };
      case 'fines':
        return {
          columns: [
            { key: 'id', label: 'Fine ID', sortable: true },
            { key: 'memberName', label: 'Member', sortable: true },
            { key: 'overdueDays', label: 'Overdue Days', sortable: true },
            { key: 'amount', label: 'Amount ($)', sortable: true },
            { key: 'status', label: 'Status', sortable: true },
          ],
          rows: fines.map((f) => ({
            ...f,
            memberName: members.find((m) => m.id === f.memberId)?.name || f.memberId,
          })),
        };
      default:
        return {
          columns: [
            { key: 'id', label: 'Category ID', sortable: true },
            { key: 'name', label: 'Category', sortable: true },
            { key: 'titles', label: 'Unique Titles', sortable: true },
            { key: 'copies', label: 'Total Copies', sortable: true },
            { key: 'status', label: 'Status', sortable: true },
          ],
          rows: categories.map((c) => {
            const catBooks = books.filter((b) => b.category === c.name);
            return {
              ...c,
              titles: catBooks.length,
              copies: catBooks.reduce((s, b) => s + Number(b.totalQuantity || 0), 0),
            };
          }),
        };
    }
  }, [activeTab, books, members, issues, fines, categories, dateFrom, dateTo, settings.dailyFineRate]);

  const handleExportCSV = () => {
    const { columns, rows } = reportData;
    const header = columns.map((c) => `"${c.label}"`).join(',');
    const body = rows
      .map((r) => columns.map((c) => `"${String(r[c.key] ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const csv = `${header}\n${body}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lms-${activeTab}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast({
      type: 'success',
      title: 'CSV Exported',
      message: `Downloaded lms-${activeTab}-report.csv`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Reports & Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Comprehensive institutional metrics, multi-chart analytics, and CSV/print exports.
          </p>
        </div>
        <div className="flex items-center gap-2.5 no-print">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-secondary/20 inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="saas-card p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap gap-2">
          {REPORT_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === t.id
                  ? 'bg-secondary text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            <option value="monthly">Monthly View</option>
            <option value="yearly">Yearly View</option>
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />
        </div>
      </div>

      {/* 4 Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="saas-card p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Circulation Volume (Bar Chart)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="issued" name="Issued" fill="#3157D5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="returned" name="Returned" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Member Growth Trend (Line Chart)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="members"
                  name="New Members"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Fine Collection Trend (Area Chart)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="fines"
                  name="Fine Revenue ($)"
                  stroke="#F59E0B"
                  fill="#F59E0B"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Category Share (Pie Chart)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Report Data Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <FileBarChart2 className="w-5 h-5 text-secondary" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {REPORT_TABS.find((t) => t.id === activeTab)?.label} Report ({reportData.rows.length}{' '}
            records)
          </h2>
        </div>
        <DataTable columns={reportData.columns} data={reportData.rows} pageSize={10} />
      </div>
    </div>
  );
}
