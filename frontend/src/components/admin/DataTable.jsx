import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineChevronUp, HiOutlineChevronDown, HiOutlineTrash, HiOutlineEye } from 'react-icons/hi';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Skeleton } from '../common/Skeleton';

export const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  onRowClick,
  onDelete,
  sortBy,
  onSort,
}) => {
  const [expandedRow, setExpandedRow] = useState(null);

  const handleSort = (columnKey) => {
    const isAsc = sortBy?.key === columnKey && sortBy?.order === 'asc';
    onSort?.({ key: columnKey, order: isAsc ? 'desc' : 'asc' });
  };

  if (loading) return <Skeleton count={5} height="h-16" className="rounded-lg" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-surface-200 dark:border-surface-700">
            {columns.map(col => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={`px-6 py-4 text-left text-sm font-semibold text-surface-700 dark:text-surface-300
                  ${col.sortable ? 'cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-700/50' : ''}
                `}
              >
                <div className="flex items-center gap-2">
                  {col.label}
                  {col.sortable && (
                    <span className="text-xs">
                      {sortBy?.key === col.key ? (
                        sortBy.order === 'asc' ? (
                          <HiOutlineChevronUp className="w-4 h-4" />
                        ) : (
                          <HiOutlineChevronDown className="w-4 h-4" />
                        )
                      ) : (
                        <HiOutlineChevronDown className="w-4 h-4 opacity-30" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
            <th className="px-6 py-4 text-left text-sm font-semibold text-surface-700 dark:text-surface-300">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence>
            {data.map((row, idx) => (
              <motion.tr
                key={row._id || idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="border-b border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors"
              >
                {columns.map(col => (
                  <td key={col.key} className="px-6 py-4 text-sm text-surface-900 dark:text-white">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {onRowClick && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRowClick(row)}
                        className="!p-2"
                      >
                        <HiOutlineEye className="w-4 h-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => onDelete(row._id)}
                        className="!p-2"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
};
