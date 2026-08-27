import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal, ActionButtons } from "../components/Modal";
import { IconPlus } from "../components/Icon";

interface Especialidad { id: number; nombre: string; estado: string }

export default function EspecialidadesListado() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Especialidad | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["especialidades"],
    queryFn: async () => { const r = await api.get("/especialidades"); return r.data.data as Especialidad[]; },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) => api.put(`/especialidades/${id}`, { estado }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["especialidades"] }),
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al cambiar estado" });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl sm:text-2xl font-bold">Especialidades</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          <IconPlus /> Nueva
        </button>
      </div>
      {showForm && <EspecialidadForm especialidad={editing} onClose={() => { setShowForm(false); setEditing(null); }} />}
      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left min-w-[400px]">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nombre</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{e.nombre}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${e.estado === "activa" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{e.estado}</span></td>
                  <td className="px-4 py-3"><ActionButtons onEdit={() => { setEditing(e); setShowForm(true); }} onToggle={() => toggleMutation.mutate({ id: e.id, estado: e.estado === "activa" ? "inactiva" : "activa" })} isActive={e.estado === "activa"} /></td>
                </tr>
              ))}
              {data?.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-400">Sin especialidades</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EspecialidadForm({ especialidad, onClose }: { especialidad: Especialidad | null; onClose: () => void }) {
  const [nombre, setNombre] = useState(especialidad?.nombre || "");
  const queryClient = useQueryClient();

  const createMut = useMutation({
    mutationFn: () => api.post("/especialidades", { nombre }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["especialidades"] }); onClose(); Swal.fire({ icon: "success", title: "Especialidad creada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo crear la especialidad" });
    },
  });

  const updateMut = useMutation({
    mutationFn: () => api.put(`/especialidades/${especialidad!.id}`, { nombre }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["especialidades"] }); onClose(); Swal.fire({ icon: "success", title: "Especialidad actualizada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo actualizar la especialidad" });
    },
  });

  return (
    <Modal title={especialidad ? "Editar especialidad" : "Nueva especialidad"} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); especialidad ? updateMut.mutate() : createMut.mutate(); }} className="space-y-3">
        <div><label className="block text-sm font-medium mb-1">Nombre</label><input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer">{especialidad ? "Guardar" : "Crear"}</button>
        </div>
      </form>
    </Modal>
  );
}
