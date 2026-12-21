import { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Bug,
  Settings,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Bell,
  Shield,
  User,
  LogOut,
  Search,
  RefreshCw,
  Download,
  Upload,
  Plus,
  Trash2,
  Copy,
  Filter,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  SlidersHorizontal,
  MoreHorizontal,
  ArrowUpRight,
  Home
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useToast } from "../../hooks/useToast.jsx";
import { AdminAuthProvider } from "./AdminAuthContext";

export function AdminLayout({ children }) {
  return (
    <AdminAuthProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminAuthProvider>
  );
}

function AdminLayoutInner({ children }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const { toasts, dismissToast } = useToast();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (showProfileMenu) {
      const handleClickOutside = (e) => {
        if (!e.target.closest('[data-profile-menu]')) {
          setShowProfileMenu(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showProfileMenu]);

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/admin", desc: "Overview & analytics" },
    { id: "formats", label: "Format Manager", icon: FileText, href: "/admin/formats", desc: "Manage detection formats" },
    { id: "error-logs", label: "Error Logs", icon: Bug, href: "/admin/error-logs", desc: "Monitor & debug errors" },
    { id: "settings", label: "Settings", icon: Settings, href: "/admin/settings", desc: "Panel preferences" },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-background)] dark:bg-[var(--color-dark-navy)]">
      {/* Animated background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-[24rem] h-[24rem] bg-gradient-to-bl from-blue-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{animationDuration: '8s'}} />
        <div className="absolute bottom-0 left-0 w-[24rem] h-[24rem] bg-gradient-to-tr from-blue-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{animationDuration: '10s', animationDelay: '2s'}} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] bg-gradient-to-r from-blue-500/5 via-transparent to-emerald-500/5 rounded-full blur-3xl animate-pulse" style={{animationDuration: '12s', animationDelay: '4s'}} />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 transition-all duration-300 ease-out ${
          sidebarOpen ? "w-64 lg:w-64" : "w-20 lg:w-20"
        } glass-sidebar ${sidebarOpen && isMobile ? "open" : ""}`}
        data-sidebar
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="flex items-center gap-3 p-4 border-b border-white/10">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg shadow-blue-500/30">
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 min-w-0 overflow-hidden lg:block">
              {sidebarOpen && (
                <>
                  <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate">Admin Panel</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">AssignCraft Administration</p>
                </>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Admin navigation">
            {sidebarItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href || (item.id !== 'dashboard' && location.pathname.startsWith(item.href));
              return (
                <NavLink
                  key={item.id}
                  to={item.href}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30"
                      : "text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                    }
                  `}
                  title={item.desc}
                >
                  <span className="flex-shrink-0" style={{width: '24px', height: '24px'}}>
                    <Icon className="h-5 w-5" style={{width: '24px', height: '24px'}} />
                  </span>
                  <span className="font-medium truncate lg:inline transition-opacity" style={{opacity: sidebarOpen ? 1 : 0, width: sidebarOpen ? 'auto' : 0}}>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-white/10 space-y-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition"
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <ChevronLeft className={`h-5 w-5 flex-shrink-0 transition-transform duration-200 ${sidebarOpen ? "rotate-180" : ""}`} />
              <span className="font-medium lg:inline transition-opacity" style={{opacity: sidebarOpen ? 1 : 0}}>
                {sidebarOpen ? "Collapse" : "Expand"}
              </span>
            </button>
            <button
              onClick={() => window.location.href = "/"}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition"
              title="Back to App"
            >
              <ArrowLeft className="h-5 w-5 flex-shrink-0" />
              <span className="font-medium lg:inline transition-opacity" style={{opacity: sidebarOpen ? 1 : 0}}>
                {sidebarOpen ? "Back to App" : ""}
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`transition-all duration-300 min-h-screen ${sidebarOpen ? "lg:ml-64" : "lg:ml-20"}`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-30 glass-header">
          <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-white/10 transition"
                aria-label="Toggle sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden lg:block">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">AssignCraft Administration</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Search placeholder */}
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search formats, errors, settings..."
                  className="glass-input pl-10 pr-4 py-2 w-64 md:w-80 text-sm text-gray-900 dark:text-white placeholder-gray-400"
                />
              </div>

              {/* Notification Bell */}
              <button 
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition relative"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
              </button>

              {/* Profile Menu */}
              <div className="relative" data-profile-menu>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-xl text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition"
                  aria-label="Profile menu"
                  aria-expanded={showProfileMenu}
                >
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <span className="hidden sm:block font-medium text-sm text-gray-900 dark:text-white">Admin</span>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-48 glass-modal py-2 shadow-xl animate-scale-in" role="menu">
                    <div className="px-3 py-2 border-b border-white/10">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">Admin User</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">admin@assigncraft.com</p>
                    </div>
                    <button 
                      role="menuitem"
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10 flex items-center gap-2"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </button>
                    <button 
                      role="menuitem"
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10 flex items-center gap-2"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </button>
                    <hr className="my-2 border-white/10" />
                    <button 
                      role="menuitem"
                      onClick={() => window.location.href = "/"}
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10 flex items-center gap-2"
                    >
                      <Home className="h-4 w-4" />
                      Back to App
                    </button>
                    <button 
                      role="menuitem"
                      className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50/50 dark:hover:bg-red-900/20 flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile back to app */}
              <button
                onClick={() => window.location.href = "/"}
                className="md:hidden p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition"
                aria-label="Back to App"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-6">
          {/* Main Content */}
          <div className="animate-fade-in">
            {children}
          </div>
        </div>
      </main>

      {/* Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`glass-card px-4 py-3 shadow-lg animate-slide-in-right ${toast.type === 'error' ? 'border-red-200 dark:border-red-800' : toast.type === 'success' ? 'border-emerald-200 dark:border-emerald-800' : 'border-blue-200 dark:border-blue-800'}`}
            onClick={() => dismissToast(toast.id)}
          >
            <div className="flex items-center gap-3">
              <span className="flex-1 text-sm text-gray-900 dark:text-white">{toast.message}</span>
              <button onClick={(e) => { e.stopPropagation(); dismissToast(toast.id); }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminLayout;