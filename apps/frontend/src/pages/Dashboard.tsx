import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import api from "../lib/axios";

interface Turno {
  id: number; estado: string; fecha_hora: string;
  paciente: { apellido: string; nombre: string };
  especialista: { apellido: string; nombre: string };
}

export default function Dashboard() {
  const { usuario } = useAuth();

  const hoy = new Date().toISOString().split("T")[0];

  const { data: turnos } = useQuery({
    queryKey: ["turnos", "hoy"],
    queryFn: async () => {
      const r = await api.get("/turnos", { params: { desde: `${hoy}T00:00:00`, hasta: `${hoy}T23:59:59` } });
      return (r.data.data || []) as Turno[];
    },
  });

  const { data: pacientes } = useQuery({
    queryKey: ["pacientes-count"],
    queryFn: async () => { const r = await api.get("/pacientes"); return Array.isArray(r.data.data) ? r.data.data.length : 0; },
  });

  const { data: especialistas } = useQuery({
    queryKey: ["especialistas-count"],
    queryFn: async () => { const r = await api.get("/especialistas"); return Array.isArray(r.data.data) ? r.data.data.length : 0; },
  });

  const { data: ingresos } = useQuery({
    queryKey: ["mis-ingresos"],
    queryFn: async () => { const r = await api.get("/turnos/mis-ingresos"); return r.data.data; },
    enabled: usuario?.rol === "ESPECIALISTA",
  });

  const pendientes = turnos?.filter((t) => t.estado === "pendiente" || t.estado === "confirmado").length || 0;
  const atendidos = turnos?.filter((t) => t.estado === "atendido").length || 0;
  const cancelados = turnos?.filter((t) => t.estado === "cancelado").length || 0;

  if (usuario?.rol === "SUPER_ADMIN") {
    return (
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1">Dashboard</h2>
        <p className="text-sm sm:text-base text-gray-500 mb-6">Bienvenido, <strong>{usuario?.usuario}</strong></p>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-linear-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 21V6.75A2.25 2.25 0 016.75 4.5h10.5a2.25 2.25 0 012.25 2.25V21" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">Panel de Administración</h3>
          <p className="text-slate-500 text-sm mb-6">Gestioná las instituciones y sus administradores</p>
          <Link to="/admin" className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm">
            Ir al panel
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold mb-1">Dashboard</h2>
      <p className="text-sm sm:text-base text-gray-500 mb-6">Bienvenido, <strong>{usuario?.usuario}</strong> — Rol: <strong>{usuario?.rol}</strong></p>

      {usuario?.rol === "ADMIN" && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded shadow p-4 border-l-4 border-blue-500">
            <p className="text-sm text-gray-500">Turnos hoy</p>
            <p className="text-3xl font-bold">{turnos?.length || 0}</p>
          </div>
          <div className="bg-white rounded shadow p-4 border-l-4 border-yellow-500">
            <p className="text-sm text-gray-500">Pendientes</p>
            <p className="text-3xl font-bold text-yellow-600">{pendientes}</p>
          </div>
          <div className="bg-white rounded shadow p-4 border-l-4 border-green-500">
            <p className="text-sm text-gray-500">Atendidos</p>
            <p className="text-3xl font-bold text-green-600">{atendidos}</p>
          </div>
          <div className="bg-white rounded shadow p-4 border-l-4 border-purple-500">
            <p className="text-sm text-gray-500">Cancelados</p>
            <p className="text-3xl font-bold text-purple-600">{cancelados}</p>
          </div>
          <div className="bg-white rounded shadow p-4 border-l-4 border-indigo-500">
            <p className="text-sm text-gray-500">Pacientes</p>
            <p className="text-3xl font-bold">{pacientes ?? "-"}</p>
          </div>
          <div className="bg-white rounded shadow p-4 border-l-4 border-teal-500">
            <p className="text-sm text-gray-500">Especialistas</p>
            <p className="text-3xl font-bold">{especialistas ?? "-"}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {usuario?.rol === "ESPECIALISTA" && (
          <div className="bg-white rounded shadow p-4 border-l-4 border-emerald-500 md:col-span-1">
            <p className="text-sm text-gray-500">Mis ingresos</p>
            <p className="text-3xl font-bold text-emerald-600">${ingresos?.total?.toFixed(2) || "0.00"}</p>
            <p className="text-xs text-gray-400">{ingresos?.atendidos || 0} turnos atendidos</p>
          </div>
        )}
        <div className="bg-white rounded shadow p-4 border-l-4 border-blue-500">
          <p className="text-sm text-gray-500">Turnos hoy</p>
          <p className="text-3xl font-bold">{turnos?.length || 0}</p>
        </div>
        <div className="bg-white rounded shadow p-4 border-l-4 border-yellow-500">
          <p className="text-sm text-gray-500">Pendientes / Presentes</p>
          <p className="text-3xl font-bold text-yellow-600">{pendientes}</p>
        </div>
        <div className="bg-white rounded shadow p-4 border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Atendidos</p>
          <p className="text-3xl font-bold text-green-600">{atendidos}</p>
        </div>
      </div>

      <div className="bg-white rounded shadow">
        <div className="px-4 py-3 border-b flex justify-between items-center">
          <h3 className="font-bold">Turnos de hoy</h3>
          <Link to="/turnos" className="text-sm text-blue-600 hover:underline">Ver todos</Link>
        </div>
        <div className="divide-y">
          {(!turnos || turnos.length === 0) && <p className="p-4 text-gray-500 text-center">Sin turnos para hoy</p>}
          {turnos?.slice(0, 10).map((t) => (
            <div key={t.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{t.paciente.apellido}, {t.paciente.nombre}</p>
                <p className="text-sm text-gray-500">
                  {new Date(t.fecha_hora).toLocaleTimeString()} - Dr. {t.especialista.apellido}
                </p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                t.estado === "atendido" ? "bg-green-100 text-green-700" :
                t.estado === "cancelado" ? "bg-red-100 text-red-700" :
                t.estado === "confirmado" ? "bg-blue-100 text-blue-700" :
                "bg-yellow-100 text-yellow-700"
              }`}>{t.estado === "confirmado" ? "presente" : t.estado}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
