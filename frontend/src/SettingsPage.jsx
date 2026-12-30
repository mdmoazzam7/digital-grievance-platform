import { useState } from "react";
import {
  Settings,
  Bell,
  Mail,
  MessageSquare,
  Globe,
  CalendarDays,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";

const DEFAULT_SETTINGS = {
  emailNotifications: true,
  statusNotifications: true,
  feedbackNotifications: false,
  language: "English",
  dateFormat: "DD MMM YYYY",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("civicflow_settings");
      return saved
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
        : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [saved, setSaved] = useState(false);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  };

  const saveSettings = () => {
    localStorage.setItem(
      "civicflow_settings",
      JSON.stringify(settings)
    );
    setSaved(true);
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(
      "civicflow_settings",
      JSON.stringify(DEFAULT_SETTINGS)
    );
    setSaved(true);
  };

  const Toggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-[#2B405E] last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#F4F7FC]">
          {label}
        </p>
        <p className="text-xs text-[#91A3BC] mt-1">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition ${
          checked ? "bg-[#568BFF]" : "bg-[#40516B]"
        }`}
      >
        <span
          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
            checked ? "left-7" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const selectStyle =
    "w-full mt-2 rounded-xl border border-[#2B405E] bg-[#111F34] text-[#F4F7FC] px-4 py-3 outline-none focus:border-[#568BFF]";

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#1C3150]">
            <Settings size={24} className="text-[#568BFF]" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#F4F7FC]">
              Settings
            </h1>
            <p className="text-sm text-[#91A3BC] mt-1">
              Manage your portal preferences and notifications.
            </p>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <section className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6">
        <div className="flex items-center gap-3 mb-2">
          <Bell className="text-[#568BFF]" size={21} />
          <h2 className="text-lg font-semibold text-[#F4F7FC]">
            Notification Preferences
          </h2>
        </div>

        <p className="text-xs text-[#91A3BC] mb-3">
          Choose which updates you would like to receive.
        </p>

        <Toggle
          label="Email Notifications"
          description="Receive important portal updates through email."
          checked={settings.emailNotifications}
          onChange={(value) =>
            updateSetting("emailNotifications", value)
          }
        />

        <Toggle
          label="Complaint Status Updates"
          description="Stay informed when your grievance status changes."
          checked={settings.statusNotifications}
          onChange={(value) =>
            updateSetting("statusNotifications", value)
          }
        />

        <Toggle
          label="Feedback Notifications"
          description="Receive updates related to submitted feedback."
          checked={settings.feedbackNotifications}
          onChange={(value) =>
            updateSetting("feedbackNotifications", value)
          }
        />
      </section>

      {/* Regional Preferences */}
      <section className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6">
        <div className="flex items-center gap-3 mb-5">
          <Globe className="text-[#568BFF]" size={21} />
          <h2 className="text-lg font-semibold text-[#F4F7FC]">
            Regional Preferences
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="text-sm font-medium text-[#F4F7FC]">
              Language
            </label>

            <select
              className={selectStyle}
              value={settings.language}
              onChange={(e) =>
                updateSetting("language", e.target.value)
              }
            >
              <option value="English">English</option>
              <option value="Tamil">Tamil</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-[#F4F7FC]">
              Date Format
            </label>

            <select
              className={selectStyle}
              value={settings.dateFormat}
              onChange={(e) =>
                updateSetting("dateFormat", e.target.value)
              }
            >
              <option value="DD MMM YYYY">DD MMM YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            </select>
          </div>

        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-[#2B405E] bg-[#162740] p-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-[#568BFF]" size={21} />

          <div>
            <h2 className="text-lg font-semibold text-[#F4F7FC]">
              Appearance
            </h2>
            <p className="text-sm text-[#91A3BC] mt-1">
              Current interface theme: Dark Blue
            </p>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">

        <button
          onClick={saveSettings}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#568BFF] hover:bg-[#4177EB] text-white font-semibold transition"
        >
          <Save size={17} />
          Save Settings
        </button>

        <button
          onClick={resetSettings}
          className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[#2B405E] bg-[#162740] hover:bg-[#1C3150] text-[#F4F7FC] font-semibold transition"
        >
          <RotateCcw size={17} />
          Reset Settings
        </button>

        {saved && (
          <span className="flex items-center gap-2 text-sm text-[#43C6DB]">
            <CheckCircle2 size={17} />
            Settings saved successfully!
          </span>
        )}

      </div>

      <p className="text-xs text-[#91A3BC]">
        Preferences are currently stored in this browser. Actual email
        and notification delivery requires backend integration.
      </p>

    </div>
  );
}