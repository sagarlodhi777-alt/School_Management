import React, { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import AccountantLayout from '@/Layouts/AccountantLayout';
import TeacherLayout from '@/Layouts/TeacherLayout';
import StudentLayout from '@/Layouts/StudentLayout';
import ParentLayout from '@/Layouts/ParentLayout';
import Card from '@/Components/UI/Card';
import MiniBarChart from '@/Components/UI/MiniBarChart';

function StatCard({ title, value, icon: Icon }) {
    return (
        <Card className="p-4">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</div>
                    <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{value}</div>
                </div>
                {Icon && (
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                        <Icon className="h-4 w-4" />
                    </div>
                )}
            </div>
        </Card>
    );
}
import {
    FileText,
    FileSpreadsheet,
    Download,
    Filter,
    Calendar,
    Clock,
    Trash2,
    RefreshCw,
    BarChart3,
    CheckSquare,
    Pause,
    Play,
    ShieldCheck,
} from 'lucide-react';

const LAYOUTS = {
    admin: AdminLayout,
    accountant: AccountantLayout,
    teacher: TeacherLayout,
    student: StudentLayout,
    parent: ParentLayout,
};

const CATEGORY_LABELS = {
    all: 'All Modules',
    students: 'Students',
    attendance: 'Attendance',
    finance: 'Finance & Accounts',
    examinations: 'Examinations',
    staff: 'Staff & Payroll',
    transport: 'Transport',
    library: 'Library',
};

export default function ReportCenter({
    panel = 'admin',
    stats = {},
    catalog = {},
    selectedKey,
    filters: initialFilters = {},
    preview = null,
    history = [],
    schedules = [],
    retentionDays = 30,
    options = {},
}) {
    const Layout = LAYOUTS[panel] || AdminLayout;
    const [activeTab, setActiveTab] = useState('builder');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [filters, setFilters] = useState(initialFilters || {});
    const [selectedColumns, setSelectedColumns] = useState(
        preview?.columns ? Object.keys(preview.columns) : []
    );
    const [orientation, setOrientation] = useState('portrait');
    const [asyncExport, setAsyncExport] = useState(false);
    const [page, setPage] = useState(1);
    const pageSize = 20;

    const currentDef = catalog[selectedKey] || {};
    const supportedFilters = currentDef.filters || [];
    const allColumns = preview?.all_columns || currentDef.columns || {};

    const catalogEntries = useMemo(() => {
        return Object.entries(catalog).filter(([, def]) =>
            categoryFilter === 'all' ? true : def.category === categoryFilter
        );
    }, [catalog, categoryFilter]);

    const moduleChartData = useMemo(() => {
        const dist = stats.module_distribution || {};
        return Object.entries(dist).map(([key, value]) => ({
            label: CATEGORY_LABELS[key] || key,
            value: Number(value || 0),
        }));
    }, [stats.module_distribution]);

    const applyPreview = (nextKey = selectedKey, nextFilters = filters, nextCols = selectedColumns) => {
        setPage(1);
        router.get(
            '/reports/center',
            {
                report_key: nextKey,
                ...nextFilters,
                columns: nextCols.length ? nextCols.join(',') : undefined,
                preview: 1,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSelectReport = (key) => {
        const def = catalog[key];
        const cols = def?.columns ? Object.keys(def.columns) : [];
        setSelectedColumns(cols);
        applyPreview(key, filters, cols);
    };

    const resetFilters = () => {
        const cols = currentDef.columns ? Object.keys(currentDef.columns) : [];
        setFilters({});
        setSelectedColumns(cols);
        applyPreview(selectedKey, {}, cols);
    };

    const toggleColumn = (colKey) => {
        setSelectedColumns((prev) =>
            prev.includes(colKey) ? prev.filter((c) => c !== colKey) : [...prev, colKey]
        );
    };

    const triggerExport = (format) => {
        router.post(
            '/reports/generate',
            {
                report_key: selectedKey,
                format,
                orientation,
                filters,
                columns: selectedColumns,
                async: asyncExport,
            },
            {
                preserveScroll: true,
                onSuccess: () => setActiveTab('history'),
            }
        );
    };

    const scheduleForm = useForm({
        report_key: selectedKey || '',
        format: 'pdf',
        frequency: 'monthly',
        recipient_type: 'admin',
        recipient_ids: options.admins?.length ? [options.admins[0].id] : [],
    });

    const retentionForm = useForm({
        retention_days: retentionDays,
    });

    const previewRows = preview?.rows || [];
    const totalPages = Math.max(1, Math.ceil(previewRows.length / pageSize));
    const pagedRows = previewRows.slice((page - 1) * pageSize, page * pageSize);

    return (
        <Layout title="Reports & PDF Generation Center">
            <Head title="Reports & Analytics Center" />

            <div className="space-y-6">
                {/* Header & Navigation Tabs */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                            Reports &amp; Document Generation Center
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Role-scoped analytics, dynamic report builder, and secure PDF / Excel / CSV exports.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { id: 'builder', label: 'Report Builder' },
                            { id: 'history', label: `History (${history.length})` },
                            ...(panel === 'admin'
                                ? [{ id: 'schedules', label: `Schedules (${schedules.length})` }]
                                : []),
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                                    activeTab === tab.id
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Dashboard KPI Cards */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                    <StatCard title="Available Reports" value={stats.total_available ?? 0} icon={BarChart3} />
                    <StatCard title="Generated Today" value={stats.generated_today ?? 0} icon={Clock} />
                    <StatCard title="This Month" value={stats.generated_month ?? 0} icon={Calendar} />
                    <StatCard title="PDF Exports" value={stats.pdf_count ?? 0} icon={FileText} />
                    <StatCard title="Excel Exports" value={stats.xlsx_count ?? 0} icon={FileSpreadsheet} />
                    <StatCard title="CSV Exports" value={stats.csv_count ?? 0} icon={Download} />
                </div>

                {activeTab === 'builder' && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left Sidebar: Module & Report Picker + Analytics */}
                        <div className="space-y-6 lg:col-span-4">
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    1. Select Category &amp; Report
                                </h2>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                >
                                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                                        <option key={k} value={k}>
                                            {label}
                                        </option>
                                    ))}
                                </select>

                                <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                                    {catalogEntries.map(([key, def]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => handleSelectReport(key)}
                                            className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                                                selectedKey === key
                                                    ? 'bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-300 dark:bg-indigo-900/40 dark:text-indigo-200'
                                                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50'
                                            }`}
                                        >
                                            <div>{def.name}</div>
                                            <div className="text-xs text-slate-400">
                                                {CATEGORY_LABELS[def.category] || def.category}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Module Distribution Chart */}
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Module Generation Distribution
                                </h3>
                                {moduleChartData.length > 0 ? (
                                    <MiniBarChart data={moduleChartData} />
                                ) : (
                                    <p className="text-xs text-slate-400">
                                        Generate reports to populate module distribution analytics.
                                    </p>
                                )}
                            </div>

                            {/* Frequent Reports */}
                            {(stats.frequent_reports || []).length > 0 && (
                                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                    <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Frequently Used Reports
                                    </h3>
                                    <div className="space-y-1.5">
                                        {stats.frequent_reports.map((item) => (
                                            <button
                                                key={item.report_key}
                                                type="button"
                                                onClick={() => handleSelectReport(item.report_key)}
                                                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-700"
                                            >
                                                <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                                                    {item.report_name}
                                                </span>
                                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                                    {item.hits}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Area: Filters, Columns, Export Actions, Live Preview */}
                        <div className="space-y-5 lg:col-span-8">
                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                            {currentDef.name || 'Report Preview'}
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Customize filters and columns, preview live data, or export cleanly.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" /> Reset Filters
                                    </button>
                                </div>

                                {/* Dynamic Filters Grid */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {supportedFilters.includes('search') && (
                                        <input
                                            type="text"
                                            placeholder="Search keyword..."
                                            value={filters.search || ''}
                                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        />
                                    )}

                                    {supportedFilters.includes('academic_year_id') && (
                                        <select
                                            value={filters.academic_year_id || ''}
                                            onChange={(e) => setFilters({ ...filters, academic_year_id: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        >
                                            <option value="">All Academic Years</option>
                                            {(options.academicYears || []).map((y) => (
                                                <option key={y.id} value={y.id}>
                                                    {y.name}
                                                </option>
                                            ))}
                                        </select>
                                    )}

                                    {supportedFilters.includes('school_class_id') && (
                                        <select
                                            value={filters.school_class_id || ''}
                                            onChange={(e) => setFilters({ ...filters, school_class_id: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        >
                                            <option value="">All Classes</option>
                                            {(options.classes || []).map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    )}

                                    {supportedFilters.includes('examination_id') && (
                                        <select
                                            value={filters.examination_id || ''}
                                            onChange={(e) => setFilters({ ...filters, examination_id: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        >
                                            <option value="">All Examinations</option>
                                            {(options.examinations || []).map((ex) => (
                                                <option key={ex.id} value={ex.id}>
                                                    {ex.name}
                                                </option>
                                            ))}
                                        </select>
                                    )}

                                    {panel === 'parent' && supportedFilters.includes('student_id') && (
                                        <select
                                            value={filters.student_id || ''}
                                            onChange={(e) => setFilters({ ...filters, student_id: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        >
                                            <option value="">All Linked Children</option>
                                            {(options.children || []).map((ch) => (
                                                <option key={ch.id} value={ch.id}>
                                                    {ch.name} ({ch.admission_no})
                                                </option>
                                            ))}
                                        </select>
                                    )}

                                    {supportedFilters.includes('date_from') && (
                                        <input
                                            type="date"
                                            value={filters.date_from || ''}
                                            onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        />
                                    )}

                                    {supportedFilters.includes('date_to') && (
                                        <input
                                            type="date"
                                            value={filters.date_to || ''}
                                            onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        />
                                    )}

                                    {supportedFilters.includes('status') && (
                                        <input
                                            type="text"
                                            placeholder="Status (e.g. active, pending)"
                                            value={filters.status || ''}
                                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        />
                                    )}
                                </div>

                                {/* Column Selection */}
                                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-700">
                                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        <CheckSquare className="h-3.5 w-3.5" /> Visible Columns
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {Object.entries(allColumns).map(([colKey, label]) => (
                                            <label
                                                key={colKey}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs dark:border-slate-700 dark:text-slate-200"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedColumns.includes(colKey)}
                                                    onChange={() => toggleColumn(colKey)}
                                                />
                                                {label}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Action Bar */}
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => applyPreview(selectedKey, filters, selectedColumns)}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                        >
                                            <Filter className="h-4 w-4" /> Preview Report
                                        </button>

                                        <select
                                            value={orientation}
                                            onChange={(e) => setOrientation(e.target.value)}
                                            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                                        >
                                            <option value="portrait">A4 Portrait</option>
                                            <option value="landscape">A4 Landscape</option>
                                        </select>

                                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                                            <input
                                                type="checkbox"
                                                checked={asyncExport}
                                                onChange={(e) => setAsyncExport(e.target.checked)}
                                            />
                                            Queue Background
                                        </label>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => triggerExport('pdf')}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                                        >
                                            <FileText className="h-3.5 w-3.5" /> Export PDF
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => triggerExport('xlsx')}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                                        >
                                            <FileSpreadsheet className="h-3.5 w-3.5" /> Export Excel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => triggerExport('csv')}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                                        >
                                            <Download className="h-3.5 w-3.5" /> Export CSV
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Summary Badges & Data Table */}
                            {preview && (
                                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                    {Object.keys(preview.summary || {}).length > 0 && (
                                        <div className="mb-4 flex flex-wrap gap-3">
                                            {Object.entries(preview.summary).map(([k, v]) => (
                                                <div
                                                    key={k}
                                                    className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs dark:bg-indigo-900/30"
                                                >
                                                    <span className="text-indigo-600 dark:text-indigo-300">{k}: </span>
                                                    <span className="font-bold text-slate-900 dark:text-white">{v}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700">
                                                    <th className="px-3 py-2 w-14">S No.</th>
                                                    {Object.entries(preview.columns || {}).map(([colKey, label]) => (
                                                        <th key={colKey} className="px-3 py-2">
                                                            {label}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                                {pagedRows.length > 0 ? (
                                                    pagedRows.map((row, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                                                            <td className="px-3 py-2 text-xs text-slate-400">
                                                                {(page - 1) * pageSize + idx + 1}
                                                            </td>
                                                            {Object.keys(preview.columns || {}).map((colKey) => (
                                                                <td key={colKey} className="px-3 py-2 text-slate-700 dark:text-slate-200">
                                                                    {row[colKey]}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td
                                                            colSpan={Object.keys(preview.columns || {}).length + 1}
                                                            className="py-8 text-center text-sm text-slate-400"
                                                        >
                                                            No records match the selected filters.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {totalPages > 1 && (
                                        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                                            <span>
                                                Page {page} of {totalPages} ({previewRows.length} total rows)
                                            </span>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    disabled={page <= 1}
                                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                                    className="rounded border px-2.5 py-1 disabled:opacity-40"
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={page >= totalPages}
                                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                                    className="rounded border px-2.5 py-1 disabled:opacity-40"
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'history' && (
                    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                Generated Report History &amp; Secure Downloads
                            </h2>
                            {panel === 'admin' && (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        retentionForm.post('/admin/reports/retention');
                                    }}
                                    className="flex items-center gap-2 text-xs"
                                >
                                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                    <span>Retention (days):</span>
                                    <input
                                        type="number"
                                        min={1}
                                        max={365}
                                        value={retentionForm.data.retention_days}
                                        onChange={(e) => retentionForm.setData('retention_days', Number(e.target.value))}
                                        className="w-20 rounded border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-900"
                                    />
                                    <button
                                        type="submit"
                                        className="rounded bg-indigo-600 px-2.5 py-1 font-medium text-white hover:bg-indigo-700"
                                    >
                                        Save
                                    </button>
                                </form>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700">
                                        <th className="px-3 py-2 w-14">S No.</th>
                                        <th className="px-3 py-2">Report Name</th>
                                        <th className="px-3 py-2">Format</th>
                                        <th className="px-3 py-2">Rows</th>
                                        <th className="px-3 py-2">Status</th>
                                        <th className="px-3 py-2">Downloads</th>
                                        <th className="px-3 py-2">Generated At</th>
                                        <th className="px-3 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                    {history.map((item, idx) => (
                                        <tr key={item.id}>
                                            <td className="px-3 py-2 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                            <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                                                {item.report_name}
                                            </td>
                                            <td className="px-3 py-2 uppercase">{item.format}</td>
                                            <td className="px-3 py-2">{item.row_count}</td>
                                            <td className="px-3 py-2">
                                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2">{item.download_count}</td>
                                            <td className="px-3 py-2 text-xs text-slate-500">
                                                {new Date(item.created_at).toLocaleString()}
                                            </td>
                                            <td className="px-3 py-2 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    {item.status === 'completed' && (
                                                        <a
                                                            href={`/reports/history/${item.id}/download`}
                                                            className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                                                        >
                                                            <Download className="h-3 w-3" /> Download
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => router.delete(`/reports/history/${item.id}`)}
                                                        className="rounded p-1 text-rose-600 hover:bg-rose-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {history.length === 0 && (
                                        <tr>
                                            <td colSpan={8} className="py-8 text-center text-slate-400">
                                                No generated reports yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'schedules' && panel === 'admin' && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                scheduleForm.post('/admin/reports/schedules');
                            }}
                            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 lg:col-span-4"
                        >
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                Create Scheduled Report
                            </h3>
                            <select
                                value={scheduleForm.data.report_key}
                                onChange={(e) => scheduleForm.setData('report_key', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
                            >
                                {Object.entries(catalog).map(([k, def]) => (
                                    <option key={k} value={k}>
                                        {def.name}
                                    </option>
                                ))}
                            </select>
                            <div className="grid grid-cols-2 gap-2">
                                <select
                                    value={scheduleForm.data.format}
                                    onChange={(e) => scheduleForm.setData('format', e.target.value)}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
                                >
                                    <option value="pdf">PDF</option>
                                    <option value="xlsx">Excel (.xlsx)</option>
                                    <option value="csv">CSV</option>
                                </select>
                                <select
                                    value={scheduleForm.data.frequency}
                                    onChange={(e) => scheduleForm.setData('frequency', e.target.value)}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                    <option value="academic_year">Academic Year</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                Schedule Recurring Report
                            </button>
                        </form>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 lg:col-span-8">
                            <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">
                                Active &amp; Paused Schedules
                            </h3>
                            <div className="space-y-2">
                                {schedules.map((s) => (
                                    <div
                                        key={s.id}
                                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
                                    >
                                        <div>
                                            <div className="font-medium text-slate-800 dark:text-slate-200">
                                                {s.report_name} ({s.format.toUpperCase()})
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Frequency: {s.frequency} • Recipient: {s.recipient_type} • Status: {s.status}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/admin/reports/schedules/${s.id}/toggle`)}
                                            className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium"
                                        >
                                            {s.status === 'active' ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                                            {s.status === 'active' ? 'Pause' : 'Resume'}
                                        </button>
                                    </div>
                                ))}
                                {schedules.length === 0 && (
                                    <p className="text-sm text-slate-400">No scheduled reports configured yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
