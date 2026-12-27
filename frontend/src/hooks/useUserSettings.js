import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  applyLocalSetting,
  resetUserSettings,
  saveSettingsPatch,
  selectSettings,
  selectSupportedModels,
} from "../redux/settingsSlice";

export const useUserSettings = () => {
  const dispatch = useDispatch();
  const settings = useSelector(selectSettings);
  const supportedModels = useSelector(selectSupportedModels);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const loading = useSelector((state) => state.settings.loading);
  const saving = useSelector((state) => state.settings.saving);
  const error = useSelector((state) => state.settings.error);
  const lastSavedAt = useSelector((state) => state.settings.lastSavedAt);

  const updateSetting = useCallback(
    async (section, key, value) => {
      if (!isAuthenticated) {
        dispatch(applyLocalSetting({ section, key, value }));
        return { ok: true };
      }

      const result = await dispatch(
        saveSettingsPatch({ [section]: { [key]: value } }),
      );

      if (saveSettingsPatch.rejected.match(result)) {
        const message = result.payload?.message || "Unable to save setting.";
        toast.error(message);
        return { ok: false, error: message };
      }

      return { ok: true };
    },
    [dispatch, isAuthenticated],
  );

  const updateSection = useCallback(
    async (section, partial) => {
      if (!isAuthenticated) {
        Object.entries(partial || {}).forEach(([key, value]) => {
          dispatch(applyLocalSetting({ section, key, value }));
        });
        return { ok: true };
      }

      const result = await dispatch(saveSettingsPatch({ [section]: partial }));
      if (saveSettingsPatch.rejected.match(result)) {
        const message = result.payload?.message || "Unable to save settings.";
        toast.error(message);
        return { ok: false, error: message };
      }
      return { ok: true };
    },
    [dispatch, isAuthenticated],
  );

  const resetSection = useCallback(
    async (section) => {
      if (!isAuthenticated) return { ok: false };
      const result = await dispatch(resetUserSettings(section));
      if (resetUserSettings.rejected.match(result)) {
        toast.error(result.payload || "Unable to reset settings.");
        return { ok: false };
      }
      toast.success(
        section
          ? "Section reset to defaults."
          : "All settings reset to defaults.",
      );
      return { ok: true };
    },
    [dispatch, isAuthenticated],
  );

  return {
    settings,
    supportedModels,
    loading,
    saving,
    error,
    lastSavedAt,
    updateSetting,
    updateSection,
    resetSection,
  };
};

export default useUserSettings;
