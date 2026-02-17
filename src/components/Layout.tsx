import { useState } from 'react';
import { AppBar } from './AppBar';
import { BottomNav } from './BottomNav';
import { MobileDrawer } from './MobileDrawer';

type View = 'dashboard' | 'transactions' | 'recurring' | 'accounts' | 'cards' | 'reports' | 'import' | 'settings' | 'manual';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  onViewChange: (view: View) => void;
}

export function Layout({ children, currentView, onViewChange }: LayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Map bottom nav views to full view types
  const handleBottomNavChange = (view: 'dashboard' | 'transactions' | 'accounts' | 'cards' | 'settings') => {
    if (view === 'settings') {
      // Open drawer for settings and other options
      setDrawerOpen(true);
    } else {
      onViewChange(view);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* App Bar */}
      <AppBar onMenuClick={() => setDrawerOpen(true)} />

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentView={currentView}
        onViewChange={onViewChange}
      />

      {/* Main Content */}
      <main className="pt-14 pb-20 min-h-screen">
        <div className="p-4 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav
        currentView={currentView === 'settings' || currentView === 'import' || currentView === 'recurring' || currentView === 'reports' || currentView === 'manual' ? 'settings' : currentView}
        onViewChange={handleBottomNavChange}
      />
    </div>
  );
}
