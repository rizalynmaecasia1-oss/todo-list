<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TaskController extends Controller
{
    public const CATEGORIES = ['School', 'Daily', 'Work', 'Personal'];
    public const PRIORITIES = ['low', 'medium', 'high'];

    // GET /api/tasks?search=&status=pending|done&category=&priority=
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        $query = Task::where('user_id', $userId);

        if ($search = trim((string) $request->query('search'))) {
            $query->where(function ($q) use ($search) {
                $q->where('task', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->query('status') === 'pending') {
            $query->where('completed', false);
        } elseif ($request->query('status') === 'done') {
            $query->where('completed', true);
        }

        if ($category = $request->query('category')) {
            $query->where('category', $category);
        }

        if ($priority = $request->query('priority')) {
            $query->where('priority', $priority);
        }

        $tasks = $query->orderBy('completed')->orderBy('due_date')->orderBy('id')->get();

        $total = Task::where('user_id', $userId)->count();
        $done = Task::where('user_id', $userId)->where('completed', true)->count();

        return TaskResource::collection($tasks)->additional([
            'meta' => [
                'total' => $total,
                'done' => $done,
                'pending' => $total - $done,
            ],
        ]);
    }

    // POST /api/tasks -> 201 | 422
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->rules());

        $task = Task::create($data + [
            'user_id' => $request->user()->id,
            'completed' => false,
        ]);

        return (new TaskResource($task))
            ->additional(['message' => 'Task created successfully.'])
            ->response()
            ->setStatusCode(201);
    }

    // GET /api/tasks/{task} -> 200 | 403 | 404
    public function show(Request $request, Task $task)
    {
        $this->authorizeOwner($request, $task);

        return new TaskResource($task);
    }

    // PUT|PATCH /api/tasks/{task} -> 200 | 403 | 404 | 422
    public function update(Request $request, Task $task)
    {
        $this->authorizeOwner($request, $task);

        $data = $request->validate($this->rules(partial: true));
        $task->update($data);

        return (new TaskResource($task->fresh()))
            ->additional(['message' => 'Task updated successfully.']);
    }

    // DELETE /api/tasks/{task} -> 200 | 403 | 404
    public function destroy(Request $request, Task $task): JsonResponse
    {
        $this->authorizeOwner($request, $task);

        $task->delete();

        return response()->json(['message' => 'Task deleted successfully.']);
    }

    // PATCH /api/tasks/{task}/toggle -> 200 | 403 | 404
    public function toggle(Request $request, Task $task)
    {
        $this->authorizeOwner($request, $task);

        $task->update(['completed' => ! $task->completed]);

        return (new TaskResource($task->fresh()))
            ->additional(['message' => $task->completed ? 'Task marked as done.' : 'Task marked as pending.']);
    }

    private function rules(bool $partial = false): array
    {
        $presence = $partial ? ['sometimes', 'required'] : ['required'];

        return [
            'task' => array_merge($presence, ['string', 'max:255']),
            'description' => ['nullable', 'string', 'max:1000'],
            'category' => array_merge($presence, [Rule::in(self::CATEGORIES)]),
            'priority' => array_merge($partial ? ['sometimes'] : ['required'], [Rule::in(self::PRIORITIES)]),
            'due_date' => array_merge($presence, ['date_format:Y-m-d']),
        ];
    }

    // A user may only touch their own tasks.
    private function authorizeOwner(Request $request, Task $task): void
    {
        abort_if(
            (int) $task->user_id !== (int) $request->user()->id,
            403,
            'You do not have permission to access this task.'
        );
    }
}
