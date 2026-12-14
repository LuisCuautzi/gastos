<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransactionRequest;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
            'category_id' => ['nullable', 'integer'],
        ]);

        $month = Carbon::parse(($filters['month'] ?? now()->format('Y-m')) . '-01');

        $transactions = $request->user()->transactions()
            ->with('category:id,name,type,color')
            ->whereBetween('date', [
                $month->copy()->startOfMonth()->toDateString(),
                $month->copy()->endOfMonth()->toDateString(),
            ])
            ->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('transactions/index', [
            'transactions' => $transactions,
            'categories' => $request->user()->categories()
                ->orderBy('type')
                ->orderBy('name')
                ->get(['id', 'name', 'type', 'color']),
            'filters' => [
                'month' => $month->format('Y-m'),
                'category_id' => $filters['category_id'] ?? null,
            ],
        ]);
    }

    public function store(TransactionRequest $request): RedirectResponse
    {
        $transaction = $request->user()->transactions()->create($request->validated());

        return back()->with('warning', $this->budgetWarning($transaction));
    }

    public function update(TransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        Gate::authorize('update', $transaction);

        $transaction->update($request->validated());

        return back()->with('warning', $this->budgetWarning($transaction));
    }

    /**
     * Mensaje si con este movimiento se rebasa el presupuesto de su categoría.
     */
    private function budgetWarning(Transaction $transaction): ?string
    {
        $category = $transaction->category;

        if ($category->type !== 'gasto' || ! $category->monthly_budget) {
            return null;
        }

        $spent = $category->spentInMonth($transaction->date);
        $budget = (float) $category->monthly_budget;

        if ($spent <= $budget) {
            return null;
        }

        return sprintf(
            'Te pasaste del presupuesto de %s: llevas $%s de $%s este mes.',
            $category->name,
            number_format($spent, 2),
            number_format($budget, 2),
        );
    }

    public function destroy(Transaction $transaction): RedirectResponse
    {
        Gate::authorize('delete', $transaction);

        $transaction->delete();

        return back();
    }
}