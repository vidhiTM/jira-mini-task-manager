<?php

namespace App\Http\Controllers\Api;

use App\Helpers\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Models\Project;
use App\Services\ProjectService;
use Exception;

class ProjectController extends Controller
{
    public function __construct(private ProjectService $projectService)
    {
    }

    public function index()
    {
        try {
            $projects = $this->projectService->getAll();

            return ApiResponse::success($projects, 'Projects fetched successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function store(StoreProjectRequest $request)
    {
        try {
            $project = $this->projectService->create($request->validated());

            return ApiResponse::success($project, 'Project created successfully', 201);
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function show(Project $project)
    {
        try {
            $project = $this->projectService->getSingle($project);

            return ApiResponse::success($project, 'Project fetched successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function update(UpdateProjectRequest $request, Project $project)
    {
        try {
            $project = $this->projectService->update($project, $request->validated());

            return ApiResponse::success($project, 'Project updated successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function destroy(Project $project)
    {
        try {
            $this->projectService->delete($project);

            return ApiResponse::success(null, 'Project deleted successfully');
        } catch (Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}