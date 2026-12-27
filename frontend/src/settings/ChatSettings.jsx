import SegmentedControl from "../components/SegmentedControl";
import ToggleSwitch from "../components/ToggleSwitch";
import useUserSettings from "../hooks/useUserSettings";
import {
  SettingsGroup,
  SettingsRow,
  SettingsSectionLayout,
} from "./components/SettingsPrimitives";

const LENGTH_MAP = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

const STYLE_MAP = [
  { value: "concise", label: "Concise" },
  { value: "balanced", label: "Balanced" },
  { value: "detailed", label: "Detailed" },
];

const ChatSettings = () => {
  const { settings, saving, updateSetting, resetSection } = useUserSettings();
  const chat = settings.chat;

  return (
    <SettingsSectionLayout
      title="Chat"
      description="Control how messages are submitted, displayed, and formatted in conversations."
      saving={saving}
      onReset={() => resetSection("chat")}
    >
      <SettingsGroup title="Input & Scrolling">
        <SettingsRow
          title="Enter to send"
          description="Press Enter to send messages (use Shift + Enter for a new line). When off, use the send button or Ctrl/Cmd + Enter."
          control={
            <ToggleSwitch
              checked={chat.enterToSend !== false}
              onChange={(val) => updateSetting("chat", "enterToSend", val)}
            />
          }
        />

        <SettingsRow
          title="Auto-scroll"
          description="Automatically follow new messages and responses as they appear."
          control={
            <ToggleSwitch
              checked={chat.autoScroll !== false}
              onChange={(val) => updateSetting("chat", "autoScroll", val)}
            />
          }
        />

        <SettingsRow
          title="Show timestamps"
          description="Display message time beneath each message in the conversation."
          control={
            <ToggleSwitch
              checked={Boolean(chat.showTimestamps)}
              onChange={(val) => updateSetting("chat", "showTimestamps", val)}
            />
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Message Rendering">
        <SettingsRow
          title="Markdown rendering"
          description="Format headings, lists, links, tables, and emphasis in AI replies."
          control={
            <ToggleSwitch
              checked={chat.markdownRendering !== false}
              onChange={(val) =>
                updateSetting("chat", "markdownRendering", val)
              }
            />
          }
        />

        <SettingsRow
          title="Code syntax highlighting"
          description="Apply lightweight syntax coloring inside fenced code blocks."
          control={
            <ToggleSwitch
              checked={chat.codeSyntaxHighlighting !== false}
              onChange={(val) =>
                updateSetting("chat", "codeSyntaxHighlighting", val)
              }
            />
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Default Responses">
        <SettingsRow
          title="Default response length"
          description="Guides the length of subsequent AI replies."
          stackOnMobile
          control={
            <SegmentedControl
              options={LENGTH_MAP.map((o) => o.label)}
              value={
                LENGTH_MAP.find((o) => o.value === chat.defaultResponseLength)
                  ?.label || "Medium"
              }
              onChange={(label) => {
                const found = LENGTH_MAP.find((o) => o.label === label);
                if (found) {
                  updateSetting("chat", "defaultResponseLength", found.value);
                }
              }}
            />
          }
        />

        <SettingsRow
          title="Default response style"
          description="Sets the tone and level of detail for subsequent AI replies."
          stackOnMobile
          control={
            <SegmentedControl
              options={STYLE_MAP.map((o) => o.label)}
              value={
                STYLE_MAP.find((o) => o.value === chat.defaultResponseStyle)
                  ?.label || "Balanced"
              }
              onChange={(label) => {
                const found = STYLE_MAP.find((o) => o.label === label);
                if (found) {
                  updateSetting("chat", "defaultResponseStyle", found.value);
                }
              }}
            />
          }
        />
      </SettingsGroup>
    </SettingsSectionLayout>
  );
};

export default ChatSettings;
