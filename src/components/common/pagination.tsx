'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className = '',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const handlePrevious = () => {
    if (page > 1) {
      onPageChange(page - 1);
    }
  };

  const handleNext = () => {
    if (page < totalPages) {
      onPageChange(page + 1);
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      let startPage = Math.max(1, page - 2);
      let endPage = Math.min(totalPages, page + 2);

      if (page <= 3) {
        endPage = 5;
      } else if (page >= totalPages - 2) {
        startPage = totalPages - 4;
      }

      if (startPage > 1) {
        pages.push(1);
        if (startPage > 2) pages.push('...');
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <nav
      role="navigation"
      aria-label="Paginación"
      className={`flex items-center justify-center space-x-2 py-4 ${className}`}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrevious}
        disabled={page <= 1}
        aria-label="Página anterior"
      >
        Anterior
      </Button>

      <div className="flex items-center space-x-1">
        {getPageNumbers().map((p, index) => {
          if (typeof p === 'string') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-2 py-1 text-sm text-slate-500"
              >
                ...
              </span>
            );
          }

          const isCurrent = p === page;
          return (
            <Button
              key={p}
              variant={isCurrent ? 'default' : 'outline'}
              size="sm"
              onClick={() => onPageChange(p)}
              aria-current={isCurrent ? 'page' : undefined}
              className="w-9 h-9 p-0"
            >
              {p}
            </Button>
          );
        })}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleNext}
        disabled={page >= totalPages}
        aria-label="Siguiente página"
      >
        Siguiente
      </Button>
    </nav>
  );
}

export default Pagination;
