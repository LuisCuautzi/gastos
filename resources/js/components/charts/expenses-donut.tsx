import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export interface CategoryTotal {
    name: string;
    color: string;
    total: number;
}

const money = (value: number) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);

export default function ExpensesDonut({ data }: { data: CategoryTotal[] }) {
    const total = data.reduce((sum, c) => sum + c.total, 0);

    if (data.length === 0) {
        return <p className="py-16 text-center text-sm text-muted-foreground">Sin gastos este mes.</p>;
    }

    return (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-52 w-52 shrink-0">
                <ResponsiveContainer>
                    <PieChart>
                        <Pie data={data} dataKey="total" nameKey="name" innerRadius="65%" outerRadius="100%" paddingAngle={2} stroke="none">
                            {data.map((c) => (
                                <Cell key={c.name} fill={c.color} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => money(Number(value))} />
                    </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs text-muted-foreground">Total</span>
                    <span className="font-semibold">{money(total)}</span>
                </div>
            </div>

            <ul className="w-full space-y-2 text-sm">
                {data.map((c) => (
                    <li key={c.name} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                        <span className="flex-1 truncate">{c.name}</span>
                        <span className="text-muted-foreground">{((c.total / total) * 100).toFixed(0)}%</span>
                        <span className="w-24 text-right font-medium">{money(c.total)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}