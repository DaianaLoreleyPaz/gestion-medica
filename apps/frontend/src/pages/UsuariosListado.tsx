import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import { Modal, ActionButtons } from "../components/Modal";
import { IconPlus } from "../components/Icon";

interface Role { id: number; nombre: string }
interface Usuario { id: number; usuario: string; estado: string; rol: Role }

export default function UsuariosListado() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Usuario | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => { const r = await api.get("/usuarios"); return r.data.data as Usuario[]; },
  });
  const { data: roles } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => { const r = await api.get("/roles"); return r.data.data as Role[]; },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) => api.put(`/usuarios/${id}`, { estado }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["usuarios"] }),
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al cambiar estado" });
    },
  });

  if (isLoading) return <p className="text-gray-500">Cargando...</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl sm:text-2xl font-bold">Usuarios</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          <IconPlus /> Nuevo
        </button>
      </div>
      {showForm && <UsuarioForm usuario={editing} roles={roles || []} onClose={() => { setShowForm(false); setEditing(null); }} />}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left min-w-125px">
          <thead className="bg-slate-50">
            <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Usuario</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Rol</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data?.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{u.usuario}</td>
                <td className="px-4 py-3">{u.rol.nombre}</td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.estado === "activo" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{u.estado}</span>
                </td>
                <td className="px-4 py-3">
                  <ActionButtons onEdit={() => { setEditing(u); setShowForm(true); }} onToggle={() => toggleMutation.mutate({ id: u.id, estado: u.estado === "activo" ? "inactivo" : "activo" })} isActive={u.estado === "activo"} />
                </td>
              </tr>
            ))}
            {data?.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">Sin usuarios</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsuarioForm({ usuario, roles, onClose }: { usuario: Usuario | null; roles: Role[]; onClose: () => void }) {
  const { usuario: currentUser } = useAuth();
  const availableRoles = currentUser?.rol === "ADMIN"
    ? roles.filter((r) => r.nombre !== "ADMIN" && r.nombre !== "SUPER_ADMIN")
    : roles;
  const [form, setForm] = useState({ usuario: usuario?.usuario || "", password: "", rol_id: usuario?.rol?.id || availableRoles[0]?.id || 1 });
  const queryClient = useQueryClient();

  const createMut = useMutation({
    mutationFn: (d: typeof form) => api.post("/usuarios", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["usuarios"] }); onClose(); Swal.fire({ icon: "success", title: "Usuario creado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo crear el usuario" });
    },
  });

  const updateMut = useMutation({
    mutationFn: (d: Record<string, unknown>) => api.put(`/usuarios/${usuario!.id}`, d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["usuarios"] }); onClose(); Swal.fire({ icon: "success", title: "Usuario actualizado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo actualizar el usuario" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (usuario) { const p: Record<string, unknown> = { rol_id: form.rol_id }; if (form.usuario) p.usuario = form.usuario; if (form.password) p.password = form.password; updateMut.mutate(p); }
    else createMut.mutate(form);
  };

  return (
    <Modal title={usuario ? "Editar usuario" : "Nuevo usuario"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div><label className="block text-sm font-medium mb-1">Usuario</label><input type="text" value={form.usuario} onChange={(e) => setForm({ ...form, usuario: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
        <div><label className="block text-sm font-medium mb-1">{usuario ? "Nueva contraseña (opcional)" : "Contraseña"}</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required={!usuario} /></div>
        <div><label className="block text-sm font-medium mb-1">Rol</label><select value={form.rol_id} onChange={(e) => setForm({ ...form, rol_id: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none">{availableRoles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}</select></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
          <button type="submit" disabled={createMut.isPending || updateMut.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">{usuario ? "Guardar" : "Crear"}</button>
        </div>
      </form>
    </Modal>
  );
}
