<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Comment;

class Task extends Model
{
    protected $fillable = [
        'project_id',
        'assigned_user_id',
        'title',
        'description',
        'priority',
        'status',
        'due_date',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function comments()
    {
        return $this->hasMany(Comment::class);
    }

    public function assignedUser()
    {
        return $this->belongsTo(User::class, 'assigned_user_id');
    }

    public function attachments()
    {
        return $this->hasMany(TaskAttachment::class);
    }
}
