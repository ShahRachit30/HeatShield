import { useRef, useState, type ComponentType, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  Shield,
  X,
} from 'lucide-react';
import { EASE_CRISP, PILL_SPRING } from './motionKit';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  group: 'Operations' | 'Intelligence' | 'Governance';
  icon: ComponentType<{ className?: string }>;
}

interface FigmaWorkspaceLayoutProps {
  children: ReactNode;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  navItems: WorkspaceNavItem[];
  userName: string;
  userEmail: string;
  userRole: string;
  onLogout: () => void;
  activeAlertsCount: number;
  canDispatchAlerts?: boolean;
}

const NAV_GROUPS: Array<WorkspaceNavItem['group']> = ['Operations', 'Intelligence', 'Governance'];

export function FigmaWorkspaceLayout({
  children,
  activeTab,
  onSelectTab,
  navItems,
  userName,
  userEmail,
  userRole,
  onLogout,
  activeAlertsCount,
  canDispatchAlerts = true,
}: FigmaWorkspaceLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const viewRef = useRef<HTMLDivElement>(null);

  const activeItem = navItems.find((item) => item.id === activeTab);
  const activeLabel = activeItem?.label ?? 'Command Overview';
  const activeGroup = activeItem?.group ?? 'Operations';

  const initials = (userName || userEmail || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  // groupId keeps the desktop sidebar and the mobile drawer from sharing one layoutId.
  const renderNavGroups = (groupId: string, onAfterSelect?: () => void) => (
    <LayoutGroup id={groupId}>
      <div className="space-y-6">
        {NAV_GROUPS.map((groupName) => {
          const groupItems = navItems.filter((item) => item.group === groupName);
          if (groupItems.length === 0) return null;

          return (
            <div key={groupName}>
              <div className="px-3 pb-1.5 font-display text-[11px] font-semibold tracking-wide text-stone-400">
                {groupName}
              </div>
              <div className="space-y-0.5">
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeTab;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-glide
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onSelectTab(item.id);
                        onAfterSelect?.();
                      }}
                      className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2 font-display text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                        isActive ? 'font-semibold text-stone-900' : 'text-stone-600 hover:bg-white/50 hover:text-stone-900'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          transition={PILL_SPRING}
                          className="absolute inset-0 rounded-xl bg-white/90 shadow-[0_8px_18px_-10px_rgba(74,52,28,0.35),inset_0_1.5px_0_rgba(255,255,255,1)] ring-1 ring-white"
                        >
                          <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-orange-600" />
                        </motion.span>
                      )}
                      <span className="glide-content relative z-10 flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                            isActive ? 'text-orange-600' : 'text-stone-400 group-hover:text-stone-700'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === 'alerts' && activeAlertsCount > 0 && (
                        <span className="relative z-10 ml-2 font-mono text-[11px] font-semibold tabular-nums text-red-600">
                          {activeAlertsCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </LayoutGroup>
  );

  return (
    <div className="flex min-h-screen font-sans text-stone-900 selection:bg-orange-100 selection:text-orange-950">
      {/* Desktop frosted sidebar: 256px, pinned */}
      <aside className="glass-sidebar hidden w-64 shrink-0 flex-col justify-between lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
        <div className="relative z-10 flex flex-col">
          {/* Brand wordmark */}
          <div className="flex h-16 items-center gap-2.5 border-b border-white/60 px-5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white shadow-[0_8px_16px_-6px_rgba(234,88,12,0.6),inset_0_1px_0_rgba(255,255,255,0.35)]">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="shrink-0 whitespace-nowrap font-display text-base font-bold tracking-tight text-stone-900">
              HeatShield
            </span>
          </div>

          <nav aria-label="Workspace Navigation" className="p-3 pt-5">
            {renderNavGroups('desktop-nav')}
          </nav>
        </div>

        {/* Account footer */}
        <div className="relative z-10 border-t border-white/60 p-3.5">
          <div className="glass-subcard flex items-center justify-between gap-2 rounded-xl px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-900 font-display text-xs font-semibold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="truncate font-display text-xs font-semibold text-stone-900">{userName}</div>
                <div className="truncate text-[11px] text-stone-500">{userRole}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-stone-400 hover:bg-white hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky frosted top bar: 64px */}
        <header className="glass-topbar sticky top-0 z-30 flex h-16 items-center justify-between gap-8 px-4 lg:px-8">
          <div className="relative z-10 flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="glass-subcard rounded-xl p-2 text-stone-700 hover:bg-white lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden whitespace-nowrap text-stone-500 sm:inline">HeatShield India</span>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-stone-400 sm:inline" aria-hidden="true" />
              <span className="hidden whitespace-nowrap text-stone-500 md:inline">{activeGroup}</span>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-stone-400 md:inline" aria-hidden="true" />
              <motion.h1
                key={activeLabel}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE_CRISP }}
                className="truncate font-display text-sm font-semibold text-stone-900"
              >
                {activeLabel}
              </motion.h1>
            </nav>
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-3">
            {canDispatchAlerts && (
              <button
                type="button"
                onClick={() => onSelectTab('alerts')}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-3.5 py-2 font-display text-xs font-semibold text-white shadow-[0_10px_20px_-10px_rgba(234,88,12,0.75),inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dispatch Alert</span>
                {activeAlertsCount > 0 && (
                  <span className="font-mono text-[11px] tabular-nums text-orange-100">({activeAlertsCount})</span>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Mobile slide-over drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-drawer"
              className="fixed inset-0 z-[60] flex lg:hidden"
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 1 }}
              transition={{ duration: 0.22 }}
            >
              <motion.div
                className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm"
                onClick={() => setMobileMenuOpen(false)}
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                className="glass-sidebar relative z-10 flex w-72 max-w-[85vw] flex-col justify-between shadow-xl"
                initial={{ x: '-102%' }}
                animate={{ x: 0 }}
                exit={{ x: '-102%' }}
                transition={{ duration: 0.28, ease: EASE_CRISP }}
              >
                <div className="relative z-10">
                  <div className="flex h-16 items-center justify-between border-b border-white/60 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-600 text-white">
                        <Shield className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="font-display text-base font-bold text-stone-900">HeatShield</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      aria-label="Close navigation menu"
                      className="rounded-lg p-1.5 text-stone-500 hover:bg-white/70"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <nav aria-label="Mobile Navigation" className="p-3 pt-4">
                    {renderNavGroups('mobile-nav', () => setMobileMenuOpen(false))}
                  </nav>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/60 p-4">
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-display text-xs font-semibold text-stone-900">{userName}</div>
                    <div className="truncate text-[11px] text-stone-500">{userEmail}</div>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    aria-label="Sign out"
                    className="glass-subcard rounded-lg p-2 text-stone-600 hover:bg-white"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace canvas: views settle in with an 8px rise and a 4px blur clear */}
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              ref={viewRef}
              className="mx-auto max-w-[1380px]"
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(2px)', transition: { duration: 0.16, ease: EASE_CRISP } }}
              transition={{ duration: 0.22, ease: EASE_CRISP }}
              onAnimationComplete={() => {
                // Drop the leftover transform/filter so fixed-position children
                // (for example the fullscreen 3D simulator) anchor to the viewport.
                const el = viewRef.current;
                if (el) {
                  el.style.transform = 'none';
                  el.style.filter = 'none';
                }
              }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
