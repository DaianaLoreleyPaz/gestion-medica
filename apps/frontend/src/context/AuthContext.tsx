import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import api from "../lib/axios";

interface Usuario {
  id: number;
  usuario: string;
  nombre: string | null;
  apellido: string | null;
  rol: string;
  institucion_id: number;
  institucion?: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  login: (usuario: string, password: string, institucion_id: number) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUsuario = localStorage.getItem("usuario");
    if (savedToken && savedUsuario) {
      setToken(savedToken);
      setUsuario(JSON.parse(savedUsuario));
    }
    setLoading(false);
  }, []);

  const login = async (usuario: string, password: string, institucion_id: number) => {
    const res = await api.post("/auth/login", { usuario, password, institucion_id });
    const { token, usuario: userData } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(userData));
    setToken(token);
    setUsuario(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setToken(null);
    setUsuario(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/me");
      const userData = res.data.data;
      localStorage.setItem("usuario", JSON.stringify(userData));
      setUsuario(userData);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ usuario, token, login, logout, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
