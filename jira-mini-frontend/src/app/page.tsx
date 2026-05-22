"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AuthForm from "@/components/AuthForm";

type Project = {
  id: number;
  name: string;
  description: string | null;
  status: "active" | "inactive";
};

type User = {
  id: number;
  name: string;
  email: string;
};

type Comment = {
  id: number;
  task_id: number;
  comment: string;
};

type Task = {
  id: number;
  project_id: number;
  assigned_user_id: number | null;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
  due_date: string | null;
  project?: Project;
  comments?: Comment[];
  assigned_user?: User | null;
};

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskProjectId, setTaskProjectId] = useState("");
  const [taskAssignedUserId, setTaskAssignedUserId] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [taskStatus, setTaskStatus] = useState("todo");
  const [taskDueDate, setTaskDueDate] = useState("");

  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterProjectId, setFilterProjectId] = useState("");
  const [filterAssignedUserId, setFilterAssignedUserId] = useState("");

  const [commentText, setCommentText] = useState<Record<number, string>>({});

  const fetchCurrentUser = async () => {
    const res = await api.get("/me");
    setCurrentUser(res.data.data);
  };

  const fetchProjects = async () => {
    const res = await api.get("/projects");
    setProjects(res.data.data);
  };

  const fetchUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data.data);
  };

  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const params: Record<string, string> = {};

      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      if (filterProjectId) params.project_id = filterProjectId;
      if (filterAssignedUserId) params.assigned_user_id = filterAssignedUserId;

      const res = await api.get("/tasks", { params });
      setTasks(res.data.data);
    } catch (err) {
      setError("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  const loadInitialData = async () => {
    await fetchCurrentUser();
    await fetchProjects();
    await fetchUsers();
    await fetchTasks();
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setIsLoggedIn(true);
      loadInitialData();
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchTasks();
    }
  }, [
    filterStatus,
    filterPriority,
    filterProjectId,
    filterAssignedUserId,
    isLoggedIn,
  ]);

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (err) {
      console.log(err);
    }

    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setCurrentUser(null);
    setProjects([]);
    setTasks([]);
    setUsers([]);
  };

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault();

    await api.post("/projects", {
      name: projectName,
      description: projectDescription,
      status: "active",
    });

    setProjectName("");
    setProjectDescription("");
    fetchProjects();
  };

  const deleteProject = async (id: number) => {
    await api.delete(`/projects/${id}`);
    fetchProjects();
    fetchTasks();
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();

    await api.post("/tasks", {
      project_id: Number(taskProjectId),
      assigned_user_id: taskAssignedUserId ? Number(taskAssignedUserId) : null,
      title: taskTitle,
      description: taskDescription,
      priority: taskPriority,
      status: taskStatus,
      due_date: taskDueDate || null,
    });

    setTaskTitle("");
    setTaskDescription("");
    setTaskProjectId("");
    setTaskAssignedUserId("");
    setTaskPriority("medium");
    setTaskStatus("todo");
    setTaskDueDate("");

    fetchTasks();
  };

  const deleteTask = async (id: number) => {
    await api.delete(`/tasks/${id}`);
    fetchTasks();
  };

  const updateTaskStatus = async (id: number, status: string) => {
    await api.patch(`/tasks/${id}/status`, {
      status,
    });

    fetchTasks();
  };

  const assignTask = async (taskId: number, assignedUserId: string) => {
    await api.patch(`/tasks/${taskId}/assign`, {
      assigned_user_id: assignedUserId ? Number(assignedUserId) : null,
    });

    fetchTasks();
  };

  const assignToMe = async (taskId: number) => {
    if (!currentUser) return;

    await api.patch(`/tasks/${taskId}/assign`, {
      assigned_user_id: currentUser.id,
    });

    fetchTasks();
  };

  const addComment = async (taskId: number) => {
    const comment = commentText[taskId];

    if (!comment) return;

    await api.post("/comments", {
      task_id: taskId,
      comment,
    });

    setCommentText({
      ...commentText,
      [taskId]: "",
    });

    fetchTasks();
  };

  const deleteComment = async (commentId: number) => {
    await api.delete(`/comments/${commentId}`);
    fetchTasks();
  };

  return (
    <main className="min-h-screen bg-[#334155] p-6 text-gray-100">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Jira Mini Task Manager</h1>
            {currentUser && (
              <p className="mt-1 text-sm text-gray-300">
                Logged in as: {currentUser.name} ({currentUser.email})
              </p>
            )}
          </div>

          {isLoggedIn && (
            <button
              onClick={logout}
              className="rounded bg-red-600 px-4 py-2 text-white"
            >
              Logout
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {!isLoggedIn ? (
          <AuthForm
            onLoginSuccess={() => {
              setIsLoggedIn(true);
              loadInitialData();
            }}
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded bg-[#1e293b] p-5 text-gray-100 shadow">
                <h2 className="mb-4 text-xl font-semibold">Add Project</h2>

                <form onSubmit={addProject} className="space-y-3">
                  <input
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100 placeholder:text-gray-400"
                    placeholder="Project name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    required
                  />

                  <textarea
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100 placeholder:text-gray-400"
                    placeholder="Project description"
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                  />

                  <button className="rounded bg-blue-600 px-4 py-2 text-white">
                    Add Project
                  </button>
                </form>
              </section>

              <section className="rounded bg-[#1e293b] p-5 text-gray-100 shadow">
                <h2 className="mb-4 text-xl font-semibold">Add Task</h2>

                <form onSubmit={addTask} className="space-y-3">
                  <select
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                    value={taskProjectId}
                    onChange={(e) => setTaskProjectId(e.target.value)}
                    required
                  >
                    <option value="">Select Project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>

                  <select
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                    value={taskAssignedUserId}
                    onChange={(e) => setTaskAssignedUserId(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {currentUser && (
                      <option value={currentUser.id}>
                        Assign to me - {currentUser.name}
                      </option>
                    )}
                    {users
                      .filter((user) => user.id !== currentUser?.id)
                      .map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                  </select>

                  <input
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100 placeholder:text-gray-400"
                    placeholder="Task title"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    required
                  />

                  <textarea
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100 placeholder:text-gray-400"
                    placeholder="Task description"
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                  />

                  <select
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>

                  <select
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                    value={taskStatus}
                    onChange={(e) => setTaskStatus(e.target.value)}
                  >
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>

                  <input
                    type="date"
                    className="w-full rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                  />

                  <button className="rounded bg-green-600 px-4 py-2 text-white">
                    Add Task
                  </button>
                </form>
              </section>
            </div>

            <section className="mt-6 rounded bg-[#1e293b] p-5 shadow">
              <h2 className="mb-4 text-xl font-semibold">Task Filters</h2>

              <div className="grid gap-3 md:grid-cols-4">
                <select
                  className="rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>

                <select
                  className="rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <option value="">All Priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>

                <select
                  className="rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                  value={filterProjectId}
                  onChange={(e) => setFilterProjectId(e.target.value)}
                >
                  <option value="">All Projects</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>

                <select
                  className="rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                  value={filterAssignedUserId}
                  onChange={(e) => setFilterAssignedUserId(e.target.value)}
                >
                  <option value="">All Assignees</option>
                  {currentUser && (
                    <option value={currentUser.id}>My Tasks</option>
                  )}
                  {users
                    .filter((user) => user.id !== currentUser?.id)
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                </select>
              </div>
            </section>

            <section className="mt-6 rounded bg-[#1e293b] p-5 shadow">
              <h2 className="mb-4 text-xl font-semibold">Tasks</h2>

              {loading ? (
                <p>Loading tasks...</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded border border-gray-700 bg-[#1e293b] p-4 text-gray-100"
                    >
                      <h3 className="text-lg font-semibold">{task.title}</h3>

                      <p className="text-sm text-gray-300">
                        {task.description}
                      </p>

                      <div className="mt-3 space-y-1 text-sm">
                        <p>Project: {task.project?.name}</p>
                        <p>
                          Assigned To:{" "}
                          {task.assigned_user
                            ? `${task.assigned_user.name} (${task.assigned_user.email})`
                            : "Unassigned"}
                        </p>
                        <p>Priority: {task.priority}</p>
                        <p>Status: {task.status}</p>
                        <p>Due Date: {task.due_date || "No due date"}</p>
                      </div>

                      <div className="mt-4 grid gap-2 md:grid-cols-2">
                        <select
                          className="rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                          value={task.status}
                          onChange={(e) =>
                            updateTaskStatus(task.id, e.target.value)
                          }
                        >
                          <option value="todo">Todo</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>

                        <select
                          className="rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100"
                          value={task.assigned_user_id || ""}
                          onChange={(e) => assignTask(task.id, e.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {currentUser && (
                            <option value={currentUser.id}>
                              Me - {currentUser.name}
                            </option>
                          )}
                          {users
                            .filter((user) => user.id !== currentUser?.id)
                            .map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {!task.assigned_user_id && (
                          <button
                            onClick={() => assignToMe(task.id)}
                            className="rounded bg-green-600 px-3 py-2 text-white"
                          >
                            Assign to Me
                          </button>
                        )}

                        {task.assigned_user_id &&
                          task.assigned_user_id !== currentUser?.id && (
                            <button
                              onClick={() => assignTask(task.id, "")}
                              className="rounded bg-yellow-600 px-3 py-2 text-white"
                            >
                              Unassign
                            </button>
                          )}

                        <button
                          onClick={() => deleteTask(task.id)}
                          className="rounded bg-red-600 px-3 py-2 text-white"
                        >
                          Delete
                        </button>
                      </div>

                      <div className="mt-4 border-t border-gray-700 pt-4">
                        <h4 className="mb-2 font-semibold">Comments</h4>

                        <div className="space-y-2">
                          {task.comments?.map((comment) => (
                            <div
                              key={comment.id}
                              className="flex items-center justify-between rounded bg-[#334155] p-2 text-sm"
                            >
                              <span>{comment.comment}</span>

                              <button
                                onClick={() => deleteComment(comment.id)}
                                className="rounded bg-red-500 px-2 py-1 text-xs text-white"
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 flex gap-2">
                          <input
                            className="flex-1 rounded border border-gray-700 bg-[#1e293b] p-2 text-gray-100 placeholder:text-gray-400"
                            placeholder="Write a comment..."
                            value={commentText[task.id] || ""}
                            onChange={(e) =>
                              setCommentText({
                                ...commentText,
                                [task.id]: e.target.value,
                              })
                            }
                          />

                          <button
                            onClick={() => addComment(task.id)}
                            className="rounded bg-blue-600 px-3 py-2 text-white"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
