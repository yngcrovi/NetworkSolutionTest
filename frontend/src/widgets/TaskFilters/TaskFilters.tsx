import { Input } from '../../shared/ui/Input';
import { Select } from '../../shared/ui/Select';
import { Button } from '../../shared/ui/Button';
import { TaskStatus, TaskPriority } from '../../types';

interface TaskFiltersProps {
  search: string;
  status: string;
  priority: string;
  sortBy: string;
  sortOrder: string;
  isAdmin: boolean;
  isAuthenticated: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onSortByChange: (value: string) => void;
  onSortOrderChange: (value: string) => void;
  onCreateClick: () => void;
  onAuthClick: () => void;
  onLogout: () => void;
}

export function TaskFilters({
  search,
  status,
  priority,
  sortBy,
  sortOrder,
  isAdmin,
  isAuthenticated,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onSortByChange,
  onSortOrderChange,
  onCreateClick,
  onAuthClick,
  onLogout,
}: TaskFiltersProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        alignItems: 'center',
        marginBottom: '20px',
      }}
    >
      <Input
        placeholder="Поиск по title и description..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{ maxWidth: '280px' }}
      />

      <Select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        placeholder="Все статусы"
        options={[
          { value: TaskStatus.todo, label: 'To Do' },
          { value: TaskStatus.in_progress, label: 'In Progress' },
          { value: TaskStatus.done, label: 'Done' },
        ]}
      />

      <Select
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value)}
        placeholder="Все приоритеты"
        options={[
          { value: TaskPriority.low, label: 'Low' },
          { value: TaskPriority.medium, label: 'Medium' },
          { value: TaskPriority.high, label: 'High' },
        ]}
      />

      <Select
        value={sortBy}
        onChange={(e) => onSortByChange(e.target.value)}
        placeholder={sortBy ? 'Сбросить' : 'Сортировка'}
        options={[
          { value: 'created_at', label: 'По дате' },
          { value: 'priority', label: 'По приоритету' },
        ]}
      />

      <Select
        value={sortOrder}
        onChange={(e) => onSortOrderChange(e.target.value)}
        options={[
          { value: 'asc', label: 'ASC' },
          { value: 'desc', label: 'DESC' },
        ]}
      />

      <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
        {isAuthenticated ? (
          <>
            <Button onClick={onCreateClick}>Создать задачу</Button>
            <Button variant="secondary" onClick={onLogout}>
              Выйти ({isAdmin ? 'admin' : ''})
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onAuthClick}>
            Войти как admin
          </Button>
        )}
      </div>
    </div>
  );
}
