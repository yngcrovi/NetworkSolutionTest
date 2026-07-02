import { useState, useEffect, useCallback } from 'react';
import { TaskFilters } from '../widgets/TaskFilters/TaskFilters';
import { TaskTable } from '../widgets/TaskTable/TaskTable';
import { TaskForm } from '../widgets/TaskForm/TaskForm';
import { AuthModal } from '../widgets/AuthModal/AuthModal';
import { Pagination } from '../shared/ui/Pagination';
import { useDebounce } from '../hooks/useDebounce';
import { fetchTasks, createTask, updateTaskStatus, deleteTask } from '../shared/api/tasks';
import { login as loginApi } from '../shared/api/auth';
import { setToken, clearToken, isAuthenticated } from '../shared/lib/auth';
import { ApiError } from '../shared/api/client';
import type { TaskFilters as TaskFiltersType } from '../types';
import { TaskPriority, TaskStatus } from '../types';

export function TasksPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const [tasks, setTasks] = useState<import('../types').Task[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [auth, setAuth] = useState(isAuthenticated());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: TaskFiltersType = {
        status: (statusFilter || undefined) as TaskStatus | undefined,
        priority: (priorityFilter || undefined) as TaskPriority | undefined,
        search: debouncedSearch || undefined,
        sort_by: sortBy || undefined,
        sort_order: sortOrder as 'asc' | 'desc' | undefined,
        page,
      };
      const result = await fetchTasks(filters);
      setTasks(result.items);
      setTotalPages(result.total_pages);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load tasks';
      setError(message);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, debouncedSearch, sortBy, sortOrder, page]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, priorityFilter, debouncedSearch, sortBy, sortOrder]);

  const handleLogin = async (username: string, password: string) => {
    const result = await loginApi({ username, password });
    setToken(result.access_token);
    setAuth(true);
  };

  const handleLogout = () => {
    clearToken();
    setAuth(false);
  };

  const handleCreateTask = async (data: { title: string; description: string; priority: TaskPriority }) => {
    await createTask(data);
    await loadTasks();
  };

  const handleStatusChange = async (taskId: number, status: TaskStatus) => {
    try {
      await updateTaskStatus(taskId, { status });
      await loadTasks();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to update status';
      alert(message);
    }
  };

  const handleDelete = async (taskId: number) => {
    if (!confirm('Удалить задачу?')) return;
    try {
      await deleteTask(taskId);
      await loadTasks();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete task';
      alert(message);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ marginBottom: '24px', fontSize: '24px' }}>Task Manager</h1>

      <TaskFilters
        search={search}
        status={statusFilter}
        priority={priorityFilter}
        sortBy={sortBy}
        sortOrder={sortOrder}
        isAdmin={auth}
        isAuthenticated={auth}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
        onSortByChange={setSortBy}
        onSortOrderChange={setSortOrder}
        onCreateClick={() => setTaskFormOpen(true)}
        onAuthClick={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <TaskTable
        tasks={tasks}
        loading={loading}
        error={error}
        isAdmin={auth}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <TaskForm
        open={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
        onSubmit={handleCreateTask}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
      />
    </div>
  );
}
