import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Bus,
    CreditCard,
    Route,
    UserCheck,
    Users,
    Wrench,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Card, { CardHeader } from '../../../Components/UI/Card';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TransportDashboard({
    stats,
    recentAllocations = [],
    recentVehicles = [],
    upcomingMaintenance = [],
    routesOverview = [],
    driversOverview = [],
}) {
    const kpis = [
        { label: 'Total Vehicles', value: stats.totalVehicles, sub: `${stats.activeVehicles} active · ${stats.inactiveVehicles} inactive`, icon: Bus, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40' },
        { label: 'Total Drivers', value: stats.totalDrivers, sub: 'Registered fleet drivers', icon: UserCheck, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950/40' },
        { label: 'Active Routes', value: stats.activeRoutes, sub: 'Operational bus routes', icon: Route, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40' },
        { label: 'Transport Students', value: stats.totalTransportStudents, sub: `${stats.availableSeats} seats available`, icon: Users, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
        { label: 'Monthly Transport Fee', value: `$${Number(stats.monthlyTransportCollection || 0).toFixed(2)}`, sub: `$${Number(stats.pendingTransportFees || 0).toFixed(2)} pending`, icon: CreditCard, color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
        { label: 'Upcoming Maintenance', value: stats.upcomingMaintenance, sub: 'Scheduled or overdue', icon: Wrench, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40' },
    ];

    return (
        <AdminLayout
            title="Transport Dashboard"
            subtitle="Fleet overview, routes, student allocations, transport fees, and maintenance"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/admin/transport/allocations"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#0D9488] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                    >
                        <span>Allocate Student</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                        href="/admin/transport/reports"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                        <span>Reports</span>
                    </Link>
                </div>
            }
        >
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {kpis.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Card key={item.label} padding="p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.label}</p>
                                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{item.value}</p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
                                </div>
                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-7">
                    <CardHeader
                        icon={Users}
                        title="Recent Student Allocations"
                        subtitle="Latest active transport assignments"
                        action={<Link href="/admin/transport/allocations" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">Manage</Link>}
                    />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentAllocations.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No student allocations yet.</p>
                        ) : (
                            recentAllocations.map((a) => (
                                <div key={a.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{a.student?.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {a.route?.name} · {a.vehicle?.registration_number} · Stop: {a.pickup_stop?.stop_name}
                                        </p>
                                    </div>
                                    <StatusBadge status={a.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card className="lg:col-span-5">
                    <CardHeader
                        icon={AlertTriangle}
                        iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900"
                        title="Upcoming Maintenance"
                        subtitle="Scheduled & overdue vehicle services"
                        action={<Link href="/admin/transport/vehicles" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">View Fleet</Link>}
                    />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {upcomingMaintenance.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No pending maintenance tasks.</p>
                        ) : (
                            upcomingMaintenance.map((m) => (
                                <div key={m.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{m.vehicle?.registration_number} — {m.service_type}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Date: {m.maintenance_date} · ${Number(m.cost).toFixed(2)}</p>
                                    </div>
                                    <StatusBadge status={m.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader
                        icon={Route}
                        title="Routes Overview"
                        subtitle="Active routes, assigned vehicles, and seat occupancy"
                        action={<Link href="/admin/transport/routes" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">All Routes</Link>}
                    />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {routesOverview.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No routes configured yet.</p>
                        ) : (
                            routesOverview.map((r) => (
                                <div key={r.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{r.name} ({r.code})</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {r.stops_count} stops · {r.allocations_count} students · {r.driver?.full_name || 'No driver'}
                                        </p>
                                    </div>
                                    <StatusBadge status={r.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <CardHeader
                        icon={Bus}
                        title="Recently Added Vehicles"
                        subtitle="Fleet capacity & status"
                        action={<Link href="/admin/transport/vehicles" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">Manage Vehicles</Link>}
                    />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentVehicles.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No vehicles registered yet.</p>
                        ) : (
                            recentVehicles.map((v) => (
                                <div key={v.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{v.name} ({v.registration_number})</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {v.active_allocations_count} / {v.seating_capacity} seats occupied · {v.fuel_type.toUpperCase()}
                                        </p>
                                    </div>
                                    <StatusBadge status={v.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
}
