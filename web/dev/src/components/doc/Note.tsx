import type { ReactNode } from 'react';

interface NoteProps {
  title: string;
  variant?: 'info' | 'danger';
  children: ReactNode;
}

export default function Note({ title, variant = 'info', children }: NoteProps) {
  return (
    <div className={variant === 'danger' ? 'gs-note gs-note-danger' : 'gs-note'}>
      <strong className="gs-note-title">{title}</strong>
      {children}
    </div>
  );
}
