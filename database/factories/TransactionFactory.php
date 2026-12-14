<?php

namespace Database\Factories;

use App\Models\Transaction;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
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
            'category_id' => \App\Models\Category::factory(),
            'amount' => fake()->randomFloat(2, 50, 1500),
            'date' => fake()->dateTimeBetween('-6 months', 'now'),
            'description' => fake()->optional()->sentence(3),
        ];
    }
}
