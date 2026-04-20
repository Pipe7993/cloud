import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import type { BreadcrumbItem } from '../../../types/index';

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (folderId: number | null) => void;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, onNavigate }) => {
  return (
    <nav className="flex items-center gap-2 flex-wrap" style={{ fontFamily: 'var(--font-sans)' }}>
      {items.map((item, index) => (
        <React.Fragment key={item.id || 'root'}>
          <button
            onClick={() => onNavigate(item.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
              index === items.length - 1
                ? 'text-foreground bg-muted cursor-default'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            {index === 0 && <Home className="size-4" />}
            <span style={{ fontSize: '0.9rem' }}>{item.nombre}</span>
          </button>
          {index < items.length - 1 && (
            <ChevronRight className="size-4 text-muted-foreground shrink-0" />
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
