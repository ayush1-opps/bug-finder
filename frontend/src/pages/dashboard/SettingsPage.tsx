import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { CogIcon, BellIcon, PaintBrushIcon } from '@heroicons/react/24/outline';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { useThemeStore } from '@/stores';

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { setTheme } = useThemeStore();
  const [activeTab, setActiveTab] = useState('general');

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsAPI.get(),
  });

  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    if (data?.data?.settings) {
      setSettings(data.data.settings);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (newSettings: any) => settingsAPI.update(newSettings),
    onSuccess: (res) => {
      queryClient.setQueryData(['settings'], { data: { settings: res.data.settings } });
      toast.success('Settings saved');
      if (res.data.settings.display?.theme) {
        setTheme(res.data.settings.display.theme === 'system' ? 
          (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') 
          : res.data.settings.display.theme);
      }
    },
    onError: () => toast.error('Failed to save settings'),
  });

  if (isLoading || !settings) return <LoadingScreen />;

  const handleChange = (section: string, field: string, value: any) => {
    setSettings((prev: any) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleSave = () => {
    mutation.mutate(settings);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-surface-500 text-sm mt-1">Manage your app preferences and configurations</p>
        </div>
        <button onClick={handleSave} disabled={mutation.isPending} className="btn-primary px-6">
          {mutation.isPending ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 space-y-1">
          <button 
            onClick={() => setActiveTab('general')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-800'}`}
          >
            <CogIcon className="w-5 h-5" /> General
          </button>
          <button 
            onClick={() => setActiveTab('notifications')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'notifications' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-800'}`}
          >
            <BellIcon className="w-5 h-5" /> Notifications
          </button>
          <button 
            onClick={() => setActiveTab('display')} 
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'display' ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-800'}`}
          >
            <PaintBrushIcon className="w-5 h-5" /> Display
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 card p-6 min-h-[400px]">
          {activeTab === 'general' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-lg font-semibold border-b border-surface-200 dark:border-surface-700 pb-4">General Preferences</h3>
              
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium mb-2">Language</label>
                  <select 
                    value={settings.general?.language || 'en'} 
                    onChange={e => handleChange('general', 'language', e.target.value)}
                    className="input-base"
                  >
                    <option value="en">English (US)</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Timezone</label>
                  <select 
                    value={settings.general?.timezone || 'UTC'} 
                    onChange={e => handleChange('general', 'timezone', e.target.value)}
                    className="input-base"
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Asia/Tokyo">Tokyo (JST)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Date Format</label>
                  <select 
                    value={settings.general?.dateFormat || 'MM/DD/YYYY'} 
                    onChange={e => handleChange('general', 'dateFormat', e.target.value)}
                    className="input-base"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2023)</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2023)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (2023-12-31)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-lg font-semibold border-b border-surface-200 dark:border-surface-700 pb-4">Notification Settings</h3>
              
              <div className="space-y-6 max-w-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-sm">Email Notifications</h4>
                    <p className="text-xs text-surface-500 mt-1">Receive notifications via email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={settings.notifications?.email || false} onChange={e => handleChange('notifications', 'email', e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-surface-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-surface-600 peer-checked:bg-primary-600"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between border-t border-surface-200 dark:border-surface-700 pt-4">
                  <div>
                    <h4 className="font-medium text-sm">In-App Notifications</h4>
                    <p className="text-xs text-surface-500 mt-1">Show toast notifications in the app</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={settings.notifications?.inApp || false} onChange={e => handleChange('notifications', 'inApp', e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-surface-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-surface-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-surface-600 peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="space-y-3 pt-4 pl-4 border-l-2 border-surface-200 dark:border-surface-700">
                  {['bugAssigned', 'bugUpdated', 'bugCommented', 'projectInvited', 'reportReady'].map(key => (
                    <label key={key} className="flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.notifications?.[key] || false} 
                        onChange={e => handleChange('notifications', key, e.target.checked)}
                        className="rounded border-surface-300 text-primary-600 focus:ring-primary-500" 
                      />
                      <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'display' && (
            <div className="space-y-6 animate-fade-in">
              <h3 className="text-lg font-semibold border-b border-surface-200 dark:border-surface-700 pb-4">Display & Appearance</h3>
              
              <div className="space-y-6 max-w-md">
                <div>
                  <label className="block text-sm font-medium mb-3">Theme</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['light', 'dark', 'system'].map(t => (
                      <button
                        key={t}
                        onClick={() => handleChange('display', 'theme', t)}
                        className={`py-2 px-4 rounded-xl border text-sm font-medium capitalize transition-all ${settings.display?.theme === t ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3">Density</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="density" checked={settings.display?.density === 'comfortable'} onChange={() => handleChange('display', 'density', 'comfortable')} className="text-primary-600 focus:ring-primary-500" />
                      <span className="text-sm">Comfortable</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="density" checked={settings.display?.density === 'compact'} onChange={() => handleChange('display', 'density', 'compact')} className="text-primary-600 focus:ring-primary-500" />
                      <span className="text-sm">Compact</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Items per page</label>
                  <select 
                    value={settings.display?.itemsPerPage || 10} 
                    onChange={e => handleChange('display', 'itemsPerPage', parseInt(e.target.value))}
                    className="input-base"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
