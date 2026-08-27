import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal, ActionButtons, StepHeader } from "../components/Modal";
import { IconPlus } from "../components/Icon";

interface Paciente { id: number; apellido: string; nombre: string; dni: string; telefono: string | null; email: string | null; direccion: string | null; fecha_nacimiento: string | null; observaciones: string | null; estado: string }

export default function PacientesListado() {
  const [busqueda, setBusqueda] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Paciente | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["pacientes", busqueda],
    queryFn: async () => { const r = await api.get("/pacientes", { params: busqueda ? { busqueda } : {} }); return r.data.data as Paciente[]; },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) => api.put(`/pacientes/${id}`, { estado }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["pacientes"] }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al cambiar estado" });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl sm:text-2xl font-bold">Pacientes</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
          <IconPlus /> Nuevo
        </button>
      </div>
      <div className="mb-4">
        <input type="text" placeholder="Buscar por apellido, nombre o DNI..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          className="w-full max-w-md border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
      </div>
      {showForm && <PacienteForm paciente={editing} onClose={() => { setShowForm(false); setEditing(null); }} />}
      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Apellido</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nombre</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">DNI</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Teléfono</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{p.apellido}</td>
                  <td className="px-4 py-3">{p.nombre}</td>
                  <td className="px-4 py-3">{p.dni}</td>
                  <td className="px-4 py-3">{p.telefono || "-"}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${p.estado === "activo" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{p.estado}</span></td>
                  <td className="px-4 py-3"><ActionButtons onEdit={() => { setEditing(p); setShowForm(true); }} onToggle={() => toggleMutation.mutate({ id: p.id, estado: p.estado === "activo" ? "inactivo" : "activo" })} isActive={p.estado === "activo"} /></td>
                </tr>
              ))}
              {data?.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Sin pacientes</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PacienteForm({ paciente, onClose }: { paciente: Paciente | null; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ apellido: paciente?.apellido || "", nombre: paciente?.nombre || "", dni: paciente?.dni || "", telefono: paciente?.telefono || "", email: paciente?.email || "", direccion: paciente?.direccion || "", fecha_nacimiento: paciente?.fecha_nacimiento?.split("T")[0] || "", observaciones: paciente?.observaciones || "" });
  const queryClient = useQueryClient();

  const createMut = useMutation({
    mutationFn: (d: typeof form) => api.post("/pacientes", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["pacientes"] }); onClose(); Swal.fire({ icon: "success", title: "Paciente creado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo crear el paciente" });
    },
  });

  const updateMut = useMutation({
    mutationFn: (d: Partial<typeof form>) => api.put(`/pacientes/${paciente!.id}`, d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["pacientes"] }); onClose(); Swal.fire({ icon: "success", title: "Paciente actualizado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo actualizar el paciente" });
    },
  });

  const handleSubmit = () => {
    paciente ? updateMut.mutate(form) : createMut.mutate(form);
  };

  return (
    <Modal title={paciente ? "Editar paciente" : "Nuevo paciente"} onClose={onClose} size="lg">
      <StepHeader step={step} labels={["Datos personales", "Observaciones"]} onStepClick={setStep} />

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        {step === 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Apellido *</label><input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Nombre *</label><input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">DNI *</label><input type="text" value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Teléfono</label><input type="text" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Fecha nacimiento</label><input type="date" value={form.fecha_nacimiento} onChange={(e) => setForm({ ...form, fecha_nacimiento: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Dirección</label><input type="text" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
          </div>
        )}

        {step === 1 && (
          <div>
            <label className="block text-sm font-medium mb-1">Observaciones</label>
            <textarea value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={5}
              placeholder="Alergias, medicación habitual, condiciones especiales..." />
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4 mt-4 border-t border-slate-100">
        {step > 0 ? (
          <button type="button" onClick={() => setStep((s) => s - 1)}
            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">← Atrás</button>
        ) : <div />}
        {step < 1 ? (
          <button type="button" onClick={() => setStep((s) => s + 1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer">Siguiente →</button>
        ) : (
          <button type="button" onClick={handleSubmit} disabled={createMut.isPending || updateMut.isPending}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm cursor-pointer">
            {createMut.isPending || updateMut.isPending ? "Guardando..." : "✓ Guardar"}
          </button>
        )}
      </div>
    </Modal>
  );
}
