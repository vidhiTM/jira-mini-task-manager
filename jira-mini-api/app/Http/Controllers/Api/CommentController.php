<?php

namespace App\Http\Controllers\Api;

use App\Helpers\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Comment\StoreCommentRequest;
use App\Models\Comment;
use App\Services\CommentService;
use Exception;

class CommentController extends Controller
{
    public function __construct(private CommentService $commentService)
    {
    }

    public function store(StoreCommentRequest $request)
    {
        try {
            $comment = $this->commentService->create($request->validated());

            return ApiResponse::success($comment, 'Comment added successfully', 201);
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function destroy(Comment $comment)
    {
        try {
            $this->commentService->delete($comment);

            return ApiResponse::success(null, 'Comment deleted successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}