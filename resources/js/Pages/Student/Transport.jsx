import { Bus, Clock, MapPin } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentTransport({ allocation }) {
    return (
        <StudentLayout title="My Transport" subtitle="View your assigned school bus route, vehicle, and stop timings">
            {!allocation ? (
                <Card>
                    <EmptyState
                        icon={Bus}
                        accent="gold"
                        title="No active transport allocation"
                        description="You are not currently assigned to a school transport route."
                    />
                </Card>
            ) : (
                <div className="grid lg:grid-cols-2 gap-6">
                    <Card padding="p-6">
                        <CardHeader
                            icon={Bus}
                            iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                            title={allocation.route?.name || 'Assigned Route'}
                            subtitle={`${allocation.route?.starting_location} → ${allocation.route?.destination}`}
                            action={<StatusBadge status={allocation.status} />}
                        />
                        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Vehicle</dt>
                                <dd className="mt-1 font-bold text-slate-900 dark:text-white">{allocation.vehicle?.name}</dd>
                                <dd className="text-xs font-mono text-slate-500 dark:text-slate-400">{allocation.vehicle?.registration_number}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Driver</dt>
                                <dd className="mt-1 font-bold text-slate-900 dark:text-white">{allocation.route?.driver?.full_name || 'Assigned'}</dd>
                            </div>
                        </dl>
                    </Card>

                    <Card padding="p-6">
                        <CardHeader
                            icon={MapPin}
                            iconClassName="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900"
                            title="My Stops & Timings"
                            subtitle="Scheduled pickup and drop-off"
                        />
                        <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                            <div className="rounded-xl border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5">
                                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Pickup Stop</p>
                                <p className="mt-1 font-bold text-slate-900 dark:text-white">{allocation.pickup_stop?.stop_name}</p>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{allocation.pickup_stop?.pickup_time}</span>
                                </p>
                            </div>
                            <div className="rounded-xl border border-amber-200/70 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3.5">
                                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">Drop Stop</p>
                                <p className="mt-1 font-bold text-slate-900 dark:text-white">{allocation.drop_stop?.stop_name}</p>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{allocation.drop_stop?.drop_time}</span>
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </StudentLayout>
    );
}
