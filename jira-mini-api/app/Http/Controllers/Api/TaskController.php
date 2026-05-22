<?php

namespace App\Http\Controllers\Api;

use App\Helpers\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Requests\Task\UpdateTaskStatusRequest;
use App\Models\Task;
use App\Services\TaskService;
use Exception;
use Illuminate\Http\Request;
use App\Http\Requests\Task\AssignTaskRequest;
use App\Http\Resources\TaskResource;

class TaskController extends Controller
{
    public function __construct(private TaskService $taskService) {}

    public function index(Request $request)
    {
        try {
            $tasks = $this->taskService->getAll($request);

            return ApiResponse::success(
                TaskResource::collection($tasks),
                'Tasks fetched successfully'
            );
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function store(StoreTaskRequest $request)
    {
        try {
            $task = $this->taskService->create($request->validated());

            return ApiResponse::success(
                new TaskResource($task),
                'Task created successfully',
                201
            );
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function show(Task $task)
    {
        try {
            $task = $this->taskService->getSingle($task);

            return ApiResponse::success(
                new TaskResource($task),
                'Task fetched successfully'
            );
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        try {
            $task = $this->taskService->update($task, $request->validated());

            return ApiResponse::success(
                new TaskResource($task),
                'Task status updated successfully'
            );
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function destroy(Task $task)
    {
        try {
            $this->taskService->delete($task);

            return ApiResponse::success(null, 'Task deleted successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function updateStatus(UpdateTaskStatusRequest $request, Task $task)
    {
        try {
            $task = $this->taskService->updateStatus(
                $task,
                $request->validated()['status']
            );

            return ApiResponse::success($task, 'Task status updated successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function assign(AssignTaskRequest $request, Task $task)
    {
        try {
            $task = $this->taskService->assign(
                $task,
                $request->validated()['assigned_user_id'] ?? null
            );

            return ApiResponse::success(
                new TaskResource($task),
                'Task assigned successfully'
            );
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}
