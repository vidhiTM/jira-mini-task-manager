<?php

namespace App\Services;

use App\Models\Project;

class ProjectService
{
    public function getAll()
    {
        return Project::with('tasks')->latest()->get();
    }

    public function create(array $data)
    {
        return Project::create($data);
    }

    public function getSingle(Project $project)
    {
        return $project->load('tasks');
    }

    public function update(Project $project, array $data)
    {
        $project->update($data);

        return $project;
    }

    public function delete(Project $project): void
    {
        $project->delete();
    }
}