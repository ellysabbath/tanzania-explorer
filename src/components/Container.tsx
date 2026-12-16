import type { ReactNode } from 'react';

export default function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`w-full max-w-7xl mx-auto px-3 sm:px-5 md:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}