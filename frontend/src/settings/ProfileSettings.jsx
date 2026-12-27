import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  User,
  Shield,
  CreditCard,
  Key,
  Camera,
  Mail,
  Bell,
  Globe,
  X,
  BadgeCheck,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import Logout from "../ui/Logout";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { updateUser } from "../redux/authSlice";
import SegmentedControl from "../components/SegmentedControl";
import ToggleSwitch from "../components/ToggleSwitch";
import Skeleton from "../components/Skeleton";

// Generate a default name and username from the email address.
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

  const [activeTab, setActiveTab] = useState("public-profile");

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");

  const [visibility, setVisibility] = useState("Public");
  const [activityStatus, setActivityStatus] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  // Keep track of original values to detect changes
  const initialValuesRef = useRef({
    fullName: "",
    username: "",
    visibility: "Public",
    activityStatus: true,
    emailAlerts: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check if current form values differ from initial values
  const hasChanges =
    !loading &&
    (fullName !== initialValuesRef.current.fullName ||
      username !== initialValuesRef.current.username ||
      visibility !== initialValuesRef.current.visibility ||
      activityStatus !== initialValuesRef.current.activityStatus ||
      emailAlerts !== initialValuesRef.current.emailAlerts);

  // Fetch the authenticated user's profile.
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

        initialValuesRef.current = {
          fullName: loadedName,
          username: loadedUsername,
          visibility: "Public",
          activityStatus: true,
          emailAlerts: true,
        };

        dispatch(
          updateUser({
            ...user,
            email: normalizedEmail,
            name: loadedName,
            username: loadedUsername,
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

          initialValuesRef.current = {
            fullName: loadedName,
            username: loadedUsername,
            visibility: "Public",
            activityStatus: true,
            emailAlerts: true,
          };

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
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Save profile changes to the backend.
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = fullName.trim();
    const trimmedUsername = username.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    if (!trimmedUsername) {
      setError("Please enter a username.");
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(trimmedUsername)) {
      setError(
        "Username must be 3–30 characters and contain only letters, numbers, and underscores.",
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

      dispatch(
        updateUser({
          ...updatedUser,
          name: updatedUser.name || trimmedName,
          username: updatedUser.username || trimmedUsername,
          email: updatedUser.email || email,
        }),
      );

      const savedName = updatedUser.name || trimmedName;
      const savedUsername = updatedUser.username || trimmedUsername;

      setFullName(savedName);
      setUsername(savedUsername);

      initialValuesRef.current = {
        fullName: savedName,
        username: savedUsername,
        visibility,
        activityStatus,
        emailAlerts,
      };

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to update your profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const navigationGroups = [
    {
      items: [
        { id: "public-profile", label: "Profile", icon: User },
        {
          id: "account-security",
          label: "Account & Security",
          icon: Shield,
        },
        {
          id: "billing-subscriptions",
          label: "Billing & Plans",
          icon: CreditCard,
        },
        { id: "api-credentials", label: "Developer Keys", icon: Key },
      ],
    },
    {
      heading: "Preferences",
      items: [
        { id: "notifications", label: "Notification feeds", icon: Bell },
        { id: "connected-apps", label: "Connected services", icon: Globe },
      ],
    },
  ];

  return (
    <div className="flex h-full w-full overflow-hidden text-[var(--text-main)]">
      {/* Main Content */}
      <main className="relative flex h-full min-w-0 flex-1 flex-col overflow-y-auto">
        {activeTab === "public-profile" ? (
          <form onSubmit={handleSaveProfile} className="space-y-5 p-4 sm:p-7">
            {/* Header with Conditional Save Button at the top */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
              <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                <div className="group relative shrink-0">
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 border-[var(--border-light)]/40 text-[var(--text-main)]/50 shadow-inner">
                    <User size={24} className="sm:hidden" />
                    <User size={26} className="hidden sm:block" />
                  </div>

                  <button
                    type="button"
                    title="Profile photo upload is not configured"
                    className="absolute bottom-0 right-0 rounded-full border border-[var(--border-light)]/30 bg-[var(--bg-main)] p-1.5 text-[var(--text-main)]/50 shadow-md transition-transform hover:scale-105"
                  >
                    <Camera size={12} />
                  </button>
                </div>

                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-sm sm:text-base font-bold">
                    <span className="truncate">{fullName || "Your name"}</span>
                    <BadgeCheck
                      size={14}
                      className="shrink-0 text-[var(--google-blue)]"
                    />
                  </h2>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <span className="truncate">
                      {email || "Loading email..."}
                    </span>
                  </p>
                </div>
              </div>

              {/* Top Save Button (Only displays when changes are made) */}
              {hasChanges && (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--main)] shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {saving ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  {saving ? "Saving changes..." : "Save changes"}
                </button>
              )}
            </div>

            <hr className="border-[var(--border-light)]/20" />

            {/* Feedback */}
            {error && (
              <div className="flex items-start gap-2 rounded-xs border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-xs border border-green-500/20 bg-green-500/5 p-3 text-xs text-green-500">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {loading ? (
              <Skeleton variant="profileSettings" />
            ) : (
              <>
                {/* Basic Information */}
                <section className="space-y-4 sm:space-y-5">
                  <h3 className="text-sm font-bold tracking-wide">
                    Basic Information
                  </h3>

                  {/* Email */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-4 text-xs">
                    <div className="w-full sm:w-1/3 shrink-0">
                      <div className="font-medium">Email address</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        Your registered email address.
                      </div>
                    </div>

                    <input
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      className="w-full cursor-not-allowed rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs text-[var(--text-muted)] opacity-75 outline-none sm:w-2/3"
                    />
                  </div>

                  {/* Display Name */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-4 text-xs">
                    <div className="w-full sm:w-1/3 shrink-0">
                      <div className="font-medium">Name</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        The name displayed on your profile.
                      </div>
                    </div>

                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setSuccess("");
                      }}
                      maxLength={80}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--border-strong)] sm:w-2/3"
                    />
                  </div>

                  {/* Username */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-4 text-xs">
                    <div className="w-full sm:w-1/3 shrink-0">
                      <div className="font-medium">Username</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        3–30 letters, numbers, or underscores.
                      </div>
                    </div>

                    <div className="w-full sm:w-2/3">
                      <div className="flex items-center rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3.5 transition-colors focus-within:border-[var(--border-strong)]">
                        <span className="text-sm text-[var(--text-main)]/70">
                          @
                        </span>

                        <input
                          type="text"
                          value={username}
                          onChange={(e) => {
                            setUsername(
                              e.target.value
                                .replace(/[^a-zA-Z0-9_]/g, "")
                                .slice(0, 30),
                            );
                            setSuccess("");
                          }}
                          minLength={3}
                          maxLength={30}
                          autoComplete="username"
                          placeholder="your_username"
                          className="min-w-0 flex-1 bg-transparent px-1.5 py-2.5 text-xs outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </section>

                <hr className="border-[var(--border-light)]/20" />

                {/* Privacy & Visibility */}
                <section className="space-y-4 sm:space-y-5">
                  <h3 className="text-sm font-bold tracking-wide">
                    Privacy & Visibility
                  </h3>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 text-xs">
                    <div>
                      <div className="font-medium">Profile visibility</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        Control who can view your activity and shared artifacts.
                      </div>
                    </div>

                    <div className="w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                      <SegmentedControl
                        options={["Public", "Team", "Private"]}
                        value={visibility}
                        onChange={(val) => {
                          setVisibility(val);
                          setSuccess("");
                        }}
                        layoutId="profileVisibilityPill"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 text-xs">
                    <div>
                      <div className="font-medium">Display online status</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        Allow team members to see when you are active.
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={activityStatus}
                      onChange={(val) => {
                        setActivityStatus(val);
                        setSuccess("");
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-6 text-xs">
                    <div>
                      <div className="font-medium">
                        Activity email summaries
                      </div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        Receive a weekly summary of workspace changes and
                        updates.
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={emailAlerts}
                      onChange={(val) => {
                        setEmailAlerts(val);
                        setSuccess("");
                      }}
                    />
                  </div>
                </section>
              </>
            )}
          </form>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="p-4">
              <Shield size={24} className="text-[var(--text-secondary)]" />
            </div>

            <h3 className="text-md font-semibold text-[var(--text-main)]/70">
              {navigationGroups
                .flatMap((group) => group.items)
                .find((item) => item.id === activeTab)?.label || "Settings"}
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
              These settings are not configured yet.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfileSettings;
