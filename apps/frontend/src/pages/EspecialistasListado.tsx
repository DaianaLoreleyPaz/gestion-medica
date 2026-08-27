import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal, ActionButtons, StepHeader } from "../components/Modal";
import { IconPlus } from "../components/Icon";

interface Especialidad { id: number; nombre: string; estado?: string }
interface ObraSocial { id: number; nombre: string; estado?: string }
interface Especialista {
  id: number; nombre: string; apellido: string; matricula: string; telefono: string | null; telefono_whatsapp: string | null; email: string | null; estado: string; usuario_id: number | null;
  importe_particular: number | null;
  especialidad: Especialidad | null;
  especialista_especialidad: { especialidad: Especialidad }[];
  especialista_obras_sociales: { obra_social: ObraSocial; plus_consulta: number }[];
}

interface UsuarioEsp { id: number; usuario: string; nombre: string | null; apellido: string | null }

export default function EspecialistasListado() {
  const [showForm, setShowForm] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [editing, setEditing] = useState<Especialista | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["especialistas"],
    queryFn: async () => { const r = await api.get("/especialistas"); return r.data.data as Especialista[]; },
  });
  const { data: especialidades } = useQuery({
    queryKey: ["especialidades"],
    queryFn: async () => { const r = await api.get("/especialidades"); return r.data.data.filter((e: Especialidad) => e.estado === "activa") as Especialidad[]; },
  });
  const { data: obrasSociales } = useQuery({
    queryKey: ["obras-sociales"],
    queryFn: async () => { const r = await api.get("/obras-sociales"); return r.data.data.filter((o: ObraSocial) => o.estado === "activa") as ObraSocial[]; },
  });

  const { data: usuariosEsp } = useQuery({
    queryKey: ["usuarios-esp"],
    queryFn: async () => { const r = await api.get("/usuarios", { params: { rol: "ESPECIALISTA", estado: "activo" } }); return r.data.data as UsuarioEsp[]; },
    enabled: !!editing,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: string }) => api.put(`/especialistas/${id}`, { estado }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["especialistas"] }),
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al cambiar estado" });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl sm:text-2xl font-bold">Especialistas</h2>
        <div className="flex gap-2">
          <button onClick={() => { setEditing(null); setShowForm(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
            <IconPlus /> Nuevo
          </button>
          <button onClick={() => setShowInvite(true)}
            className="border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition flex items-center gap-2 text-sm cursor-pointer">
            Invitar
          </button>
        </div>
      </div>
      {showInvite && <InvitarForm onClose={() => setShowInvite(false)} />}
      {showForm && (
        <EspecialistaForm
          especialista={editing}
          especialidades={especialidades || []}
          obrasSociales={obrasSociales || []}
          usuariosEsp={editing ? (usuariosEsp || []) : []}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}
      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Apellido</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nombre</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Matrícula</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Especialidades</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{e.apellido}</td>
                  <td className="px-4 py-3">{e.nombre}</td>
                  <td className="px-4 py-3">{e.matricula}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {e.especialista_especialidad?.map((ee) => (
                        <span key={ee.especialidad.id} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">{ee.especialidad.nombre}</span>
                      ))}
                    {(!e.especialista_especialidad || e.especialista_especialidad.length === 0) && <span className="text-gray-400 text-xs">-</span>}
                  </div>
                  </td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${e.estado === "activo" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{e.estado}</span></td>
                  <td className="px-4 py-3"><ActionButtons onEdit={() => { setEditing(e); setShowForm(true); }} onToggle={() => toggleMutation.mutate({ id: e.id, estado: e.estado === "activo" ? "inactivo" : "activo" })} isActive={e.estado === "activo"} /></td>
                </tr>
              ))}
              {data?.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Sin especialistas</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function InvitarForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ apellido: "", nombre: "", telefono: "", email: "", telefono_whatsapp: "" });
  const [resultado, setResultado] = useState<{ link: string; token: string } | null>(null);
  const queryClient = useQueryClient();

  const inviteMut = useMutation({
    mutationFn: () => api.post("/especialistas/invitar", form),
    onSuccess: (r) => {
      setResultado(r.data.data);
      queryClient.invalidateQueries({ queryKey: ["especialistas"] });
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo generar la invitación" });
    },
  });

  const handleSendWhatsApp = () => {
    if (!resultado) return;
    const msg = encodeURIComponent(`Hola Dr/a. ${form.apellido}, ${form.nombre}\n\nTe invitamos a registrarte en el sistema de turnos. Hacé click en este link para completar tu registro:\n\n${resultado.link}\n\nSaludos!`);
    window.open(`https://wa.me/${form.telefono_whatsapp || form.telefono}?text=${msg}`, "_blank");
  };

  if (resultado) {
    return (
      <Modal title="Invitación generada" onClose={onClose} size="md">
        <div className="space-y-3">
          <p className="text-sm text-gray-600">Compartí este link con el especialista:</p>
          <div className="bg-gray-100 rounded-lg p-3 text-sm break-all font-mono">{resultado.link}</div>
          <div className="flex flex-col gap-2">
            <button onClick={() => { navigator.clipboard.writeText(resultado.link); Swal.fire({ icon: "success", title: "Link copiado", timer: 1500, showConfirmButton: false }); }}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm cursor-pointer">Copiar link</button>
            <button onClick={handleSendWhatsApp}
              className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm cursor-pointer">Enviar por WhatsApp</button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Invitar especialista" onClose={onClose} size="sm">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-sm font-medium mb-1">Apellido *</label><input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
          <div><label className="block text-sm font-medium mb-1">Nombre *</label><input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Teléfono</label><input type="text" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        <div><label className="block text-sm font-medium mb-1">WhatsApp (cód. país + número)</label><input type="text" value={form.telefono_whatsapp} onChange={(e) => setForm({ ...form, telefono_whatsapp: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ej: 5491123456789" /></div>
        <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        <button onClick={() => inviteMut.mutate()} disabled={!form.apellido || !form.nombre || inviteMut.isPending}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 mt-2 cursor-pointer">
          {inviteMut.isPending ? "Generando..." : "Generar link de invitación"}
        </button>
      </div>
    </Modal>
  );
}

function EspecialistaForm({ especialista, especialidades, obrasSociales, usuariosEsp, onClose }: {
  especialista: Especialista | null;
  especialidades: Especialidad[];
  obrasSociales: ObraSocial[];
  usuariosEsp: UsuarioEsp[];
  onClose: () => void;
}) {
  const [step, setStep] = useState(0);
  const editingOs = especialista?.especialista_obras_sociales?.map((o) => ({
    obra_social_id: o.obra_social.id,
    plus_consulta: 0,
  })) || [];

  const [form, setForm] = useState({
    nombre: especialista?.nombre || "",
    apellido: especialista?.apellido || "",
    matricula: especialista?.matricula || "",
    telefono: especialista?.telefono || "",
    telefono_whatsapp: especialista?.telefono_whatsapp || "",
    email: especialista?.email || "",
    usuario_id: especialista?.usuario_id || null as number | null,
    usuario: "" as string,
    password: "" as string,
    especialidad_ids: especialista?.especialista_especialidad?.map((ee) => ee.especialidad.id) || [],
    obras_sociales: editingOs as { obra_social_id: number; plus_consulta: number }[],
  });

  const queryClient = useQueryClient();

  const toggleEsp = (id: number) => {
    setForm((f) => ({
      ...f,
      especialidad_ids: f.especialidad_ids.includes(id)
        ? f.especialidad_ids.filter((x) => x !== id)
        : [...f.especialidad_ids, id],
    }));
  };

  const toggleOs = (id: number) => {
    setForm((f) => ({
      ...f,
      obras_sociales: f.obras_sociales.some((o) => o.obra_social_id === id)
        ? f.obras_sociales.filter((o) => o.obra_social_id !== id)
        : [...f.obras_sociales, { obra_social_id: id, plus_consulta: 0 }],
    }));
  };

  const createMut = useMutation({
    mutationFn: (d: typeof form) => api.post("/especialistas", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["especialistas"] }); onClose(); Swal.fire({ icon: "success", title: "Especialista creado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo crear el especialista" });
    },
  });

  const updateMut = useMutation({
    mutationFn: (d: Partial<typeof form>) => api.put(`/especialistas/${especialista!.id}`, d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["especialistas"] }); onClose(); Swal.fire({ icon: "success", title: "Especialista actualizado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo actualizar el especialista" });
    },
  });

  const handleSubmit = () => {
    especialista ? updateMut.mutate(form) : createMut.mutate(form);
  };

  const stepLabels = especialista
    ? ["Datos personales", "Especialidades", "Obras sociales"]
    : ["Datos personales", "Cuenta de acceso", "Especialidades", "Obras sociales"];

  return (
    <Modal title={especialista ? "Editar especialista" : "Nuevo especialista"} onClose={onClose} size="lg">
      <StepHeader step={step} labels={stepLabels} onStepClick={setStep} />

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        {step === 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Apellido *</label><input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
              <div><label className="block text-sm font-medium mb-1">Nombre *</label><input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Matrícula *</label><input type="text" value={form.matricula} onChange={(e) => setForm({ ...form, matricula: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium mb-1">Teléfono</label><input type="text" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">WhatsApp (para link directo)</label><input type="text" value={form.telefono_whatsapp} onChange={(e) => setForm({ ...form, telefono_whatsapp: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ej: 5491123456789" /></div>
            </div>
        )}

        {step === 1 && !especialista && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Usuario (nombre de acceso) *</label>
              <input type="text" value={form.usuario} onChange={(e) => setForm({ ...form, usuario: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contraseña *</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
          </div>
        )}

        {step === 1 && especialista && (
          <div>
            <label className="block text-sm font-medium mb-1">Usuario vinculado</label>
            <select value={form.usuario_id || ""} onChange={(e) => setForm({ ...form, usuario_id: e.target.value ? Number(e.target.value) : null })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="">Sin vínculo</option>
              {usuariosEsp.map((u) => <option key={u.id} value={u.id}>{(u.apellido || "") + " " + (u.nombre || "")} ({u.usuario})</option>)}
            </select>
          </div>
        )}

        {((step === 2 && !especialista) || (step === 1 && especialista) || (step === 2 && especialista)) && (
          <div>
            <label className="block text-sm font-medium mb-2">Especialidades</label>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto border rounded-lg p-3 bg-slate-50">
              {especialidades.map((esp) => (
                <label key={esp.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition ${form.especialidad_ids.includes(esp.id) ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:border-blue-300"}`}>
                  <input type="checkbox" checked={form.especialidad_ids.includes(esp.id)} onChange={() => toggleEsp(esp.id)} className="accent-blue-600" />
                  {esp.nombre}
                </label>
              ))}
              {especialidades.length === 0 && <p className="text-gray-400 text-sm col-span-2 py-2">Sin especialidades activas</p>}
            </div>
          </div>
        )}

        {((step === 3 && !especialista) || (step === 2 && especialista)) && (
          <div>
            <label className="block text-sm font-medium mb-2">Obras sociales que atiende</label>
            <div className="max-h-60 overflow-y-auto border rounded-lg p-3 bg-slate-50 space-y-2">
              {obrasSociales.map((os) => {
                const selected = form.obras_sociales.find((o) => o.obra_social_id === os.id);
                return (
                  <div key={os.id} className="flex items-center gap-3 px-3 py-2 rounded-lg border bg-white">
                    <input type="checkbox" checked={!!selected} onChange={() => toggleOs(os.id)} className="accent-blue-600" />
                    <span className="text-sm flex-1">{os.nombre}</span>
                  </div>
                );
              })}
              {obrasSociales.length === 0 && <p className="text-gray-400 text-sm py-2">Sin obras sociales activas</p>}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4 mt-4 border-t border-slate-100">
        {step > 0 ? (
          <button type="button" onClick={() => setStep((s) => s - 1)}
            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">← Atrás</button>
        ) : <div />}
        {step < stepLabels.length - 1 ? (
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
