import ChatDashboard from "../features/chat/ChatDashboard.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="h-screen w-screen">
      {/* Top Right User Badge */}
      <div className="absolute top-4 right-4 z-50">
        <div className="flex items-center gap-3 rounded-xl bg-white shadow px-3 py-2">
          <span className="text-sm text-gray-700">
            {user?.email}
          </span>
          <button
            onClick={logout}
            className="text-sm font-semibold text-red-600"
          >
            Logout
          </button>
        </div>
      </div>

      {/* CHAT DASHBOARD */}
      <ChatDashboard />
    </div>
  );
}
