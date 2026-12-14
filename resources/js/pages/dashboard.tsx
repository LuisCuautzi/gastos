import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { dashboard } from '@/routes';

import ExpensesDonut, { type CategoryTotal } from '@/components/charts/expenses-donut';
import TrendBars, { type MonthTrend } from '@/components/charts/trend-bars';

import BudgetList, { type Budget } from '@/components/budget-list';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Totals {
    ingresos: number;
    gastos: number;
    balance: number;
}

interface RecentTransaction {
    id: number;
    amount: string;
    date: string;
    description: string | null;
    category: { name: string; type: 'ingreso' | 'gasto'; color: string };
}

interface Props {
    month: string;
    current: Totals;
    previous: Totals;
    recent: RecentTransaction[];
    byCategory: CategoryTotal[];
    trend: MonthTrend[];
}

const money = (value: number | string) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value));

const monthLabel = (month: string) =>
    new Date(`${month}-01T00:00:00`).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });

// % de cambio contra el mes anterior (null si el mes anterior fue 0)
const change = (actual: number, anterior: number) =>
    anterior === 0 ? null : ((actual - anterior) / Math.abs(anterior)) * 100;

function StatCard({
    title,
    value,
    previous,
    icon,
    higherIsGood = true,
}: {
    title: string;
    value: number;
    previous: number;
    icon: ReactNode;
    higherIsGood?: boolean;
}) {
    const pct = change(value, previous);
    const isGood = pct === null ? null : higherIsGood ? pct >= 0 : pct <= 0;

    return (
        <div className="rounded-xl border p-5">
            <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-sm font-medium">{title}</span>
                {icon}
            </div>
            <p className="mt-3 text-2xl font-semibold">{money(value)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
                {pct === null ? (
                    'Sin datos del mes anterior'
                ) : (
                    <>
                        <span className={isGood ? 'text-emerald-600' : 'text-red-600'}>
                            {pct >= 0 ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%
                        </span>{' '}
                        vs. mes anterior
                    </>
                )}
            </p>
        </div>
    );
}

export default function Dashboard({ month, current, previous, recent, byCategory, trend, budgets }: Props) {
    const excedidos = budgets.filter((b) => b.spent > b.budget);
    const changeMonth = (value: string) => {
        router.get(dashboard.url(), { month: value }, { preserveScroll: true, replace: true });
    };

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Resumen</h1>
                        <p className="text-sm capitalize text-muted-foreground">{monthLabel(month)}</p>
                    </div>
                    <Input type="month" value={month} onChange={(e) => changeMonth(e.target.value)} className="w-auto" />
                </div>

                {excedidos.length > 0 && (
                    <Alert variant="destructive">
                        <AlertTriangle />
                        <AlertTitle>Presupuesto rebasado</AlertTitle>
                        <AlertDescription>
                            Te pasaste en: {excedidos.map((b) => b.name).join(', ')}.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-4 md:grid-cols-3">
                    <StatCard
                        title="Ingresos"
                        value={current.ingresos}
                        previous={previous.ingresos}
                        icon={<TrendingUp className="h-5 w-5 text-emerald-600" />}
                    />
                    <StatCard
                        title="Gastos"
                        value={current.gastos}
                        previous={previous.gastos}
                        icon={<TrendingDown className="h-5 w-5 text-red-600" />}
                        higherIsGood={false}
                    />
                    <StatCard
                        title="Balance"
                        value={current.balance}
                        previous={previous.balance}
                        icon={<Wallet className="h-5 w-5" />}
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <section className="rounded-xl border p-5">
                        <h2 className="mb-4 font-semibold">Gastos por categoría</h2>
                        <ExpensesDonut data={byCategory} />
                    </section>

                    <section className="rounded-xl border p-5">
                        <h2 className="mb-4 font-semibold">Últimos 6 meses</h2>
                        <TrendBars data={trend} />
                    </section>
                </div>

                <section className="rounded-xl border p-5">
                    <h2 className="mb-4 font-semibold">Presupuestos</h2>
                    <BudgetList budgets={budgets} />
                </section>

                <section className="rounded-xl border">
                    <div className="flex items-center justify-between border-b px-5 py-4">
                        <h2 className="font-semibold">Últimos movimientos</h2>
                        <Link href={`/transactions?month=${month}`} className="text-sm text-muted-foreground hover:underline">
                            Ver todos →
                        </Link>
                    </div>

                    {recent.length === 0 ? (
                        <p className="px-5 py-10 text-center text-sm text-muted-foreground">No hay movimientos este mes.</p>
                    ) : (
                        <ul>
                            {recent.map((t) => (
                                <li key={t.id} className="flex items-center gap-3 border-b px-5 py-3 last:border-0">
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: t.category.color }} />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{t.category.name}</p>
                                        <p className="truncate text-xs text-muted-foreground">{t.description ?? '—'}</p>
                                    </div>
                                    <span
                                        className={`text-sm font-medium ${
                                            t.category.type === 'ingreso' ? 'text-emerald-600' : 'text-red-600'
                                        }`}
                                    >
                                        {t.category.type === 'ingreso' ? '+' : '−'}
                                        {money(t.amount)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};