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
}