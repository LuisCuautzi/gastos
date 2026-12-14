import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface MonthTrend {
    month: string;
    ingresos: number;
    gastos: number;
}

const money = (value: number) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);

const compact = (value: number) =>
    new Intl.NumberFormat('es-MX', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

const shortMonth = (ym: string) =>
    new Date(`${ym}-01T00:00:00`).toLocaleDateString('es-MX', { month: 'short' });

export default function TrendBars({ data }: { data: MonthTrend[] }) {
    return (
        <div className="h-72 w-full text-muted-foreground">
            <ResponsiveContainer>
                <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" strokeOpacity={0.15} />
                    <XAxis dataKey="month" tickFormatter={shortMonth} tick={{ fill: 'currentColor', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={compact} tick={{ fill: 'currentColor', fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
                    <Tooltip
                        formatter={(value) => money(Number(value))}
                        labelFormatter={(label) => shortMonth(String(label))}
                        cursor={{ fill: 'currentColor', fillOpacity: 0.05 }}
                    />
                    <Legend />
                    <Bar dataKey="ingresos" name="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="gastos" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}