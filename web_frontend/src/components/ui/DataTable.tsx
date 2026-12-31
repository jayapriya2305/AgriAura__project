import { useId } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
}

export interface DataTableProps<T> {
  caption: string;
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  emptyMessage?: string;
  className?: string;
}

/**
 * Semantic responsive table with sticky column/row headers.
 * Below 600px container width, transforms cleanly into stacked labeled rows.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  emptyMessage = 'No records available.',
  className,
}: DataTableProps<T>) {
  const captionId = useId();

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className={cn(
        'aura-table-wrapper rounded-2xl border border-aura-border bg-white shadow-[var(--shadow-card)]',
        className
      )}
    >
      <table className="aura-table text-left text-sm">
        <caption id={captionId} className="visually-hidden">
          {caption}
        </caption>
        <thead>
          <tr className="bg-aura-mint-100 text-aura-heading">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'whitespace-nowrap border-b border-aura-border px-4 py-3 text-xs font-semibold uppercase tracking-wide',
                  col.align === 'right' && 'text-right',
                  col.align === 'center' && 'text-center'
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef5ef]">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-10 text-center text-sm text-aura-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-aura-canvas/80 transition-colors">
                {columns.map((col, idx) =>
                  idx === 0 ? (
                    <th
                      key={col.key}
                      scope="row"
                      className="bg-white px-4 py-3 font-semibold text-aura-ink whitespace-nowrap"
                    >
                      {col.render(row)}
                    </th>
                  ) : (
                    <td
                      key={col.key}
                      data-label={col.header}
                      className={cn(
                        'px-4 py-3 text-aura-muted',
                        col.align === 'right' && 'text-right',
                        col.align === 'center' && 'text-center'
                      )}
                    >
                      {col.render(row)}
                    </td>
                  )
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
