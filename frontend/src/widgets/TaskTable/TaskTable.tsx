import { Spinner } from '../../shared/ui/Spinner';
import { Button } from '../../shared/ui/Button';
import type { Task } from '../../types';
import { TaskStatus } from '../../types';

interface TaskTableProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  onStatusChange: (taskId: number, status: TaskStatus) => void;
  onDelete: (taskId: number) => void;
}

const statusLabels: Record<TaskStatus, string> = {
  [TaskStatus.todo]: 'To Do',
  [TaskStatus.in_progress]: 'In Progress',
  [TaskStatus.done]: 'Done',
};

const statusColors: Record<TaskStatus, string> = {
  [TaskStatus.todo]: '#f59e0b',
  [TaskStatus.in_progress]: '#3b82f6',
  [TaskStatus.done]: '#10b981',
};

const priorityLabels: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const cellStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderBottom: '1px solid #e5e7eb',
  fontSize: '14px',
};

export function TaskTable({ tasks, loading, error, isAdmin, onStatusChange, onDelete }: TaskTableProps) {
  if (loading) return <Spinner />;

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
        {error}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        Задачи не найдены. Создайте первую задачу.
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
            <th style={cellStyle}>Title</th>
            <th style={cellStyle}>Description</th>
            <th style={cellStyle}>Status</th>
            <th style={cellStyle}>Priority</th>
            <th style={cellStyle}>Created</th>
            {isAdmin && <th style={cellStyle}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
              <td style={cellStyle}>{task.title}</td>
              <td style={cellStyle}>{task.description}</td>
              <td style={cellStyle}>
                {isAdmin && task.status !== TaskStatus.done ? (
                  <select
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #d1d5db',
                      color: statusColors[task.status],
                      fontWeight: 500,
                    }}
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    style={{
                      color: statusColors[task.status],
                      fontWeight: 500,
                    }}
                  >
                    {statusLabels[task.status]}
                  </span>
                )}
              </td>
              <td style={cellStyle}>{priorityLabels[task.priority] || task.priority}</td>
              <td style={cellStyle}>
                {new Date(task.created_at).toLocaleDateString('ru-RU')}
              </td>
              {isAdmin && (
                <td style={cellStyle}>
                  <Button
                    variant="danger"
                    disabled={task.status === TaskStatus.done}
                    onClick={() => onDelete(task.id)}
                    style={{ padding: '4px 10px', fontSize: '12px' }}
                  >
                    Удалить
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
