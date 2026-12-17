import { createContext, useContext, useState, useCallback } from "react";
import { ToastStack } from "../components/common/Toast";
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export function AppProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((m) => {
    const id = Math.random();
    setToasts((t) => [...t, { id, m }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);
  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <ToastStack toasts={toasts} />
    </Ctx.Provider>
  );
}
