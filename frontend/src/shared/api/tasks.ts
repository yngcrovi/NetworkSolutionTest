import { apiRequest } from './client';
import type { Task, TaskCreate, TaskUpdateStatus, TaskPaginated, TaskFilters } from '../../types';

export function fetchTasks(filters: TaskFilters): Promise<TaskPaginated> {
  return apiRequest<TaskPaginated>('/tasks', {
    params: {
      status: filters.status,
      priority: filters.priority,
      search: filters.search,
      sort_by: filters.sort_by,
      sort_order: filters.sort_order,
      page: filters.page,
    },
  });
}

export function createTask(data: TaskCreate): Promise<Task> {
  return apiRequest<Task>('/tasks', {
    method: 'POST',
    body: data,
  });
}

export function updateTaskStatus(taskId: number, data: TaskUpdateStatus): Promise<Task> {
  return apiRequest<Task>(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: data,
  });
}

export function deleteTask(taskId: number): Promise<void> {
  return apiRequest<void>(`/tasks/${taskId}`, {
    method: 'DELETE',
  });
}
