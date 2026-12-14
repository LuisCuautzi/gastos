export interface Budget {
    id: number;
    name: string;
    color: string;
    budget: number;
    spent: number;
}

const money = (value: number) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);

function barColor(pct: number) {
    if (pct > 100) return 'bg-red-500';
    if (pct >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
}

export default function BudgetList({ budgets }: { budgets: Budget[] }) {
    if (budgets.length === 0) {
        return (
            <p className="py-8 text-center text-sm text-muted-foreground">
                Ninguna categoría tiene presupuesto. Agrégalo desde Categorías.
            </p>
        );
    }

    return (
        <ul className="space-y-5">
            {budgets.map((b) => {
                const pct = (b.spent / b.budget) * 100;
                const restante = b.budget - b.spent;

                return (
                    <li key={b.id}>
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                            <span className="flex items-center gap-2 font-medium">
                                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                                {b.name}
                            </span>
                            <span className="text-muted-foreground">
                                {money(b.spent)} / {money(b.budget)}
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div className={`h-full rounded-full transition-all ${barColor(pct)}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                        </div>

                        <p className={`mt-1 text-xs ${pct > 100 ? 'text-red-600' : 'text-muted-foreground'}`}>
                            {pct > 100
                                ? `Te pasaste por ${money(Math.abs(restante))}`
                                : `Te quedan ${money(restante)} (${pct.toFixed(0)}% usado)`}
                        </p>
                    </li>
                );
            })}
        </ul>
    );
}