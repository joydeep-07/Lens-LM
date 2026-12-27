import SegmentedControl from "../components/SegmentedControl";
import ToggleSwitch from "../components/ToggleSwitch";
import useUserSettings from "../hooks/useUserSettings";
import {
  SettingsGroup,
  SettingsNote,
  SettingsRow,
  SettingsSectionLayout,
  SettingsSelect,
  SettingsSlider,
} from "./components/SettingsPrimitives";

const LENGTH_MAP = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

const getCreativityLabel = (value) => {
  if (value <= 0.3) return "Focused";
  if (value <= 0.75) return "Balanced";
  return "Creative";
};

const AiPreferences = () => {
  const { settings, supportedModels, saving, updateSetting, resetSection } =
    useUserSettings();
  const ai = settings.ai;

  const creativityValue =
    typeof ai.creativity === "number" ? ai.creativity : 0.7;

  const modelOptions = supportedModels.map((model) => ({
    value: model.id,
    label: model.label,
    description: model.description,
  }));

  const activeModelMeta = supportedModels.find((m) => m.id === ai.defaultModel);

  return (
    <SettingsSectionLayout
      title="AI Preferences"
      description="Tune how Lens LM selects models, manages context, and generates answers."
      saving={saving}
      onReset={() => resetSection("ai")}
    >
      <SettingsGroup title="Model & Generation">
        <SettingsRow
          title="Default AI model"
          description={
            activeModelMeta?.description ||
            "Select the default model used for new conversations."
          }
          stackOnMobile
          control={
            <SettingsSelect
              value={ai.defaultModel}
              label="Model"
              ariaLabel="Default AI model"
              options={modelOptions}
              onChange={(val) => updateSetting("ai", "defaultModel", val)}
            />
          }
        />

        <SettingsRow
          title="Response creativity"
          description={`Adjusts model temperature (${getCreativityLabel(creativityValue)}). Lower values are more deterministic; higher values are more creative.`}
          stackOnMobile
          control={
            <SettingsSlider
              min={0}
              max={1.2}
              step={0.1}
              value={creativityValue}
              ariaLabel="Response creativity temperature"
              formatValue={(v) => v.toFixed(1)}
              onChange={(val) => updateSetting("ai", "creativity", val)}
            />
          }
        />

        <SettingsRow
          title="Response length"
          description="Overrides the default target length and token budget for AI replies."
          stackOnMobile
          control={
            <SegmentedControl
              options={LENGTH_MAP.map((o) => o.label)}
              value={
                LENGTH_MAP.find((o) => o.value === ai.responseLength)?.label ||
                "Medium"
              }
              onChange={(label) => {
                const found = LENGTH_MAP.find((o) => o.label === label);
                if (found) {
                  updateSetting("ai", "responseLength", found.value);
                }
              }}
            />
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Context & Rules">
        <SettingsRow
          title="Context awareness"
          description="Include prior messages from the current conversation when generating answers."
          control={
            <ToggleSwitch
              checked={ai.contextAwareness !== false}
              onChange={(val) => updateSetting("ai", "contextAwareness", val)}
            />
          }
        />

        <SettingsRow
          title="Follow saved rules"
          description="Apply your custom instructions configured in Rules Settings to AI responses."
          control={
            <ToggleSwitch
              checked={ai.followSavedRules !== false}
              onChange={(val) => updateSetting("ai", "followSavedRules", val)}
            />
          }
        />
      </SettingsGroup>

      <SettingsNote>
        Lens LM uses the Groq API backend with the supported models shown above
        ({supportedModels.map((m) => `${m.label}: ${m.providerModel}`).join(", ")}
        ). Document retrieval (RAG) remains active whenever files are attached
        to a conversation.
      </SettingsNote>
    </SettingsSectionLayout>
  );
};

export default AiPreferences;
