import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import transactionsRoutes from '@/routes/transactions';

type Tipo = 'ingreso' | 'gasto';

interface Category {
    id: number;
    name: string;
    type: Tipo;
    color: string;
}

interface Transaction {
    id: number;
    category_id: number;
    amount: string;
    date: string;
    description: string | null;
    category: Category;
}

interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Props {
    transactions: Paginated<Transaction>;
    categories: Category[];
    filters: { month: string; category_id: number | null };
}

const money = (value: string | number) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value));

const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });

// "Hoy" en hora local (toISOString() da la fecha en UTC)
const today = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
};

export default function TransactionsIndex({ transactions, categories, filters }: Props) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Transaction | null>(null);
    const flash = usePage().props.flash as { warning: string | null } | undefined;

    const form = useForm({
        category_id: '',
        amount: '',
        date: today(),
        description: '',
    });

    const applyFilters = (changes: Partial<Props['filters']>) => {
        router.get(
            transactionsRoutes.index.url(),
            { ...filters, ...changes },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.setData('date', today());
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (t: Transaction) => {
        setEditing(t);
        form.clearErrors();
        form.setData({
            category_id: String(t.category_id),
            amount: t.amount,
            date: t.date,
            description: t.description ?? '',
        });
        setOpen(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };

        if (editing) {
            form.put(transactionsRoutes.update.url(editing.id), options);
        } else {
            form.post(transactionsRoutes.store.url(), options);
        }
    };

    const destroy = (t: Transaction) => {
        if (!confirm('¿Eliminar este movimiento?')) return;
        router.delete(transactionsRoutes.destroy.url(t.id), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Movimientos" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold">Movimientos</h1>
                    <Button onClick={openCreate}>
                        <Plus /> Nuevo movimiento
                    </Button>
                </div>

                {flash?.warning && (
                    <Alert variant="destructive">
                        <AlertTriangle />
                        <AlertDescription>{flash.warning}</AlertDescription>
                    </Alert>
                )}

                {/* Filtros */}
                <div className="flex flex-wrap gap-3">
                    <Input
                        type="month"
                        value={filters.month}
                        onChange={(e) => applyFilters({ month: e.target.value })}
                        className="w-auto"
                    />
                    <select
                        value={filters.category_id ?? ''}
                        onChange={(e) => applyFilters({ category_id: e.target.value ? Number(e.target.value) : null })}
                        className="h-9 rounded-md border bg-transparent px-3 text-sm"
                    >
                        <option value="">Todas las categorías</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Tabla */}
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">Fecha</th>
                                <th className="px-4 py-3 font-medium">Categoría</th>
                                <th className="px-4 py-3 font-medium">Descripción</th>
                                <th className="px-4 py-3 text-right font-medium">Monto</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.data.map((t) => (
                                <tr key={t.id} className="border-b last:border-0">
                                    <td className="whitespace-nowrap px-4 py-3">{formatDate(t.date)}</td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.category.color }} />
                                        {t.category.name}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">{t.description ?? '—'}</td>
                                    <td
                                        className={`whitespace-nowrap px-4 py-3 text-right font-medium ${
                                            t.category.type === 'ingreso' ? 'text-emerald-600' : 'text-red-600'
                                        }`}
                                    >
                                        {t.category.type === 'ingreso' ? '+' : '−'}
                                        {money(t.amount)}
                                    </td>
                                    <td className="whitespace-nowrap px-2 py-1 text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                                            <Pencil />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => destroy(t)}>
                                            <Trash2 />
                                        </Button>
                                    </td>
                                </tr>
                            ))}

                            {transactions.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                                        No hay movimientos con estos filtros.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                {transactions.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Página {transactions.current_page} de {transactions.last_page} · {transactions.total} movimientos
                        </span>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" disabled={!transactions.prev_page_url} asChild={!!transactions.prev_page_url}>
                                {transactions.prev_page_url ? (
                                    <Link href={transactions.prev_page_url} preserveScroll>Anterior</Link>
                                ) : (
                                    <span>Anterior</span>
                                )}
                            </Button>
                            <Button variant="outline" size="sm" disabled={!transactions.next_page_url} asChild={!!transactions.next_page_url}>
                                {transactions.next_page_url ? (
                                    <Link href={transactions.next_page_url} preserveScroll>Siguiente</Link>
                                ) : (
                                    <span>Siguiente</span>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal crear / editar */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Editar movimiento' : 'Nuevo movimiento'}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submit} className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="category_id">Categoría</Label>
                            <select
                                id="category_id"
                                value={form.data.category_id}
                                onChange={(e) => form.setData('category_id', e.target.value)}
                                className="h-9 rounded-md border bg-transparent px-3 text-sm"
                            >
                                <option value="">Selecciona…</option>
                                <optgroup label="Gastos">
                                    {categories.filter((c) => c.type === 'gasto').map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </optgroup>
                                <optgroup label="Ingresos">
                                    {categories.filter((c) => c.type === 'ingreso').map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                            <InputError message={form.errors.category_id} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="amount">Monto</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.data.amount}
                                    onChange={(e) => form.setData('amount', e.target.value)}
                                />
                                <InputError message={form.errors.amount} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="date">Fecha</Label>
                                <Input
                                    id="date"
                                    type="date"
                                    max={today()}
                                    value={form.data.date}
                                    onChange={(e) => form.setData('date', e.target.value)}
                                />
                                <InputError message={form.errors.date} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Descripción (opcional)</Label>
                            <Input
                                id="description"
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                            />
                            <InputError message={form.errors.description} />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {editing ? 'Guardar cambios' : 'Registrar'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

TransactionsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Movimientos',
            href: transactionsRoutes.index(),
        },
    ],
};