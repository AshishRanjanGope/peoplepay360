import React from 'react';
import TopNav from './TopNav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-navy font-sans flex flex-col">
      <TopNav />
      {import.meta.env.VITE_PORTFOLIO_READ_ONLY === 'true' && (
        <div className="bg-accent/5 px-3 py-1.5 text-center text-xs font-medium text-accent">
          Portfolio demo &middot; Sample data &middot; Read-only
        </div>
      )}
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
