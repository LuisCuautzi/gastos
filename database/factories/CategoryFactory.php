<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => \App\Models\User::factory(),
            'name' => fake()->unique()->word(),
            'type' => fake()->randomElement(['ingreso', 'gasto']),
            'color' => fake()->hexColor(),
            'monthly_budget' => null,
        ];
    }
}
