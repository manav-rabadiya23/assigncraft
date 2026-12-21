import { useState, useEffect } from "react";
import {
  Bug,
  Download,
  Trash2,
  Copy,
  Clock,
  ArrowUpRightFromSquare,
  Search,
  Filter,
  X,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  FileText
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useAdminAuth } from "../../components/admin/AdminAuthContext";
import { useToast } from "../../hooks/useToast.jsx";
import { exportErrors, getErrors, clearErrors } from "../../utils/errorLogger";

function ErrorLogs() {
  const { user } = useAdminAuth();
  const { toast } = useToast();
  const [errorLogs, setErrorLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadErrorLogs();
  }, []);

  const loadErrorLogs = () => {
    setLoading(true);
    try {
      const errorsData = localStorage.getItem("assigncraft_error_logs");
      const errors = errorsData ? JSON.parse(errorsData) : [];
      setErrorLogs(errors);
    } catch (error) {
      console.error("Failed to load error logs:", error);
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
    if (confirm("Are you sure you want to clear all error logs? This cannot be undone.")) {
      clearErrors();
      setErrorLogs([]);
      toast.success("All error logs cleared");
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

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const filteredErrors = errorLogs.filter(error =>
    error.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
    error.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (error.context && JSON.stringify(error.context).toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 icon-bg-red rounded-xl">
              <Bug className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Error Logs</h2>
              <p className="text-gray-500 dark:text-gray-400">Monitor and debug application errors</p>
            </div>
          </div>
          <span className="glass-card px-3 py-1 text-sm font-semibold rounded-full text-red-700 dark:text-red-300">{errorLogs.length} errors</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search errors..."
              className="glass-input pl-10 pr-4 py-2.5 w-full sm:w-64"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={exportErrors} className="glass-button px-4 py-2 text-sm font-semibold rounded-xl flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export JSON
            </button>
            <button onClick={handleClearErrors} className="glass-button px-4 py-2 text-sm font-semibold rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50/50 dark:hover:bg-red-900/20 flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Clear All
            </button>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {errorLogs.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400">
            <AlertCircle className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-lg font-medium text-gray-600 dark:text-gray-300 mb-1">No errors recorded yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">Errors will appear here when they occur</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/30 dark:bg-white/5 border-b border-white/10">
                <tr className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Context</th>
                  <th className="w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredErrors.map((error, index) => (
                  <tr key={error.id} className="hover:bg-white/30 dark:hover:bg-white/5">
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 font-mono">
                      {new Date(error.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 max-w-md truncate" title={error.message}>
                      {error.message}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 font-mono truncate max-w-xs" title={error.url}>
                      {error.url}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                      {error.context ? JSON.stringify(error.context).slice(0, 50) + "..." : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          const err = errorLogs[index];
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
          </div>
        )}
      </div>
    </div>
  );
}

export default ErrorLogs;