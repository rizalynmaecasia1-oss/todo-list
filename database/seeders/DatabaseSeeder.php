<?php

namespace Database\Seeders;

use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo account for the mobile app: demo@example.com / password123
        $user = User::firstOrCreate(
            ['email' => 'demo@example.com'],
            ['name' => 'Demo Student', 'password' => 'password123']
        );

        $samples = [
            ['Finish Laravel API documentation', 'School', 'high', 2, 'List every endpoint with its payload.'],
            ['Review React Native navigation', 'School', 'medium', 4, null],
            ['Wash the dishes', 'Daily', 'low', 0, null],
            ['Prepare for the finals demo', 'School', 'high', 1, 'Test on a physical device with Expo Go.'],
        ];

        foreach ($samples as [$title, $category, $priority, $days, $description]) {
            Task::firstOrCreate(
                ['user_id' => $user->id, 'task' => $title],
                [
                    'category' => $category,
                    'priority' => $priority,
                    'description' => $description,
                    'due_date' => now()->addDays($days)->toDateString(),
                    'completed' => false,
                ]
            );
        }
    }
}
