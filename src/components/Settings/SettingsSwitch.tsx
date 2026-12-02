import React from 'react';

interface SettingsSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title?: string;
  size?: 'md' | 'sm';
  activeBgClass?: string;
}

/** Reusable accessible toggle switch matching SettingsModal styling. */
export const SettingsSwitch: React.FC<SettingsSwitchProps> = ({
  checked,
  onChange,
  title,
  size = 'md',
  activeBgClass = 'peer-checked:bg-indigo-600'
}) => {
  const trackClasses =
    size === 'sm'
      ? `w-9 h-5 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all ${activeBgClass}`
      : `w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${activeBgClass}`;

  return (
    <label className="relative inline-flex items-center cursor-pointer shrink-0" title={title}>
      <input
        type="checkbox"
        className="sr-only peer"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className={trackClasses} />
    </label>
  );
};
