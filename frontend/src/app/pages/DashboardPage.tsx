import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, HardDrive, Home, Clock, Star, Users, Trash2, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@context/AuthContext';
import { formatFileSize } from '@utils/formatters';
import { FileExplorer } from '@components/dashboard/FileExplorer';
import { UsersPage } from './UsersPage';

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('all-files');

  const navItems = [
    { icon: Home, label: 'Todos los archivos', id: 'all-files' },
    { icon: Clock, label: 'Recientes', id: 'recent' },
    { icon: Star, label: 'Destacados', id: 'starred' },
    { icon: Users, label: 'Compartidos', id: 'shared' },
    { icon: Trash2, label: 'Papelera', id: 'trash' },
  ];
  if (user?.rol === 'administrador') {
    navItems.splice(3, 0, { icon: Users, label: 'Usuarios', id: 'users' });
  }

  return (
    <div className="size-full flex overflow-hidden" style={{ fontFamily: 'var(--font-sans)' }}>
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-[280px] bg-sidebar flex flex-col border-r border-sidebar-border shrink-0 max-md:absolute max-md:h-full max-md:z-50 max-md:shadow-2xl"
          >
            {/* Logo */}
            <div className="p-6 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="size-10 bg-accent rounded-lg flex items-center justify-center">
                  <HardDrive className="size-5 text-accent-foreground" strokeWidth={2.5} />
                </div>
                <div>
                  <h1 className="text-sidebar-foreground" style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.2 }}>
                    Pipe´s Cloud
                  </h1>
                  <p className="text-sidebar-foreground/60" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', marginTop: '2px' }}>
                    Hola! {user?.usuario}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    currentView === item.id
                      ? 'bg-sidebar-accent text-sidebar-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  }`}
                >
                  <item.icon className="size-5" strokeWidth={2} />
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>{item.label}</span>
                </motion.button>
              ))}
            </nav>

            {/* Storage info */}
            <div className="p-4 border-t border-sidebar-border">
              <div className="bg-sidebar-accent/50 rounded-lg p-4 space-y-2">
                {user ? (
                  (() => {
                    const used = user.almacenamiento_usado || 0;
                    const limit = user.almacenamiento_limite || (100 * 1024 * 1024 * 1024);
                    const pct = Math.round((used / Math.max(1, limit)) * 100);
                    return (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sidebar-foreground/70" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                            ALMACENAMIENTO
                          </span>
                          <span className="text-sidebar-foreground" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                            {pct}%
                          </span>
                        </div>

                        <div className="h-2 bg-sidebar/30 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.2, duration: 0.8, ease: 'easeOut' }}
                            className="h-full bg-accent rounded-full"
                          />
                        </div>

                        <p className="text-sidebar-foreground/60" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem' }}>
                          {formatFileSize(used)} de {formatFileSize(limit)} usados
                        </p>
                      </>
                    );
                  })()
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-sidebar-foreground/70" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                      ALMACENAMIENTO
                    </span>
                    <span className="text-sidebar-foreground" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                      --
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Settings & Logout */}
            <div className="p-4 border-t border-sidebar-border space-y-1">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all">
                <Settings className="size-5" strokeWidth={2} />
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>Configuración</span>
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all"
              >
                <LogOut className="size-5" strokeWidth={2} />
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>Cerrar sesión</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b border-border bg-card px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-muted rounded-lg transition-colors shrink-0"
            >
              {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>

            <div className="flex-1" />

            <div className="shrink-0 flex flex-col items-center">
              <div className="size-10 bg-accent rounded-full flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity">
                <span className="text-accent-foreground" style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                  {user?.usuario.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="text-xs text-sidebar-foreground/70 mt-1" style={{ fontFamily: 'var(--font-mono)' }}>
                {user ? (() => {
                  const used = user.almacenamiento_usado || 0;
                  const limit = user.almacenamiento_limite || (100 * 1024 * 1024 * 1024);
                  const pct = limit > 0 ? Number(((used / limit) * 100).toFixed(1)) : 0;
                  return `${formatFileSize(used)} / ${formatFileSize(limit)} — ${pct}%`;
                })() : '--'}
              </div>
            </div>
          </div>
        </header>

        {/* Views */}
        {currentView === 'users' ? <UsersPage /> : <FileExplorer filterView={currentView} />}
      </div>

      {/* Overlay for mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="md:hidden fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>
    </div>
  );
};
