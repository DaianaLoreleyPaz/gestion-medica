import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal, ActionButtons } from "../components/Modal";
import { IconPlus } from "../components/Icon";

interface ObraSocial { id: number; nombre: string; estado: string }

export default function ObrasSocialesListado() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ObraSocial | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["obras-sociales"],
    queryFn: async () => { const r = await api.get("/obras-sociales"); return r.data.data as ObraSocial[]; },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) => api.put(`/obras-sociales/${id}`, { estado }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["obras-sociales"] }),
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al cambiar estado" });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl sm:text-2xl font-bold">Obras Sociales</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          <IconPlus /> Nueva
        </button>
      </div>
      {showForm && <ObraSocialForm obra={editing} onClose={() => { setShowForm(false); setEditing(null); }} />}
      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left min-w-[400px]">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nombre</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{o.nombre}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${o.estado === "activa" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{o.estado}</span></td>
                  <td className="px-4 py-3"><ActionButtons onEdit={() => { setEditing(o); setShowForm(true); }} onToggle={() => toggleMutation.mutate({ id: o.id, estado: o.estado === "activa" ? "suspendida" : "activa" })} isActive={o.estado === "activa"} /></td>
                </tr>
              ))}
              {data?.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-400">Sin obras sociales</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ObraSocialForm({ obra, onClose }: { obra: ObraSocial | null; onClose: () => void }) {
  const [nombre, setNombre] = useState(obra?.nombre || "");
  const queryClient = useQueryClient();

  const createMut = useMutation({
    mutationFn: () => api.post("/obras-sociales", { nombre }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["obras-sociales"] }); onClose(); Swal.fire({ icon: "success", title: "Obra social creada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo crear la obra social" });
    },
  });

  const updateMut = useMutation({
    mutationFn: () => api.put(`/obras-sociales/${obra!.id}`, { nombre }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["obras-sociales"] }); onClose(); Swal.fire({ icon: "success", title: "Obra social actualizada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo actualizar la obra social" });
    },
  });

  return (
    <Modal title={obra ? "Editar obra social" : "Nueva obra social"} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); obra ? updateMut.mutate() : createMut.mutate(); }} className="space-y-3">
        <div><label className="block text-sm font-medium mb-1">Nombre</label><input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer">{obra ? "Guardar" : "Crear"}</button>
        </div>
      </form>
    </Modal>
  );
}
