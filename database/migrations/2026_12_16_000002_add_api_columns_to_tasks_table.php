<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Extends the existing "tasks" table. Old rows stay valid because every
// new column is nullable or has a default, so the web app keeps working.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->text('description')->nullable();
            $table->string('priority')->default('medium'); // low | medium | high
        });
    }

    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropIndex(['user_id']);
            $table->dropColumn(['user_id', 'description', 'priority']);
        });
    }
};
