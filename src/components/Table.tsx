import React from 'react';
import type { ReactNode } from 'react';
import '../styles/table.css';

interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => ReactNode);
  width?: string;
}

interface RowAction<T> {
  label: string;
  onClick: (item: T) => void;
  variant?: 'default' | 'info' | 'danger' | 'success';
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  loading?: boolean;
  rowActions?: RowAction<T>[];
}

export function Table<T extends { id?: number }>({
  data,
  columns,
  onEdit,
  onDelete,
  loading = false,
  rowActions = [],
}: TableProps<T>): React.ReactElement {
  if (loading) {
    return <div className="table-loading">Chargement...</div>;
  }

  if (data.length === 0) {
    return <div className="table-empty">Aucune donnee disponible</div>;
  }

  const hasActions = Boolean(onEdit || onDelete || rowActions.length);

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={{ width: col.width }}>
                {col.header}
              </th>
            ))}
            {hasActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => (
            <tr key={row.id ?? rowIdx}>
              {columns.map((col, colIdx) => (
                <td key={colIdx}>
                  {typeof col.accessor === 'function'
                    ? col.accessor(row)
                    : String(row[col.accessor] ?? '-')}
                </td>
              ))}
              {hasActions && (
                <td className="table-actions">
                  {rowActions.map((action) => (
                    <button
                      key={action.label}
                      className={`btn-action btn-action--${action.variant ?? 'default'}`}
                      onClick={() => action.onClick(row)}
                      title={action.label}
                      type="button"
                    >
                      {action.label}
                    </button>
                  ))}
                  {onEdit && (
                    <button
                      className="btn-action btn-action--info"
                      onClick={() => onEdit(row)}
                      title="Modifier"
                      type="button"
                    >
                      Modifier
                    </button>
                  )}
                  {onDelete && (
                    <button
                      className="btn-action btn-action--danger"
                      onClick={() => onDelete(row)}
                      title="Supprimer"
                      type="button"
                    >
                      Supprimer
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
