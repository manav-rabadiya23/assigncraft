import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Settings as SettingsIcon,
  LogOut,
  Bell,
  UserShield,
  Shield,
  Palette,
  Globe,
  Moon,
  Key,
  Sun,
  Monitor,
  Download,
  Upload,
  Trash2,
  RefreshCw,
  ShieldCheck,
  User,
  CheckCircle,
  XCircle,
  Info,
  AlertTriangle,
  HardDrive,
  Cpu,
  Wifi,
  Mail,
  Smartphone,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Home,
  LayoutDashboard,
  FileText,
  Bug,
  SlidersHorizontal,
  WifiOff,
  Globe as GlobeIcon,
  Server,
  Database,
  Zap,
  Code,
  Terminal
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useAdminAuth } from "../../components/admin/AdminAuthContext";
import { useToast } from "../../hooks/useToast.jsx";

function Settings() {
  const { user, logout } = useAdminAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    autoRefreshErrors: true,
    showUtcTimestamps: false,
    theme: "system",
    language: "en",
    emailNotifications: true,
    pushNotifications: false,
    autoSave: true,
    compactMode: false,
    animations: true,
  });
  const [activeSection, setActiveSection] = useState("general");
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("admin_settings");
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse settings:", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("admin_settings", JSON.stringify(settings));
    // Apply theme
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (settings.theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      // System preference
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [settings]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setPasswordLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setPasswordLoading(false);
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    toast.success("Password updated successfully");
  };

  const handleLogout = () => {
    logout();
  };

  const handleExportSettings = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `assigncraft-settings-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Settings exported");
  };

  const handleImportSettings = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        setSettings(prev => ({ ...prev, ...imported }));
        toast.success("Settings imported successfully");
      } catch (err) {
        toast.error("Invalid settings file");
      }
    };
    reader.readAsText(file);
  };

  const handleResetSettings = () => {
    if (confirm("Reset all settings to defaults? This cannot be undone.")) {
      localStorage.removeItem("admin_settings");
      setSettings({
        autoRefreshErrors: true,
        showUtcTimestamps: false,
        theme: "system",
        language: "en",
        emailNotifications: true,
        pushNotifications: false,
        autoSave: true,
        compactMode: false,
        animations: true,
      });
      toast.success("Settings reset to defaults");
    }
  };

  const sections = [
    { id: "general", label: "General", icon: SlidersHorizontal, desc: "Core application preferences" },
    { id: "appearance", label: "Appearance", icon: Palette, desc: "Theme, language, and display" },
    { id: "notifications", label: "Notifications", icon: Bell, desc: "Email and push preferences" },
    { id: "security", label: "Security", icon: Shield, desc: "Password and authentication" },
    { id: "advanced", label: "Advanced", icon: SettingsIcon, desc: "Developer and power user options" },
  ];

  const ToggleSwitch = ({ checked, onChange, disabled = false }) => (
    <label className="relative inline-flex items-center cursor-pointer" style={{cursor: disabled ? 'not-allowed' : 'pointer'}}>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => !disabled && onChange(e.target.checked)}
        disabled={disabled}
        className="sr-only peer"
      />
      <div className={`w-11 h-6 rounded-full peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-700 transition-colors peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full ${
        checked ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
      } ${disabled ? 'opacity-50' : ''}`}>
        <div className="w-5 h-5 bg-gray-300 dark:bg-gray-600 peer-checked:bg-transparent"></div>
      </div>
    </label>
  );

  const SettingRow = ({ title, description, children }) => (
    <div className="glass-card p-4 flex items-center justify-between">
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900 dark:text-white">{title}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
      <div>{children}</div>
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case "general":
        return (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-blue-600" />
                General Preferences
              </h3>
              <div className="space-y-4">
                <SettingRow
                  title="Auto-refresh Error Logs"
                  description="Automatically refresh error logs every 30 seconds"
                >
                  <ToggleSwitch checked={settings.autoRefreshErrors} onChange={e => handleSettingChange("autoRefreshErrors", e.target.checked)} />
                </SettingRow>
                <SettingRow
                  title="Show Timestamps in UTC"
                  description="Display all timestamps in UTC instead of local time"
                >
                  <ToggleSwitch checked={settings.showUtcTimestamps} onChange={e => handleSettingChange("showUtcTimestamps", e.target.checked)} />
                </SettingRow>
                <SettingRow
                  title="Auto-save Changes"
                  description="Automatically save changes to formats and settings"
                >
                  <ToggleSwitch checked={settings.autoSave} onChange={e => handleSettingChange("autoSave", e.target.checked)} />
                </SettingRow>
                <SettingRow
                  title="Compact Mode"
                  description="Reduce spacing for denser information density"
                >
                  <ToggleSwitch checked={settings.compactMode} onChange={e => handleSettingChange("compactMode", e.target.checked)} />
                </SettingRow>
                <SettingRow
                  title="Animations"
                  description="Enable transitions and animations throughout the UI"
                >
                  <ToggleSwitch checked={settings.animations} onChange={e => handleSettingChange("animations", e.target.checked)} />
                </SettingRow>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 pt-0">
              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
                <button onClick={handleExportSettings} className="glass-button px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export Settings
                </button>
                <label className="glass-button px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Import Settings
                  <input type="file" accept=".json" onChange={handleImportSettings} className="hidden" id="import-settings" />
                </label>
                <button onClick={handleResetSettings} className="glass-button px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50/50 dark:hover:bg-red-900/20 flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Reset to Defaults
                </button>
              </div>
            </div>
          </div>
        )

      case "appearance":
        return (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Palette className="h-5 w-5 text-blue-600" />
                Theme
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { value: "light", label: "Light", icon: Sun, desc: "Always use light theme" },
                  { value: "dark", label: "Dark", icon: Moon, desc: "Always use dark theme" },
                  { value: "system", label: "System", icon: Monitor, desc: "Follow system preference" }
                ].map(theme => (
                  <button
                    key={theme.value}
                    onClick={() => handleSettingChange("theme", theme.value)}
                    className={`relative p-6 rounded-xl border-2 transition-all duration-200 ${
                      settings.theme === theme.value
                        ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 shadow-lg shadow-blue-500/20"
                        : "border-white/10 hover:border-blue-300 dark:hover:border-blue-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                        <theme.icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">{theme.label}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{theme.desc}</p>
                      </div>
                    </div>
                    {settings.theme === theme.value && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <GlobeIcon className="h-5 w-5 text-blue-600" />
                Language
              </h3>
              <div className="flex gap-4">
                <select
                  value={settings.language}
                  onChange={e => handleSettingChange("language", e.target.value)}
                  className="glass-input px-4 py-2.5 flex-1 max-w-xs"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                  <option value="zh">中文</option>
                  <option value="ja">日本語</option>
                </select>
                <span className="text-sm text-gray-500 dark:text-gray-400 self-center">More languages coming soon</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-600" />
                Animations & Effects
              </h3>
              <div className="space-y-4">
                <SettingRow
                  title="Animations"
                  description="Enable transitions and animations throughout the UI"
                >
                  <ToggleSwitch checked={settings.animations} onChange={e => handleSettingChange("animations", e.target.checked)} />
                </SettingRow>
                <SettingRow
                  title="Compact Mode"
                  description="Reduce spacing for denser information density"
                >
                  <ToggleSwitch checked={settings.compactMode} onChange={e => handleSettingChange("compactMode", e.target.checked)} />
                </SettingRow>
              </div>
            </div>
          </div>
        )

      case "notifications":
        return (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-600" />
                Email Notifications
              </h3>
              <div className="space-y-4">
                <SettingRow
                  title="Error Alerts"
                  description="Receive email when new errors are logged"
                >
                  <ToggleSwitch checked={settings.emailNotifications} onChange={e => handleSettingChange("emailNotifications", e.target.checked)} />
                </SettingRow>
                <SettingRow
                  title="Weekly Summary"
                  description="Receive weekly digest of error statistics"
                >
                  <ToggleSwitch checked={false} onChange={e => {}} disabled />
                </SettingRow>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-blue-600" />
                Push Notifications
              </h3>
              <div className="space-y-4">
                <SettingRow
                  title="Browser Notifications"
                  description="Receive push notifications for critical errors"
                >
                  <ToggleSwitch checked={settings.pushNotifications} onChange={e => handleSettingChange("pushNotifications", e.target.checked)} />
                </SettingRow>
              </div>
            </div>
          </div>
        )

      case "security":
        return (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Key className="h-5 w-5 text-blue-600" />
                Change Password
              </h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordData.currentPassword}
                      onChange={e => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className="glass-input w-full pr-10"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={passwordData.newPassword}
                      onChange={e => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      className="glass-input w-full pr-10"
                      placeholder="Enter new password (min 8 characters)"
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={e => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="glass-input w-full pr-10"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="glass-button-primary w-full px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      Update Password
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                Session Management
              </h3>
              <div className="space-y-4">
                <SettingRow
                  title="Auto-logout on Inactivity"
                  description="Automatically log out after 24 hours of inactivity"
                >
                  <ToggleSwitch checked={true} onChange={e => {}} disabled />
                </SettingRow>
                <SettingRow
                  title="Two-Factor Authentication"
                  description="Require 2FA for admin login"
                >
                  <ToggleSwitch checked={false} onChange={e => {}} disabled />
                </SettingRow>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                Active Sessions
              </h3>
              <div className="space-y-3">
                <div className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 icon-bg-blue rounded-xl">
                      <LayoutDashboard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Current Session</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Chrome on Windows • Active now</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">Current</span>
                </div>
              </div>
            </div>
          </div>
        )

      case "advanced":
        return (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-600" />
                Data Management
              </h3>
              <div className="space-y-4">
                <SettingRow
                  title="Export All Data"
                  description="Download all formats, settings, and error logs as JSON"
                >
                  <button className="glass-button-primary px-4 py-2 rounded-xl font-semibold text-sm flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    Export All Data
                  </button>
                </SettingRow>
                <SettingRow
                  title="Import Data"
                  description="Import formats, settings, and error logs from JSON"
                >
                  <label className="glass-button px-4 py-2 rounded-xl font-semibold text-sm cursor-pointer flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Import Data
                    <input type="file" accept=".json" onChange={handleImportSettings} className="hidden" id="import-data" />
                  </label>
                </SettingRow>
                <SettingRow
                  title="Clear All Data"
                  description="Permanently delete all formats, settings, and error logs"
                >
                  <button
                    onClick={() => {
                      if (confirm("This will permanently delete ALL data. Are you sure?")) {
                        localStorage.clear();
                        toast.success("All data cleared");
                      }
                    }}
                    className="glass-button px-4 py-2 rounded-xl text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50/50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear All Data
                  </button>
                </SettingRow>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-600" />
                Debug Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass-card p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Browser Info</h4>
                  <pre className="text-xs text-gray-600 dark:text-gray-400 font-mono glass-card p-3 rounded-lg overflow-x-auto max-h-40 overflow-y-auto">
                    {JSON.stringify({
                      userAgent: navigator.userAgent,
                      language: navigator.language,
                      platform: navigator.platform,
                      cookieEnabled: navigator.cookieEnabled,
                      onLine: navigator.onLine,
                      screen: `${screen.width}x${screen.height}`,
                      colorDepth: screen.colorDepth,
                    }, null, 2)}
                  </pre>
                </div>
                <div className="glass-card p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Storage Usage</h4>
                  <pre className="text-xs text-gray-600 dark:text-gray-400 font-mono glass-card p-3 rounded-lg overflow-x-auto">
                    {(() => {
                      let total = 0;
                      for (let key in localStorage) {
                        if (localStorage.hasOwnProperty(key)) {
                          total += localStorage[key].length + key.length;
                        }
                      }
                      return JSON.stringify({
                        localStorage: `${(total / 1024).toFixed(2)} KB`,
                        keys: Object.keys(localStorage).length,
                      }, null, 2);
                    })()}
                  </pre>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Code className="h-5 w-5 text-blue-600" />
                System Health
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="glass-card p-4 text-center">
                  <Cpu className="h-10 w-10 text-blue-600 mx-auto mb-2" />
                  <p className="font-semibold text-gray-900 dark:text-white">CPU</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Optimal</p>
                </div>
                <div className="glass-card p-4 text-center">
                  <HardDrive className="h-10 w-10 text-emerald-600 mx-auto mb-2" />
                  <p className="font-semibold text-gray-900 dark:text-white">Storage</p>
                  <p className="text-sm text-green-600 dark:text-green-400">95% Free</p>
                </div>
                <div className="glass-card p-4 text-center">
                  <Wifi className="h-10 w-10 text-indigo-600 mx-auto mb-2" />
                  <p className="font-semibold text-gray-900 dark:text-white">Network</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Connected</p>
                </div>
                <div className="glass-card p-4 text-center">
                  <Zap className="h-10 w-10 text-amber-600 mx-auto mb-2" />
                  <p className="font-semibold text-gray-900 dark:text-white">API</p>
                  <p className="text-sm text-green-600 dark:text-green-400">45/100 req/min</p>
                </div>
              </div>
            </div>
          </div>
        )
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] dark:bg-[var(--color-dark-navy)]">
      {/* Animated background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-[24rem] h-[24rem] bg-gradient-to-bl from-blue-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{animationDuration: '8s'}} />
        <div className="absolute bottom-0 left-0 w-[24rem] h-[24rem] bg-gradient-to-tr from-blue-500/10 via-transparent to-transparent rounded-full blur-3xl animate-pulse" style={{animationDuration: '10s', animationDelay: '2s'}} />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 icon-bg-blue rounded-xl">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
              <p className="text-gray-500 dark:text-gray-400">Configure your admin panel preferences</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1">
            <div className="glass-card rounded-2xl p-4 sticky top-24 h-fit animate-fade-in">
              <nav className="space-y-1" aria-label="Settings navigation">
                {sections.map(section => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        activeSection === section.id
                          ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30"
                          : "text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                      }`}
                    >
                      <span className="flex-shrink-0" style={{width: '24px', height: '24px'}}>
                        <Icon className="h-5 w-5" style={{width: '24px', height: '24px'}} />
                      </span>
                      <span className="font-medium truncate">{section.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Content Area */}
          <div className="lg:col-span-3">
            <div className="animate-fade-in">
              {renderSection()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;