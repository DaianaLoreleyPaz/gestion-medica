import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal, ActionButtons } from "../components/Modal";
import { IconPlus } from "../components/Icon";

interface Secretario {
  id: number; usuario: string; nombre: string | null; apellido: string | null; estado: string;
}

export default function SecretariosListado() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["secretarios"],
    queryFn: async () => { const r = await api.get("/secretarios"); return r.data.data as Secretario[]; },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => api.patch(`/secretarios/${id}/toggle-estado`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["secretarios"] }),
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al cambiar estado" });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl sm:text-2xl font-bold">Secretarios</h2>
        <button onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          <IconPlus /> Nuevo
        </button>
      </div>
      {showForm && <SecretarioForm onClose={() => setShowForm(false)} />}
      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left min-w-125px">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Apellido</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nombre</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Usuario</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{s.apellido || "-"}</td>
                  <td className="px-4 py-3">{s.nombre || "-"}</td>
                  <td className="px-4 py-3">{s.usuario}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${s.estado === "activo" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{s.estado}</span></td>
                  <td className="px-4 py-3">
                    <ActionButtons onToggle={() => toggleMutation.mutate(s.id)} isActive={s.estado === "activo"} hideEdit />
                  </td>
                </tr>
              ))}
              {data?.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Sin secretarios</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SecretarioForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ nombre: "", apellido: "", usuario: "", password: "" });
  const queryClient = useQueryClient();

  const createMut = useMutation({
    mutationFn: (d: typeof form) => api.post("/secretarios", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["secretarios"] }); onClose(); Swal.fire({ icon: "success", title: "Secretario creado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo crear el secretario" });
    },
  });

  return (
    <Modal title="Nuevo secretario" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); createMut.mutate(form); }} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-sm font-medium mb-1">Apellido</label><input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium mb-1">Nombre</label><input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Usuario *</label><input type="text" value={form.usuario} onChange={(e) => setForm({ ...form, usuario: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
        <div><label className="block text-sm font-medium mb-1">Contraseña *</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
          <button type="submit" disabled={createMut.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Crear</button>
        </div>
      </form>
    </Modal>
  );
}
