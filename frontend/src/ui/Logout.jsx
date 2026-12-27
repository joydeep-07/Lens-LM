import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import { logoutSuccess } from "../redux/authSlice";
import api from "../api/axios";
import endpoints from "../api/endpoints";

const Logout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;

    setLoading(true);

    try {
      await api.post(endpoints.logout);
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      dispatch(logoutSuccess());
      setLoading(false);
      navigate("/", { replace: true });
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="
        group inline-flex w-full cursor-pointer items-center justify-center gap-2
        rounded-full
        bg-[var(--google-red)] px-4 py-2.5
        text-xs font-medium text-white shadow-sm
        transition-all duration-200
        hover:opacity-90
        active:scale-[0.98]
        disabled:cursor-not-allowed disabled:opacity-60
      "
    >
      {loading ? (
        <LoaderCircle size={15} className="animate-spin" />
      ) : (
        <LogOut
          size={15}
          className="transition-transform duration-200 group-hover:-translate-x-0.5"
        />
      )}

      <span>{loading ? "Logging out..." : "Logout"}</span>
    </button>
  );
};

export default Logout;
