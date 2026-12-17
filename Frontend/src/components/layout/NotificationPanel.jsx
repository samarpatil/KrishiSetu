import { useState } from "react";
import { Bell } from "lucide-react";
import { request, getNotifications } from "../../services";
import { useAsync } from "../../hooks/useAsync";
import { useApp } from "../../context/AppContext";
export default function NotificationPanel() {
  const [open, set] = useState(false),
    { data = [], error, reload } = useAsync(getNotifications, [open]),
    { toast } = useApp();
  async function read() {
    try {
      await request("/notifications/read-all", { method: "PATCH" });
      reload();
    } catch (e) {
      toast(e.message);
    }
  }
  return (
    <div className="relative">
      <button
        aria-label="Notifications"
        aria-expanded={open}
        className="btn-o !p-2"
        onClick={() => set(!open)}
      >
        <Bell size={18} />
        {data?.some((n) => !n.read) && (
          <span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-amber-500" />
        )}
      </button>
      {open && (
        <aside className="fixed right-2 top-16 w-72 max-h-96 overflow-auto rounded-xl border bg-white p-4 shadow-xl sm:absolute sm:right-0 sm:top-12">
          <b>Notifications</b>
          <button className="ml-2 text-sm underline" onClick={read}>
            Mark all read
          </button>
          {error || (!data?.length && <p>No notifications yet.</p>)}
          {data?.map((n) => (
            <p
              key={n._id}
              className={
                "border-t py-2 text-sm " +
                (n.read ? "text-gray-500" : "font-medium")
              }
            >
              {n.message}
            </p>
          ))}
        </aside>
      )}
    </div>
  );
}
