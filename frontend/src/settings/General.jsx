import { Check } from "lucide-react";
import SegmentedControl from "../components/SegmentedControl";
import ToggleSwitch from "../components/ToggleSwitch";
import useUserSettings from "../hooks/useUserSettings";
import {
  SettingsGroup,
  SettingsRow,
  SettingsSectionLayout,
  SettingsSelect,
} from "./components/SettingsPrimitives";

const APPEARANCE_OPTIONS = [
  {
    value: "light",
    label: "Light",
    description: "Clean bright surface for daytime use",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-glare dark theme (default)",
  },
  {
    value: "system",
    label: "System Default",
    description: "Follow your operating system setting",
  },
];

const FONT_SIZE_OPTIONS = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

const ACCENT_OPTIONS = [
  { id: "default", label: "Default", swatch: "#b2d959" },
  { id: "blue", label: "Blue", swatch: "#60a5fa" },
  { id: "emerald", label: "Emerald", swatch: "#34d399" },
  { id: "violet", label: "Violet", swatch: "#a78bfa" },
  { id: "amber", label: "Amber", swatch: "#fbbf24" },
];

const General = () => {
  const { settings, saving, updateSetting, resetSection } = useUserSettings();
  const general = settings.general;

  return (
    <SettingsSectionLayout
      title="General"
      description="Customize how Lens LM looks, feels, and animates across your devices."
      saving={saving}
      onReset={() => resetSection("general")}
    >
      <SettingsGroup title="Appearance">
        <SettingsRow
          title="Theme"
          description="Choose light, dark, or match your operating system automatically."
          stackOnMobile
          control={
            <SettingsSelect
              value={general.appearance}
              label="Appearance"
              ariaLabel="Appearance theme"
              options={APPEARANCE_OPTIONS}
              onChange={(val) => updateSetting("general", "appearance", val)}
            />
          }
        />

        <SettingsRow
          title="Accent color"
          description="Updates highlight accents, active states, and focus rings."
          stackOnMobile
          control={
            <div
              role="radiogroup"
              aria-label="Accent color"
              className="flex flex-wrap items-center gap-2"
            >
              {ACCENT_OPTIONS.map((option) => {
                const isSelected = general.accentColor === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    title={option.label}
                    onClick={() =>
                      updateSetting("general", "accentColor", option.id)
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? "border-[var(--border-strong)] bg-[var(--chat-accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    <span
                      className="flex h-3.5 w-3.5 items-center justify-center rounded-full"
                      style={{ backgroundColor: option.swatch }}
                    >
                      {isSelected && (
                        <Check size={9} strokeWidth={3} className="text-black" />
                      )}
                    </span>
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Display & Accessibility">
        <SettingsRow
          title="Language"
          description="Interface language for Lens LM. Additional languages are not yet available."
          stackOnMobile
          control={
            <SettingsSelect
              value={general.language}
              label="Language"
              ariaLabel="Interface language"
              options={[
                {
                  value: "en",
                  label: "English (Default)",
                  description: "Standard interface language",
                },
              ]}
              onChange={(val) => updateSetting("general", "language", val)}
            />
          }
        />

        <SettingsRow
          title="Font size"
          description="Adjust interface and conversation text scaling immediately."
          stackOnMobile
          control={
            <div className="overflow-x-auto pb-0.5">
              <SegmentedControl
                options={FONT_SIZE_OPTIONS.map((o) => o.label)}
                value={
                  FONT_SIZE_OPTIONS.find((o) => o.value === general.fontSize)
                    ?.label || "Medium"
                }
                onChange={(label) => {
                  const found = FONT_SIZE_OPTIONS.find(
                    (o) => o.label === label,
                  );
                  if (found) {
                    updateSetting("general", "fontSize", found.value);
                  }
                }}
              />
            </div>
          }
        />

        <SettingsRow
          title="Animations"
          description="Enable smooth transitions, spring pills, and typing animations."
          control={
            <ToggleSwitch
              checked={general.animations !== false}
              onChange={(val) => updateSetting("general", "animations", val)}
            />
          }
        />
      </SettingsGroup>
    </SettingsSectionLayout>
  );
};

export default General;
