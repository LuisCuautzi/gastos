<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
        ]);

        $user = $request->user();
        $month = Carbon::parse(($request->input('month') ?? now()->format('Y-m')) . '-01');

        return Inertia::render('dashboard', [
            'month' => $month->format('Y-m'),
            'current' => $this->totals($user, $month),
            'previous' => $this->totals($user, $month->copy()->subMonth()),
            'recent' => $user->transactions()
                ->with('category:id,name,type,color')
                ->whereBetween('date', $this->range($month))
                ->orderByDesc('date')
                ->orderByDesc('id')
                ->take(5)
                ->get(),
            'byCategory' => $this->expensesByCategory($user, $month),
            'trend' => $this->trend($user, $month),
            'budgets' => $this->budgets($user, $month),
        ]);
    }

    /**
     * Ingresos, gastos y balance de un mes.
     */
    private function totals(User $user, Carbon $month): array
    {
        $sums = $user->transactions()
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->whereBetween('transactions.date', $this->range($month))
            ->groupBy('categories.type')
            ->selectRaw('categories.type, SUM(transactions.amount) as total')
            ->pluck('total', 'type');

        $ingresos = (float) ($sums['ingreso'] ?? 0);
        $gastos = (float) ($sums['gasto'] ?? 0);

        return [
            'ingresos' => $ingresos,
            'gastos' => $gastos,
            'balance' => $ingresos - $gastos,
        ];
    }

    private function range(Carbon $month): array
    {
        return [
            $month->copy()->startOfMonth()->toDateString(),
            $month->copy()->endOfMonth()->toDateString(),
        ];
    }

    /**
     * Gasto del mes por categoría (solo las que tuvieron gasto).
     */
    private function expensesByCategory(User $user, Carbon $month): array
    {
        $range = $this->range($month);

        return $user->categories()
            ->where('type', 'gasto')
            ->withSum(['transactions as total' => fn ($q) => $q->whereBetween('date', $range)], 'amount')
            ->get()
            ->filter(fn ($c) => $c->total > 0)
            ->sortByDesc('total')
            ->map(fn ($c) => [
                'name' => $c->name,
                'color' => $c->color,
                'total' => (float) $c->total,
            ])
            ->values()
            ->all();
    }

    /**
     * Ingresos y gastos de los últimos 6 meses (incluyendo el actual).
     */
    private function trend(User $user, Carbon $month): array
    {
        $start = $month->copy()->subMonths(5)->startOfMonth();

        $rows = $user->transactions()
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->whereBetween('transactions.date', [
                $start->toDateString(),
                $month->copy()->endOfMonth()->toDateString(),
            ])
            ->selectRaw("DATE_FORMAT(transactions.date, '%Y-%m') as ym, categories.type, SUM(transactions.amount) as total")
            ->groupBy('ym', 'categories.type')
            ->get();

        return collect(range(5, 0))
            ->map(function ($i) use ($month, $rows) {
                $ym = $month->copy()->subMonths($i)->format('Y-m');

                return [
                    'month' => $ym,
                    'ingresos' => (float) $rows->where('ym', $ym)->where('type', 'ingreso')->sum('total'),
                    'gastos' => (float) $rows->where('ym', $ym)->where('type', 'gasto')->sum('total'),
                ];
            })
            ->all();
    }

    /**
     * Presupuesto contra gastado de cada categoría que tiene presupuesto.
     */
    private function budgets(User $user, Carbon $month): array
    {
        $range = $this->range($month);

        return $user->categories()
            ->where('type', 'gasto')
            ->whereNotNull('monthly_budget')
            ->withSum(['transactions as spent' => fn ($q) => $q->whereBetween('date', $range)], 'amount')
            ->orderBy('name')
            ->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'color' => $c->color,
                'budget' => (float) $c->monthly_budget,
                'spent' => (float) ($c->spent ?? 0),
            ])
            ->all();
    }

}