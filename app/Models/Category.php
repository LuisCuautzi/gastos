<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $fillable = [
        'name',
        'type',
        'color',
        'monthly_budget',
    ];

    protected function casts(): array
    {
        return [
            'monthly_budget' => 'decimal:2',
        ];
    }
}