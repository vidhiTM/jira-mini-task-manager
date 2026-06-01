<?php

namespace App\Http\Controllers\Api;

use App\Helpers\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Task\UploadTaskAttachmentRequest;
use App\Http\Resources\TaskAttachmentResource;
use App\Models\Task;
use App\Models\TaskAttachment;
use App\Services\TaskAttachmentService;
use Exception;

class TaskAttachmentController extends Controller
{
    public function __construct(private TaskAttachmentService $taskAttachmentService)
    {
    }

    public function store(UploadTaskAttachmentRequest $request, Task $task)
    {
        try {
            $attachment = $this->taskAttachmentService->upload(
                $task,
                $request->file('file')
            );

            return ApiResponse::success(
                new TaskAttachmentResource($attachment),
                'File uploaded successfully',
                201
            );
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function destroy(TaskAttachment $attachment)
    {
        try {
            $this->taskAttachmentService->delete($attachment);

            return ApiResponse::success(null, 'File deleted successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}