<?php

namespace App\Services;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskService
{
    public function getAll(Request $request)
    {
        $query = Task::with(['project', 'comments', 'assignedUser', 'attachments'])->latest();

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        if ($request->has('project_id')) {
            $query->where('project_id', $request->project_id);
        }

        if ($request->has('assigned_user_id')) {
            $query->where('assigned_user_id', $request->assigned_user_id);
        }

        return $query->get();
    }

    public function create(array $data)
    {
        return Task::create($data);
    }

    public function getSingle(Task $task)
    {
        return $task->load(['project', 'comments']);
    }

    public function update(Task $task, array $data)
    {
        $task->update($data);

        return $task->load(['project', 'comments']);
    }

    public function updateStatus(Task $task, string $status)
    {
        $task->update([
            'status' => $status,
        ]);

        return $task;
    }

    public function assign(Task $task, ?int $assignedUserId)
    {
        $task->update([
            'assigned_user_id' => $assignedUserId,
        ]);

        return $task->load(['project', 'comments', 'assignedUser']);
    }

    public function delete(Task $task): void
    {
        $task->delete();
    }
}
