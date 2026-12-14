import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Tipo = 'ingreso' | 'gasto';

interface Category {
    id: number;
    name: string;
    type: Tipo;
    color: string;
    monthly_budget: string | null;
    transactions_count: number;
}

const money = (value: string | number) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value));

export default function CategoriesIndex({ categories }: { categories: Category[] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);

    const form = useForm({
        name: '',
        type: 'gasto' as Tipo,
        color: '#6366f1',
        monthly_budget: '',
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (category: Category) => {
        setEditing(category);
        form.clearErrors();
        form.setData({
            name: category.name,
            type: category.type,
            color: category.color,
            monthly_budget: category.monthly_budget ?? '',
        });
        setOpen(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };

        if (editing) {
            form.put(`/categories/${editing.id}`, options);
        } else {
            form.post('/categories', options);
        }
    };

    const destroy = (category: Category) => {
        if (!confirm(`¿Eliminar la categoría "${category.name}"?`)) return;

        router.delete(`/categories/${category.id}`, {
            preserveScroll: true,
            onError: (errors) => alert(errors.category),
        });
    };

    const grupos: { titulo: string; tipo: Tipo }[] = [
        { titulo: 'Gastos', tipo: 'gasto' },
        { titulo: 'Ingresos', tipo: 'ingreso' },
    ];

    return (
        <>
            <Head title="Categorías" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Categorías</h1>
                    <Button onClick={openCreate}>
                        <Plus /> Nueva categoría
                    </Button>
                </div>

                {grupos.map(({ titulo, tipo }) => (
                    <section key={tipo}>
                        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground">{titulo}</h2>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {categories
                                .filter((c) => c.type === tipo)
                                .map((category) => (
                                    <div key={category.id} className="flex items-center gap-3 rounded-xl border p-4">
                                        <span className="h-10 w-10 shrink-0 rounded-lg" style={{ backgroundColor: category.color }} />

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium">{category.name}</p>
                                            <p className="text-sm text-muted-foreground">{category.transactions_count} movimientos</p>
                                            {category.monthly_budget && (
                                                <p className="text-sm text-muted-foreground">
                                                    Presupuesto: {money(category.monthly_budget)}/mes
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex shrink-0">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(category)}>
                                                <Pencil />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => destroy(category)}>
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </section>
                ))}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Editar categoría' : 'Nueva categoría'}</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={submit} className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nombre</Label>
                            <Input id="name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} autoFocus />
                            <InputError message={form.errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="type">Tipo</Label>
                            <select
                                id="type"
                                value={form.data.type}
                                onChange={(e) => form.setData('type', e.target.value as Tipo)}
                                className="h-9 rounded-md border bg-transparent px-3 text-sm"
                            >
                                <option value="gasto">Gasto</option>
                                <option value="ingreso">Ingreso</option>
                            </select>
                            <InputError message={form.errors.type} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="color">Color</Label>
                            <input
                                id="color"
                                type="color"
                                value={form.data.color}
                                onChange={(e) => form.setData('color', e.target.value)}
                                className="h-9 w-16 cursor-pointer rounded-md border"
                            />
                            <InputError message={form.errors.color} />
                        </div>

                        {form.data.type === 'gasto' && (
                            <div className="grid gap-2">
                                <Label htmlFor="monthly_budget">Presupuesto mensual (opcional)</Label>
                                <Input
                                    id="monthly_budget"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.data.monthly_budget}
                                    onChange={(e) => form.setData('monthly_budget', e.target.value)}
                                />
                                <InputError message={form.errors.monthly_budget} />
                            </div>
                        )}

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {editing ? 'Guardar cambios' : 'Crear'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

CategoriesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Categorías',
            href: '/categories',
        },
    ],
};