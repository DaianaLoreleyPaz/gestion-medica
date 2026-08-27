import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";

export default function Login() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [superMode, setSuperMode] = useState(false);
  const [institucion, setInstitucion] = useState<{ nombre: string; logo: string | null } | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/instituciones/public/1").then((r) => setInstitucion(r.data.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (superMode) {
        const res = await api.post("/auth/login", { usuario, password });
        const { token, usuario: userData } = res.data;
        localStorage.setItem("token", token);
        localStorage.setItem("usuario", JSON.stringify(userData));
        window.location.href = "/";
      } else {
        await login(usuario, password, 1);
        navigate("/");
      }
    } catch (err: unknown) {
      if (err && typeof err === "object" && "response" in err) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setError(axiosErr.response?.data?.message || "Error al iniciar sesión");
      } else {
        setError("Error al conectar con el servidor");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <img src="/login-bg.gif" alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-slate-900/40" />
      <div className="relative z-10 bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-2xl w-full max-w-md border border-white/20">
        <div className="text-center mb-8">
          {!superMode && institucion?.logo ? (
            <img src={institucion.logo} alt="Logo" className="h-16 mx-auto mb-3" />
          ) : superMode ? (
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-linear-to-br from-slate-700 to-slate-600 flex items-center justify-center shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
          ) : (
            <div className="text-5xl mb-3">🏥</div>
          )}
          <h1 className="text-2xl font-bold text-slate-800">
            {superMode ? "Panel de Administración" : (institucion?.nombre || "Gestión Médica")}
          </h1>
          <p className="text-slate-500 text-sm mt-1">Iniciar sesión</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Usuario</label>
            <input type="text" value={usuario} onChange={(e) => setUsuario(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-slate-50"
              placeholder="Ingrese su usuario" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-slate-50"
              placeholder="Ingrese su contraseña" required />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
            <input type="checkbox" checked={superMode} onChange={(e) => setSuperMode(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
            Acceso de administrador del sistema
          </label>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-linear-to-r from-blue-600 to-blue-700 text-white py-2.5 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-blue-200">
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}
