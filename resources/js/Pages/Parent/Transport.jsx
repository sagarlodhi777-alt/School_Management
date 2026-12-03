import { Link } from '@inertiajs/react';
import { Bus, Clock, CreditCard, MapPin, Phone, UserCheck } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentTransport({ children = [], activeChild, allocation, transportFees = [] }) {
    return (
        <ParentLayout
            title="School Transport"
            subtitle={activeChild ? `Route, vehicle, stops, and transport fees for ${activeChild.name}` : 'Transportation details'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/transport" />

            {!allocation ? (
                <Card>
                    <EmptyState
                        icon={Bus}
                        accent="gold"
                        title="No active transport allocation"
                        description="This student is not currently assigned to a school transport route."
                    />
                </Card>
            ) : (
                <div className="space-y-6">
                    <div className="grid lg:grid-cols-2 gap-6">
                        <Card padding="p-6">
                            <CardHeader
                                icon={Bus}
                                iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                                title={allocation.route?.name || 'Assigned Route'}
                                subtitle={`Code: ${allocation.route?.code || '—'} · ${allocation.route?.starting_location} → ${allocation.route?.destination}`}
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
                                    <dd className="mt-1 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                        <UserCheck className="h-3.5 w-3.5 text-amber-600" />
                                        <span>{allocation.route?.driver?.full_name || 'Assigned Driver'}</span>
                                    </dd>
                                    {allocation.route?.driver?.contact_number && (
                                        <dd className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                            <Phone className="h-3 w-3" />
                                            <span>{allocation.route.driver.contact_number}</span>
                                        </dd>
                                    )}
                                </div>
                            </dl>
                        </Card>

                        <Card padding="p-6">
                            <CardHeader
                                icon={MapPin}
                                iconClassName="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900"
                                title="Pickup & Drop Stops"
                                subtitle="Scheduled stop timings"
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

                    <Card>
                        <CardHeader
                            icon={CreditCard}
                            iconClassName="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900"
                            title="Transport Fee & Payment History"
                            subtitle={`Configured Fee: $${Number(allocation.transport_fee_amount).toFixed(2)} (${allocation.billing_frequency})`}
                            action={
                                <Link href={`/parent/fees?student_id=${activeChild?.id}`} className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                                    Full Fee Ledger
                                </Link>
                            }
                        />
                        <div className="divide-y divide-stone-100 dark:divide-slate-800">
                            {transportFees.length === 0 ? (
                                <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No transport fee invoices generated yet.</p>
                            ) : (
                                transportFees.map((f) => (
                                    <div key={f.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-white">{f.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">Due: {f.due_date || '—'}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-slate-900 dark:text-white tabular-nums">${Number(f.net_amount).toFixed(2)}</span>
                                            <StatusBadge status={f.status} />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>
            )}
        </ParentLayout>
    );
}
