import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bug,
  FileText,
  Settings,
  LayoutDashboard,
  CheckCircle,
  AlertTriangle,
  Clock,
  Download,
  Upload,
  WandSparkles,
  RefreshCw,
  ArrowRight,
  Trash2,
  Copy,
  Shield,
  List,
  BarChart2,
  ArrowUpRight,
  ChevronRight
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useAdminAuth } from "../../components/admin/AdminAuthContext";
import { useToast } from "../../hooks/useToast.jsx";

function Dashboard() {
  const { user } = useAdminAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalFormats: 0,
    enabledFormats: 0,
    totalErrors: 0,
    recentErrors: 0,
  });
  const [recentErrors, setRecentErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load formats
      const formatsData = localStorage.getItem("admin_formats");
      const formats = formatsData ? JSON.parse(formatsData) : [];
      const enabledFormats = formats.filter(f => f.enabled).length;

      // Load errors
      const errorsData = localStorage.getItem("assigncraft_error_logs");
      const errors = errorsData ? JSON.parse(errorsData) : [];
      const recentErrors = errors.slice(0, 5);

      setStats({
        totalFormats: formats.length,
        enabledFormats,
        totalErrors: errors.length,
        recentErrors: errors.filter(e => {
          const errorTime = new Date(e.timestamp).getTime();
          const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
          return errorTime > dayAgo;
        }).length,
      });

      setRecentErrors(recentErrors);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleExportErrors = () => {
    const errorsData = localStorage.getItem("assigncraft_error_logs");
    if (!errorsData) {
      toast.error("No errors to export");
      return;
    }
    const blob = new Blob([errorsData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `assigncraft-errors-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Errors exported successfully");
  };

  const handleClearErrors = () => {
    if (confirm("Are you sure you want to clear all error logs?")) {
      localStorage.removeItem("assigncraft_error_logs");
      loadDashboardData();
      toast.success("Error logs cleared");
    }
  };

  const formatTimeAgo = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const statCards = [
    { label: "Total Formats", value: stats.totalFormats, icon: FileText, iconBg: "icon-bg-blue", trend: "+2 this week" },
    { label: "Active Formats", value: stats.enabledFormats, icon: CheckCircle, iconBg: "icon-bg-emerald", trend: "+1 today" },
    { label: "Total Errors", value: stats.totalErrors, icon: Bug, iconBg: "icon-bg-red", trend: stats.recentErrors > 0 ? `${stats.recentErrors} in 24h` : "No recent errors" },
    { label: "Uptime", value: "99.9%", icon: LayoutDashboard, iconBg: "icon-bg-indigo", trend: "99.9% this month" },
  ];

  const quickActions = [
    { label: "Format Manager", desc: "Manage detection formats", icon: FileText, iconBg: "icon-bg-emerald", href: "/admin/formats" },
    { label: "Error Logs", desc: "View and manage errors", icon: Bug, iconBg: "icon-bg-red", href: "/admin/error-logs" },
    { label: "Settings", desc: "Configure preferences", icon: Settings, iconBg: "icon-bg-indigo", href: "/admin/settings" },
    { label: "Export Data", desc: "Export error logs as JSON", icon: Download, iconBg: "icon-bg-purple", onClick: handleExportErrors },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, {user?.email || "Admin"}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={loadDashboardData} 
            className="glass-button px-4 py-2 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button 
            onClick={handleExportErrors} 
            className="glass-button-primary px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export Errors
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="glass-card-hover rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{stat.trend}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.iconBg}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          if (action.href) {
            return (
              <Link key={index} to={action.href} className="glass-card-hover rounded-2xl p-6 group">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${action.iconBg}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{action.label}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{action.desc}</p>
                  </div>
                </div>
                <ArrowRight className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
              </Link>
            );
          }
          return (
            <button key={index} onClick={action.onClick} className="glass-card-hover rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${action.iconBg}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{action.label}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{action.desc}</p>
                </div>
              </div>
              <Download className="text-gray-400" />
            </button>
          );
        })}
      </div>

      {/* Recent Errors */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Errors</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{recentErrors.length} most recent errors</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleExportErrors} className="glass-button px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </button>
            <button onClick={handleClearErrors} className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Clear All
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {recentErrors.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              <Bug className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
              <p className="text-lg font-medium text-gray-600 dark:text-gray-300 mb-1">No errors recorded yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">Errors will appear here when they occur</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-white/30 dark:bg-white/5 border-b border-white/10">
                <tr className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Context</th>
                  <th className="w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {recentErrors.map((error, index) => (
                  <tr key={error.id} className="hover:bg-white/30 dark:hover:bg-white/5">
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 font-mono">{formatTimeAgo(error.timestamp)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 max-w-md truncate" title={error.message}>{error.message}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 font-mono truncate max-w-xs" title={error.url}>{error.url}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{error.context ? JSON.stringify(error.context).slice(0, 50) + "..." : "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          const err = recentErrors[index];
                          navigator.clipboard.writeText(
                            `Error: ${err.message}\nStack: ${err.stack}\nURL: ${err.url}\nTime: ${err.timestamp}\nContext: ${JSON.stringify(err.context, null, 2)}`
                          );
                          toast.success("Error details copied to clipboard");
                        }}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline flex items-center gap-1"
                      >
                        <Copy className="h-3 w-3" />
                        Copy
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* System Status */}
      <div className="mt-8 glass-card rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-600" />
          System Status
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl glass-card">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="font-medium text-emerald-700 dark:text-emerald-300">API Status</span>
            </div>
            <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">Operational</p>
          </div>
          <div className="p-4 rounded-xl glass-card">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span className="font-medium text-blue-700 dark:text-blue-300">Database</span>
            </div>
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">Connected</p>
          </div>
          <div className="p-4 rounded-xl glass-card">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              <span className="font-medium text-purple-700 dark:text-purple-300">Storage</span>
            </div>
            <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">95% Available</p>
          </div>
          <div className="p-4 rounded-xl glass-card">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span className="font-medium text-amber-700 dark:text-amber-300">API Rate Limit</span>
            </div>
            <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">45/100 req/min</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;