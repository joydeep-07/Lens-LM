import SegmentedControl from "../components/SegmentedControl";
import ToggleSwitch from "../components/ToggleSwitch";
import useUserSettings from "../hooks/useUserSettings";
import {
  SettingsGroup,
  SettingsRow,
  SettingsSectionLayout,
} from "./components/SettingsPrimitives";

const VIEW_MAP = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
];

const PANEL_MAP = [
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];

const DocumentSettings = () => {
  const { settings, saving, updateSetting, resetSection } = useUserSettings();
  const docs = settings.documents;

  return (
    <SettingsSectionLayout
      title="Documents"
      description="Control document viewing, background indexing, citations, and the Source Panel."
      saving={saving}
      onReset={() => resetSection("documents")}
    >
      <SettingsGroup title="Library & Indexing">
        <SettingsRow
          title="Default document view"
          description="Preferred layout when opening the Documents library."
          stackOnMobile
          control={
            <SegmentedControl
              options={VIEW_MAP.map((o) => o.label)}
              value={
                VIEW_MAP.find((o) => o.value === docs.defaultDocumentView)
                  ?.label || "List"
              }
              onChange={(label) => {
                const found = VIEW_MAP.find((o) => o.label === label);
                if (found) {
                  updateSetting("documents", "defaultDocumentView", found.value);
                }
              }}
            />
          }
        />

        <SettingsRow
          title="Auto-index documents"
          description="Automatically extract text and generate embeddings when files are uploaded. When off, you can trigger indexing manually from the Source Panel."
          control={
            <ToggleSwitch
              checked={docs.autoIndexDocuments !== false}
              onChange={(val) =>
                updateSetting("documents", "autoIndexDocuments", val)
              }
            />
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Citations & Source Panel">
        <SettingsRow
          title="Citation display"
          description="Show referenced document chips below AI responses answered using your sources."
          control={
            <ToggleSwitch
              checked={docs.citationDisplay !== false}
              onChange={(val) =>
                updateSetting("documents", "citationDisplay", val)
              }
            />
          }
        />

        <SettingsRow
          title="Source preview"
          description="Allow previewing matched text snippets when clicking a citation or inspecting a source."
          control={
            <ToggleSwitch
              checked={docs.sourcePreview !== false}
              onChange={(val) =>
                updateSetting("documents", "sourcePreview", val)
              }
            />
          }
        />

        <SettingsRow
          title="Default source panel"
          description="Choose whether the desktop Sources panel starts open or collapsed when opening conversations."
          stackOnMobile
          control={
            <SegmentedControl
              options={PANEL_MAP.map((o) => o.label)}
              value={
                PANEL_MAP.find((o) => o.value === docs.defaultSourcePanel)
                  ?.label || "Open"
              }
              onChange={(label) => {
                const found = PANEL_MAP.find((o) => o.label === label);
                if (found) {
                  updateSetting("documents", "defaultSourcePanel", found.value);
                }
              }}
            />
          }
        />
      </SettingsGroup>
    </SettingsSectionLayout>
  );
};

export default DocumentSettings;
