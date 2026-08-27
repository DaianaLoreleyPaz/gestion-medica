import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal } from "../components/Modal";

interface SecretarioRel { id: number; usuario: string; nombre: string; estado: string; relacion_id: number }

export default function MisSecretariosPage() {
  const [showAdd, setShowAdd] = useState(false);
  const queryClient = useQueryClient();

  const { data: secretarios, isLoading } = useQuery({
    queryKey: ["mis-secretarios"],
    queryFn: async () => {
      const r = await api.get("/secretario-especialista/mis-secretarios");
      return r.data.data as SecretarioRel[];
    },
  });

  const toggleMut = useMutation({
    mutationFn: (secretario_id: number) => api.patch("/secretario-especialista/toggle-estado", { secretario_id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mis-secretarios"] });
      queryClient.invalidateQueries({ queryKey: ["mis-secretarios-ids"] });
    },
    onError: (err: { response?: { data?: { message?: string } } }) =>
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const confirmToggle = (s: SecretarioRel) => {
    const activar = s.estado === "inactivo";
    Swal.fire({
      title: activar ? "¿Activar secretario?" : "¿Desactivar secretario?",
      text: activar ? `Se activará a ${s.nombre}` : `${s.nombre} dejará de gestionar tus turnos`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: activar ? "Activar" : "Desactivar",
      cancelButtonText: "Cancelar",
    }).then((r) => { if (r.isConfirmed) toggleMut.mutate(s.id); });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Mis Secretarios</h2>
        <button onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          + Agregar secretario
        </button>
      </div>

      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nombre</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Usuario</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {secretarios?.map((s) => (
                <tr key={s.relacion_id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{s.nombre}</td>
                  <td className="px-4 py-3">{s.usuario}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${s.estado === "activo" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{s.estado}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => confirmToggle(s)}
                      className={`text-sm font-medium cursor-pointer ${s.estado === "activo" ? "text-red-600 hover:text-red-800" : "text-green-600 hover:text-green-800"}`}>
                      {s.estado === "activo" ? "Desactivar" : "Activar"}
                    </button>
                  </td>
                </tr>
              ))}
              {secretarios?.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">No tienes secretarios asignados</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && <AgregarSecretarioModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function AgregarSecretarioModal({ onClose }: { onClose: () => void }) {
  const [busqueda, setBusqueda] = useState("");
  const queryClient = useQueryClient();

  const { data: usuarios } = useQuery({
    queryKey: ["usuarios-secretarios"],
    queryFn: async () => {
      const r = await api.get("/usuarios", { params: { rol: "SECRETARIO", estado: "activo" } });
      return (r.data.data || []) as { id: number; usuario: string; nombre: string }[];
    },
  });

  const { data: misSecretarios } = useQuery({
    queryKey: ["mis-secretarios"],
    queryFn: async () => { const r = await api.get("/secretario-especialista/mis-secretarios"); return r.data.data as SecretarioRel[]; },
  });

  const vinculadosIds = (misSecretarios || []).map((s) => s.id);

  const filtrados = (usuarios || []).filter((u) => {
    if (vinculadosIds.includes(u.id)) return false;
    const q = busqueda.toLowerCase();
    return u.nombre?.toLowerCase().includes(q) || u.usuario.toLowerCase().includes(q);
  });

  const addMut = useMutation({
    mutationFn: (secretario_id: number) => api.post("/secretario-especialista", { secretario_id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mis-secretarios"] });
      queryClient.invalidateQueries({ queryKey: ["usuarios-secretarios"] });
      Swal.fire({ icon: "success", title: "Secretario agregado", timer: 1500, showConfirmButton: false });
    },
    onError: (err: { response?: { data?: { message?: string } } }) =>
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  return (
    <Modal title="Agregar secretario" onClose={onClose}>
      <input type="text" placeholder="Buscar secretario..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-blue-500 outline-none text-sm" autoFocus />
      <div className="max-h-60 overflow-y-auto space-y-1">
        {filtrados.map((u) => (
          <div key={u.id} className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200">
            <div><p className="text-sm font-medium">{u.nombre}</p><p className="text-xs text-slate-400">{u.usuario}</p></div>
            <button onClick={() => addMut.mutate(u.id)} disabled={addMut.isPending}
              className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50 cursor-pointer">Agregar</button>
          </div>
        ))}
        {filtrados.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No hay secretarios disponibles</p>}
      </div>
    </Modal>
  );
}
