<?php

namespace Database\Seeders;

use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Usuario Demo',
            'email' => 'demo@gastos.test',
        ]);

        $categorias = [
            ['name' => 'Sueldo',          'type' => 'ingreso', 'color' => '#22c55e'],
            ['name' => 'Freelance',       'type' => 'ingreso', 'color' => '#14b8a6'],
            ['name' => 'Comida',          'type' => 'gasto',   'color' => '#f97316', 'monthly_budget' => 4000],
            ['name' => 'Transporte',      'type' => 'gasto',   'color' => '#3b82f6', 'monthly_budget' => 1500],
            ['name' => 'Servicios',       'type' => 'gasto',   'color' => '#a855f7', 'monthly_budget' => 1200],
            ['name' => 'Entretenimiento', 'type' => 'gasto',   'color' => '#ec4899', 'monthly_budget' => 800],
        ];

        foreach ($categorias as $data) {
            $category = $user->categories()->create($data);

            $esIngreso = $category->type === 'ingreso';

            Transaction::factory()
                ->count($esIngreso ? 6 : 25)
                ->for($user)
                ->for($category)
                ->state(fn () => [
                    'amount' => $esIngreso
                        ? fake()->randomFloat(2, 3000, 12000)
                        : fake()->randomFloat(2, 40, 900),
                ])
                ->create();
        }
    }
}