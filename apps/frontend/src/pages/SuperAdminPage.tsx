import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";

interface Institucion {
  id: number; nombre: string; razon_social: string | null; cuit: string | null;
  telefono: string | null; email: string | null; direccion: string | null;
  logo: string | null; estado: string;
}

export default function SuperAdminPage() {
  const { usuario } = useAuth();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data: instituciones, isLoading } = useQuery({
    queryKey: ["instituciones"],
    queryFn: async () => { const r = await api.get("/instituciones"); return r.data.data as Institucion[]; },
    enabled: usuario?.rol === "SUPER_ADMIN",
  });

  const crearMutation = useMutation({
    mutationFn: (data: Partial<Institucion>) => api.post("/instituciones", data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["instituciones"] }); setShowForm(false); Swal.fire({ icon: "success", title: "Institución creada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const [newForm, setNewForm] = useState({ nombre: "", razon_social: "", cuit: "", telefono: "", email: "", direccion: "" });
  const [adminForm, setAdminForm] = useState({ usuario: "", password: "", institucion_id: 0 });

  const [showAdminForm, setShowAdminForm] = useState(false);
  const adminMut = useMutation({
    mutationFn: (data: typeof adminForm) => {
      const rol = roles?.find((r: { nombre: string }) => r.nombre === "ADMIN");
      return api.post("/usuarios", { ...data, rol_id: rol?.id });
    },
    onSuccess: () => { setShowAdminForm(false); Swal.fire({ icon: "success", title: "Administrador creado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const { data: roles } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => { const r = await api.get("/roles"); return r.data.data; },
  });

  if (usuario?.rol !== "SUPER_ADMIN") return <p className="text-red-500">Acceso denegado</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Panel de Administración</h2>
          <p className="text-sm text-slate-500">Gestión de instituciones y administradores</p>
        </div>
        <button onClick={() => { setNewForm({ nombre: "", razon_social: "", cuit: "", telefono: "", email: "", direccion: "" }); setShowForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          + Nueva institución
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Nueva institución</h3>
            <form onSubmit={(e) => { e.preventDefault(); crearMutation.mutate(newForm); }} className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Nombre *</label><input type="text" value={newForm.nombre} onChange={(e) => setNewForm({ ...newForm, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Razón social</label><input type="text" value={newForm.razon_social} onChange={(e) => setNewForm({ ...newForm, razon_social: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">CUIT</label><input type="text" value={newForm.cuit} onChange={(e) => setNewForm({ ...newForm, cuit: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
                <div><label className="block text-sm font-medium mb-1">Teléfono</label><input type="text" value={newForm.telefono} onChange={(e) => setNewForm({ ...newForm, telefono: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Dirección</label><input type="text" value={newForm.direccion} onChange={(e) => setNewForm({ ...newForm, direccion: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
                <button type="submit" disabled={crearMutation.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Crear</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAdminForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowAdminForm(false)}>
          <div className="bg-white rounded-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Crear administrador</h3>
            <form onSubmit={(e) => { e.preventDefault(); adminMut.mutate(adminForm); }} className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Institución</label>
                <select value={adminForm.institucion_id} onChange={(e) => setAdminForm({ ...adminForm, institucion_id: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required>
                  <option value={0}>Seleccionar...</option>
                  {instituciones?.map((i) => <option key={i.id} value={i.id}>{i.nombre}</option>)}
                </select>
              </div>
              <div><label className="block text-sm font-medium mb-1">Usuario *</label><input type="text" value={adminForm.usuario} onChange={(e) => setAdminForm({ ...adminForm, usuario: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Contraseña *</label><input type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdminForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
                <button type="submit" disabled={adminMut.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Crear</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="grid gap-4">
          {instituciones?.map((inst) => (
            <div key={inst.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {inst.logo ? (
                  <img src={inst.logo} alt="" className="w-10 h-10 rounded-lg object-contain border border-slate-200 flex-shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 21V6.75A2.25 2.25 0 016.75 4.5h10.5a2.25 2.25 0 012.25 2.25V21" /></svg>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 truncate">{inst.nombre}</p>
                  <p className="text-xs text-slate-400 truncate">{inst.razon_social || inst.cuit || "—"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${inst.estado === "activa" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{inst.estado}</span>
                <button onClick={() => { setAdminForm({ usuario: "", password: "", institucion_id: inst.id }); setShowAdminForm(true); }}
                  className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer">
                  + Admin
                </button>
              </div>
            </div>
          ))}
          {instituciones?.length === 0 && <p className="text-center text-slate-400 py-8">Sin instituciones registradas</p>}
        </div>
      )}
    </div>
  );
}
