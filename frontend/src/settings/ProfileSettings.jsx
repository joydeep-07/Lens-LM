import { useEffect, useState, useRef } from "react";
import {
  User,
  Camera,
  BadgeCheck,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

import Logout from "../ui/Logout";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { updateUser } from "../redux/authSlice";
import Skeleton from "../components/Skeleton";
import {
  SettingsGroup,
  SettingsNote,
  SettingsSectionLayout,
} from "./components/SettingsPrimitives";

const getDefaultProfile = (email) => {
  const emailPrefix = email?.split("@")[0]?.trim() || "";
  return {
    name: emailPrefix,
    username: emailPrefix,
  };
};

const ProfileSettings = () => {
  const dispatch = useDispatch();
  const storedUser = useSelector((state) => state.auth.user);

  const fileInputRef = useRef(null);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [initialValues, setInitialValues] = useState({
    fullName: "",
    username: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const hasChanges =
    !loading &&
    (fullName !== initialValues.fullName ||
      username !== initialValues.username);

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(endpoints.getMe);
        const user = response.data?.user ?? response.data;

        if (!user || !user.email) {
          throw new Error(
            "The server did not return the authenticated user's email.",
          );
        }

        if (cancelled) return;

        const normalizedEmail = user.email.trim().toLowerCase();
        const defaults = getDefaultProfile(normalizedEmail);
        const loadedName = user.name || user.fullName || defaults.name;
        const loadedUsername = user.username || defaults.username;

        setEmail(normalizedEmail);
        setFullName(loadedName);
        setUsername(loadedUsername);
        setAvatarUrl(user.avatar || "");

        setInitialValues({
          fullName: loadedName,
          username: loadedUsername,
        });

        dispatch(
          updateUser({
            ...user,
            email: normalizedEmail,
            name: loadedName,
            username: loadedUsername,
            avatar: user.avatar || "",
          }),
        );
      } catch (err) {
        if (cancelled) return;

        if (storedUser?.email) {
          const normalizedEmail = storedUser.email.trim().toLowerCase();
          const defaults = getDefaultProfile(normalizedEmail);
          const loadedName =
            storedUser.name || storedUser.fullName || defaults.name;
          const loadedUsername = storedUser.username || defaults.username;

          setEmail(normalizedEmail);
          setFullName(loadedName);
          setUsername(loadedUsername);
          setAvatarUrl(storedUser.avatar || "");

          setInitialValues({
            fullName: loadedName,
            username: loadedUsername,
          });

          setError(
            "Unable to refresh your profile. Showing your saved information.",
          );
        } else {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load your profile.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = fullName.trim();
    const trimmedUsername = username.trim();

    if (!trimmedName) {
      setError("Please enter your display name.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Display name must be 100 characters or fewer.");
      return;
    }

    if (!trimmedUsername) {
      setError("Please enter a username.");
      return;
    }

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(trimmedUsername)) {
      setError(
        "Username must be 3–30 characters using letters, numbers, underscores, dashes, or dots.",
      );
      return;
    }

    setSaving(true);

    try {
      const response = await api.patch(endpoints.updateProfile, {
        name: trimmedName,
        username: trimmedUsername,
      });

      const updatedUser =
        response.data?.user ?? response.data?.profile ?? response.data;

      const savedName = updatedUser.name || trimmedName;
      const savedUsername = updatedUser.username || trimmedUsername;

      dispatch(
        updateUser({
          ...updatedUser,
          name: savedName,
          username: savedUsername,
          email: updatedUser.email || email,
          avatar: updatedUser.avatar ?? avatarUrl,
        }),
      );

      setFullName(savedName);
      setUsername(savedUsername);

      setInitialValues({
        fullName: savedName,
        username: savedUsername,
      });

      setSuccess("Your profile has been updated.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Profile picture must be 2 MB or smaller.");
      return;
    }

    setAvatarBusy(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await api.post(endpoints.uploadAvatar, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const updatedUser = response.data?.user;
      if (updatedUser) {
        setAvatarUrl(updatedUser.avatar || "");
        dispatch(updateUser(updatedUser));
      }
      toast.success("Profile picture updated.");
    } catch (err) {
      toast.error(err.message || "Unable to upload profile picture.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!avatarUrl || avatarBusy) return;
    setAvatarBusy(true);
    try {
      const response = await api.delete(endpoints.deleteAvatar);
      const updatedUser = response.data?.user;
      setAvatarUrl("");
      if (updatedUser) dispatch(updateUser(updatedUser));
      else dispatch(updateUser({ avatar: "" }));
      toast.success("Profile picture removed.");
    } catch (err) {
      toast.error(err.message || "Unable to remove profile picture.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      setPasswordError("New password must be between 8 and 128 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordSaving(true);
    try {
      const response = await api.post(endpoints.changePassword, {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(
        response.data?.message || "Password updated successfully.",
      );
    } catch (err) {
      setPasswordError(err.message || "Unable to update your password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <SettingsSectionLayout
      title="Account"
      description="Manage your Lens LM profile picture, display name, password, and session."
    >
      {loading ? (
        <Skeleton variant="profileSettings" />
      ) : (
        <>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            {/* Avatar & Header Row */}
            <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)]/55 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="relative shrink-0">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)]">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={fullName || "Profile picture"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User size={26} />
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarSelected}
                  />

                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload profile picture"
                    aria-label="Upload profile picture"
                    className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] shadow-sm transition-transform hover:scale-105 disabled:opacity-50"
                  >
                    {avatarBusy ? (
                      <LoaderCircle size={12} className="animate-spin" />
                    ) : (
                      <Camera size={12} />
                    )}
                  </button>
                </div>

                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    <span className="truncate">{fullName || "Your name"}</span>
                    <BadgeCheck
                      size={14}
                      className="shrink-0 text-[var(--google-blue)]"
                    />
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                    {email || "Loading email..."}
                  </p>
                  {avatarUrl && (
                    <button
                      type="button"
                      disabled={avatarBusy}
                      onClick={handleRemoveAvatar}
                      className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[11px] text-[var(--google-red)] hover:underline disabled:opacity-50"
                    >
                      <Trash2 size={11} />
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              {hasChanges && (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--main)] shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                >
                  {saving ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--google-red)]/25 bg-[var(--google-red)]/10 p-3 text-xs text-[var(--google-red)]">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--google-green)]/25 bg-[var(--google-green)]/10 p-3 text-xs text-[var(--google-green)]">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <SettingsGroup title="Basic Information">
              <div className="flex flex-col gap-1.5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="sm:w-1/3">
                  <div className="font-medium text-[var(--text-primary)]">
                    Email address
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    Your registered account email.
                  </div>
                </div>
                <input
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-muted)] opacity-75 outline-none sm:w-2/3"
                />
              </div>

              <div className="flex flex-col gap-1.5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="sm:w-1/3">
                  <div className="font-medium text-[var(--text-primary)]">
                    Display name
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    Shown across your profile and account menus.
                  </div>
                </div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setSuccess("");
                  }}
                  maxLength={100}
                  placeholder="Enter your name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] sm:w-2/3"
                />
              </div>

              <div className="flex flex-col gap-1.5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="sm:w-1/3">
                  <div className="font-medium text-[var(--text-primary)]">
                    Username
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    3–30 letters, numbers, _, -, or .
                  </div>
                </div>
                <div className="flex w-full items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 transition-colors focus-within:border-[var(--border-strong)] sm:w-2/3">
                  <span className="text-xs text-[var(--text-muted)]">@</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(
                        e.target.value
                          .replace(/[^a-zA-Z0-9_.-]/g, "")
                          .slice(0, 30),
                      );
                      setSuccess("");
                    }}
                    minLength={3}
                    maxLength={30}
                    autoComplete="username"
                    placeholder="your_username"
                    className="min-w-0 flex-1 bg-transparent px-1.5 py-2 text-xs text-[var(--text-primary)] outline-none"
                  />
                </div>
              </div>
            </SettingsGroup>
          </form>

          {/* Change Password */}
          <form onSubmit={handleChangePassword}>
            <SettingsGroup
              title="Security"
              description="Update your account password (minimum 8 characters)."
            >
              <div className="space-y-3 py-3 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="relative">
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => {
                        setCurrentPassword(e.target.value);
                        setPasswordSuccess("");
                      }}
                      placeholder="Current password"
                      autoComplete="current-password"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] py-2 pl-3 pr-8 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setPasswordSuccess("");
                    }}
                    placeholder="New password"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                  />
                  <div className="relative">
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPasswordSuccess("");
                      }}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] py-2 pl-3 pr-8 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => !prev)}
                      aria-label={
                        showPasswords ? "Hide passwords" : "Show passwords"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--icon-muted)] hover:text-[var(--text-primary)]"
                    >
                      {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <p className="flex items-center gap-1.5 text-[11px] text-[var(--google-red)]">
                    <AlertCircle size={13} />
                    {passwordError}
                  </p>
                )}

                {passwordSuccess && (
                  <p className="flex items-center gap-1.5 text-[11px] text-[var(--google-green)]">
                    <CheckCircle2 size={13} />
                    {passwordSuccess}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50"
                  >
                    {passwordSaving ? (
                      <LoaderCircle size={13} className="animate-spin" />
                    ) : (
                      <Lock size={13} />
                    )}
                    {passwordSaving ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>
            </SettingsGroup>
          </form>

          <SettingsNote>
            Google sign-in is not currently configured in this Lens LM backend;
            accounts authenticate with email and password.
          </SettingsNote>

          {/* Session / Sign Out */}
          <SettingsGroup title="Session">
            <div className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Sign out
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Sign out of Lens LM on this device. Your saved settings will
                  sync back when you sign in again.
                </p>
              </div>
              <div className="w-full shrink-0 sm:w-40">
                <Logout />
              </div>
            </div>
          </SettingsGroup>
        </>
      )}
    </SettingsSectionLayout>
  );
};

export default ProfileSettings;
