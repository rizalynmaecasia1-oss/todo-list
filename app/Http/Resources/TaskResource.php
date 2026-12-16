<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Task */
class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'task' => $this->task,
            'description' => $this->description,
            'category' => $this->category,
            'priority' => $this->priority,
            'due_date' => $this->due_date ? substr((string) $this->due_date, 0, 10) : null, // YYYY-MM-DD
            'completed' => (bool) $this->completed,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
