import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventClickArg } from "@fullcalendar/core";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Modal, StepHeader } from "../components/Modal";

interface Paciente { id: number; apellido: string; nombre: string; dni: string }
interface Especialidad { id: number; nombre: string }
interface Especialista { id: number; nombre: string; apellido: string; especialidad: Especialidad | null; especialista_especialidad: { especialidad: Especialidad }[]; especialista_obras_sociales: { obra_social: ObraSocial }[]; especialidad_precios: { especialidad_id: number; obra_social_id: number | null; importe: number; obra_social: ObraSocial | null }[] }
interface EspecialistaSimple { id: number; nombre: string; apellido: string; especialidad: Especialidad | null; especialidades: Especialidad[]; especialista_obras_sociales: { obra_social: ObraSocial; plus_consulta: number }[]; especialidad_precios: { especialidad_id: number; obra_social_id: number | null; importe: number; obra_social: ObraSocial | null }[] }
interface ObraSocial { id: number; nombre: string }
interface Turno { id: number; fecha_hora: string; estado: string; origen?: string; importe?: number | null; observaciones?: string | null; paciente: Paciente; especialista: Especialista; especialidad: { id: number; nombre: string } | null; obra_social: ObraSocial | null }

function formatFecha(fecha_hora: string) {
  const d = new Date(fecha_hora);
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const anio = d.getFullYear();
  const hora = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dia}/${mes}/${anio} ${hora}:${min}`;
}

function formatFechaCorta(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const anio = d.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

export default function TurnosPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [showList, setShowList] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [detalleTurno, setDetalleTurno] = useState<Turno | null>(null);
  const [editTurnoId, setEditTurnoId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: turnos } = useQuery({
    queryKey: ["turnos"],
    queryFn: async () => { const r = await api.get("/turnos"); return r.data.data as Turno[]; },
    refetchInterval: 10_000,
  });

  const [nuevoTurno, setNuevoTurno] = useState({
    paciente_id: 0, especialidad_id: 0, especialista_id: 0, obra_social_id: null as number | null, fecha_hora: "", observaciones: "", importe: "" as string, hora: "09:00",
  });

  const { data: pacientes } = useQuery({ queryKey: ["pacientes", ""], queryFn: async () => { const r = await api.get("/pacientes", { params: { estado: "activo" } }); return r.data.data as Paciente[]; } });
  const { data: especialidades } = useQuery({ queryKey: ["especialidades"], queryFn: async () => { const r = await api.get("/especialidades", { params: { estado: "activa" } }); return r.data.data as Especialidad[]; } });
  const { data: especialistas } = useQuery({ queryKey: ["especialistas"], queryFn: async () => { const r = await api.get("/especialistas", { params: { estado: "activo" } }); return r.data.data as Especialista[]; }, enabled: usuario?.rol === "ADMIN" || usuario?.rol === "SECRETARIO" });
  const { data: obrasSociales } = useQuery({ queryKey: ["obras-sociales"], queryFn: async () => { const r = await api.get("/obras-sociales", { params: { estado: "activa" } }); return r.data.data as ObraSocial[]; } });

  const { data: misEspecialistas } = useQuery({
    queryKey: ["mis-especialistas"],
    queryFn: async () => { const r = await api.get("/secretario-especialista/mis-especialistas"); return r.data.data as EspecialistaSimple[]; },
    enabled: usuario?.rol === "SECRETARIO",
  });

  const { data: miPerfil } = useQuery({
    queryKey: ["mi-perfil-especialista"],
    queryFn: async () => { const r = await api.get("/especialistas/mi-perfil"); return r.data.data as EspecialistaSimple; },
    enabled: usuario?.rol === "ESPECIALISTA",
  });

  const esSecretario = usuario?.rol === "SECRETARIO";
  const soloUnEspecialista = esSecretario && misEspecialistas?.length === 1;
  const especialistaUnico = soloUnEspecialista ? misEspecialistas![0] : null;
  const unaSolEspecialidad = especialistaUnico && especialistaUnico.especialidades.length === 1;
  const puedeCrear = usuario?.rol === "ADMIN" || esSecretario;

  const especialistaSeleccionado = especialistas?.find((e) => e.id === nuevoTurno.especialista_id);
  const espDelSecretario = misEspecialistas?.find((e) => e.id === nuevoTurno.especialista_id);
  const especialidadesDisponibles = esSecretario
    ? (espDelSecretario?.especialidades || [])
    : (especialistaSeleccionado ? especialistas?.filter((e) => e.id === nuevoTurno.especialista_id).flatMap((e) => e.especialista_especialidad?.map((ee) => ee.especialidad) || []) || [] : especialidades || []);

  const stepLabels = (() => {
    if (unaSolEspecialidad) return ["Paciente", "Confirmar"];
    if (esSecretario) return ["Paciente", "Especialista", "Especialidad", "Confirmar"];
    return ["Paciente", "Especialidad", "Especialista", "Confirmar"];
  })();

  const step = (() => {
    if (!nuevoTurno.paciente_id) return 0;
    if (unaSolEspecialidad) return 1;

    if (esSecretario) {
      if (!nuevoTurno.especialista_id) return 1;
      if (!nuevoTurno.especialidad_id) return 2;
      return 3;
    }

    if (!nuevoTurno.especialidad_id) return 1;
    if (!nuevoTurno.especialista_id) return 2;
    return 3;
  })();

  const resetForm = () => {
    setNuevoTurno({ paciente_id: 0, especialidad_id: 0, especialista_id: 0, obra_social_id: null, fecha_hora: "", observaciones: "", importe: "", hora: "09:00" });
    setEditTurnoId(null);
  };

  const handleDateClick = (info: { dateStr: string }) => {
    if (!puedeCrear) return;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const clickeada = new Date(info.dateStr + "T00:00:00");
    clickeada.setHours(0, 0, 0, 0);
    if (clickeada.getTime() < hoy.getTime()) {
      Swal.fire({ icon: "warning", title: "Fecha no válida", text: "No se pueden crear turnos en días anteriores" });
      return;
    }
    setSelectedDate(info.dateStr);
    resetForm();
    if (unaSolEspecialidad && especialistaUnico) {
      setNuevoTurno({ paciente_id: 0, especialidad_id: especialistaUnico.especialidad?.id || 0, especialista_id: especialistaUnico.id, obra_social_id: null, fecha_hora: "", observaciones: "", importe: "", hora: "09:00" });
    }
    setShowForm(true);
  };

  const createMutation = useMutation({
    mutationFn: () => {
      const fecha_hora = selectedDate + "T" + nuevoTurno.hora;
      const body = { ...nuevoTurno, fecha_hora, importe: nuevoTurno.importe ? Number(nuevoTurno.importe) : undefined };
      return api.post("/turnos", body);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["turnos"] }); setShowForm(false); resetForm(); Swal.fire({ icon: "success", title: "Turno creado", timer: 2000, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al crear turno" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      const fecha_hora = selectedDate + "T" + nuevoTurno.hora;
      const body = { fecha_hora, obra_social_id: nuevoTurno.obra_social_id, importe: nuevoTurno.importe ? Number(nuevoTurno.importe) : undefined, observaciones: nuevoTurno.observaciones };
      return api.put(`/turnos/${editTurnoId}`, body);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["turnos"] }); setShowForm(false); resetForm(); Swal.fire({ icon: "success", title: "Turno actualizado", timer: 2000, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error al actualizar turno" });
    },
  });

  const handleSubmit = () => {
    if (editTurnoId) { updateMutation.mutate(); } else { createMutation.mutate(); }
  };

  const handleEventClick = (arg: EventClickArg) => {
    const turno = arg.event.extendedProps["turno"] as Turno | undefined;
    if (!turno) return;
    if (!puedeCrear) {
      setDetalleTurno(turno);
      return;
    }
    const fecha = new Date(turno.fecha_hora);
    const fechaStr = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
    const h = String(fecha.getHours()).padStart(2, "0");
    const m = String(fecha.getMinutes()).padStart(2, "0");
    setSelectedDate(fechaStr);
    setEditTurnoId(turno.id);
    setNuevoTurno({
      paciente_id: turno.paciente.id,
      especialidad_id: turno.especialista.especialidad?.id || 0,
      especialista_id: turno.especialista.id,
      obra_social_id: turno.obra_social?.id || null,
      fecha_hora: "", observaciones: turno.observaciones || "", importe: turno.importe ? String(turno.importe) : "", hora: `${h}:${m}`,
    });
    setShowForm(true);
  };

  const aLocal = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const hoyLocal = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const eventos = (turnos || [])
    .filter((t) => t.estado !== "cancelado" && t.estado !== "atendido")
    .map((t) => {
      const f = new Date(t.fecha_hora);
      const fecha = aLocal(t.fecha_hora);
      const h = String(f.getHours()).padStart(2, "0");
      const m = String(f.getMinutes()).padStart(2, "0");
      const colores: Record<string, string> = {
        pendiente: "#f59e0b", confirmado: "#10b981", llamando: "#f97316", en_curso: "#3b82f6",
      };
      return {
        id: String(t.id),
        title: `${t.paciente.apellido} ${t.paciente.nombre}`,
        start: `${fecha}T${h}:${m}:00`,
        allDay: false,
        backgroundColor: colores[t.estado] || "#6b7280",
        borderColor: "transparent",
        extendedProps: { turno: t },
      };
    });

  const hoy = hoyLocal();
  const proximos = (turnos || [])
    .filter((t) => t.estado !== "cancelado" && t.estado !== "atendido")
    .sort((a, b) => {
      const fa = aLocal(a.fecha_hora);
      const fb = aLocal(b.fecha_hora);
      if (fa === hoy && fb !== hoy) return -1;
      if (fb === hoy && fa !== hoy) return 1;
      return a.fecha_hora.localeCompare(b.fecha_hora);
    })
    .slice(0, 10);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Gestión de Turnos</h2>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="es"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={eventos}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          height="auto"
          contentHeight="auto"
          buttonText={{ today: "Hoy", month: "Mes", week: "Semana", day: "Día" }}
          slotMinTime="07:00:00"
          slotMaxTime="20:00:00"
        />
      </div>

      {showForm && (
        <Modal title={`${editTurnoId ? "Editar" : "Nuevo"} turno — ${formatFechaCorta(selectedDate)}`} onClose={() => { setShowForm(false); resetForm(); }} size="lg">
          <StepHeader step={step} labels={stepLabels} onStepClick={(s) => {
            if (s < step) {
              if (s === 0) setNuevoTurno({ ...nuevoTurno, paciente_id: 0, especialista_id: 0, especialidad_id: 0 });
              if (s === 1 && esSecretario) setNuevoTurno({ ...nuevoTurno, especialista_id: 0, especialidad_id: 0 });
              if (s === 1 && !esSecretario) setNuevoTurno({ ...nuevoTurno, especialidad_id: 0, especialista_id: 0 });
              if (s === 2) setNuevoTurno({ ...nuevoTurno, especialidad_id: 0 });
            }
          }} />

          <TurnoStepContent
            step={step}
            esSecretario={esSecretario}
            unaSolEspecialidad={!!unaSolEspecialidad}
            especialistaUnico={especialistaUnico}
            misEspecialistas={misEspecialistas || []}
            especialidades={especialidades || []}
            especialidadesDisponibles={especialidadesDisponibles}
            especialistas={especialistas || []}
            obrasSociales={obrasSociales || []}
            pacientes={pacientes || []}
            selectedDate={selectedDate}
            nuevoTurno={nuevoTurno}
            setNuevoTurno={setNuevoTurno}
            editTurnoId={editTurnoId}
            handleSubmit={handleSubmit}
            createMutation={createMutation}
            updateMutation={updateMutation}
            onClose={() => { setShowForm(false); resetForm(); }}
          />
        </Modal>
      )}

      {usuario?.rol === "ESPECIALISTA" && miPerfil && (
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Control de turnos</h3>
              <p className="text-sm text-slate-500 mt-1">Llamá al siguiente paciente. El anterior se marca como atendido automáticamente y se abre su historia clínica.</p>
            </div>
            <button onClick={() => {
              Swal.fire({
                title: "Llamar siguiente paciente",
                text: "El paciente actual se marcará como atendido",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Sí, llamar",
                cancelButtonText: "Cancelar",
                confirmButtonColor: "#4f46e5",
              }).then((r) => {
                if (r.isConfirmed) {
                  api.post(`/turnos/llamar-siguiente/${miPerfil.id}`)
                    .then((res) => {
                      queryClient.invalidateQueries({ queryKey: ["turnos"] });
                      const paciente = res.data.data?.paciente;
                      if (paciente) navigate(`/historia-clinica?pacienteId=${paciente.id}`);
                    })
                    .catch((err) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No hay pacientes en espera" }));
                }
              });
            }}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition text-base font-semibold cursor-pointer">
              Llamar siguiente paciente
            </button>
          </div>
        </div>
      )}

      {usuario?.rol !== "ESPECIALISTA" && (
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Próximos turnos</h3>
          {(usuario?.rol === "ADMIN" || esSecretario) && (
            <button onClick={() => setShowList(true)}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
              Ver todos los turnos →
            </button>
          )}
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Paciente</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Especialista</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Fecha/Hora</th><th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {proximos.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium">{t.paciente.apellido}, {t.paciente.nombre}</span>
                      {t.origen === "whatsapp" && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-700">WA</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">Dr/a. {t.especialista.apellido}</td>
                  <td className="px-4 py-3">{formatFecha(t.fecha_hora)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      t.estado === "confirmado" ? "bg-green-100 text-green-700" :
                      t.estado === "pendiente" ? "bg-yellow-100 text-yellow-700" :
                      "bg-red-100 text-red-700"
                    }`}>{t.estado === "confirmado" ? "presente" : t.estado}</span>
                  </td>
                </tr>
              ))}
              {proximos.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">Sin turnos próximos</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {showList && <TurnosListModal onClose={() => setShowList(false)} />}

      {detalleTurno && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setDetalleTurno(null)}>
          <div className="bg-white rounded-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Detalle del turno</h3>
              <button onClick={() => setDetalleTurno(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer p-1 rounded hover:bg-gray-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Paciente</span><span className="font-medium">{detalleTurno.paciente.apellido}, {detalleTurno.paciente.nombre}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">DNI</span><span className="font-medium">{detalleTurno.paciente.dni}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Fecha y hora</span><span className="font-medium">{formatFecha(detalleTurno.fecha_hora)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Obra social</span><span className="font-medium">{detalleTurno.obra_social?.nombre || "Sin obra social"}</span></div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Estado</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  detalleTurno.estado === "confirmado" ? "bg-emerald-50 text-emerald-700" :
                  detalleTurno.estado === "pendiente" ? "bg-amber-50 text-amber-700" :
                  detalleTurno.estado === "atendido" ? "bg-blue-50 text-blue-700" :
                  "bg-slate-100 text-slate-500"
                }`}>{detalleTurno.estado === "confirmado" ? "presente" : detalleTurno.estado}</span>
              </div>
            </div>
            {usuario?.rol === "ESPECIALISTA" && (
              <div className="mt-4 space-y-2">
                <button onClick={() => { setDetalleTurno(null); navigate(`/historia-clinica?pacienteId=${detalleTurno.paciente.id}`); }}
                  className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-medium cursor-pointer">
                  Ver Historia Clínica
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SlotsSelector({ especialistaId, especialidadId, fecha, selected, onSelect }: {
  especialistaId: number; especialidadId: number; fecha: string; selected: string; onSelect: (h: string) => void;
}) {
  const { data: slots, isLoading } = useQuery({
    queryKey: ["slots-disponibles", especialistaId, especialidadId, fecha],
    queryFn: async () => {
      if (!especialistaId || !especialidadId || !fecha) return [];
      const r = await api.get("/especialista-horarios/disponibilidad", {
        params: { especialista_id: especialistaId, especialidad_id: especialidadId, fecha },
      });
      return r.data.data as string[];
    },
    enabled: !!especialistaId && !!especialidadId && !!fecha,
  });

  if (isLoading) return <p className="text-sm text-slate-400">Cargando horarios...</p>;
  if (!slots || slots.length === 0) return <p className="text-sm text-amber-500">No hay horarios disponibles para esta fecha. El especialista no atiende esta especialidad ese día.</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {slots.map((s) => (
        <button key={s} type="button" onClick={() => onSelect(s)}
          className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition cursor-pointer ${
            selected === s ? "bg-blue-600 text-white border-blue-600" : "border-slate-200 hover:border-blue-300 text-slate-700"
          }`}>
          {s}
        </button>
      ))}
    </div>
  );
}

interface TurnoStepProps {
  step: number; esSecretario: boolean; unaSolEspecialidad: boolean;
  especialistaUnico: EspecialistaSimple | null;
  misEspecialistas: EspecialistaSimple[]; especialidades: Especialidad[];
  especialidadesDisponibles: Especialidad[]; especialistas: Especialista[];
  obrasSociales: ObraSocial[]; pacientes: Paciente[]; selectedDate: string;
  nuevoTurno: { paciente_id: number; especialidad_id: number; especialista_id: number; obra_social_id: number | null; fecha_hora: string; hora: string; importe: string; observaciones: string };
  setNuevoTurno: (fn: (prev: { paciente_id: number; especialidad_id: number; especialista_id: number; obra_social_id: number | null; fecha_hora: string; hora: string; importe: string; observaciones: string }) => { paciente_id: number; especialidad_id: number; especialista_id: number; obra_social_id: number | null; fecha_hora: string; hora: string; importe: string; observaciones: string }) => void;
  editTurnoId: number | null; handleSubmit: () => void;
  createMutation: { isPending: boolean }; updateMutation: { isPending: boolean };
  onClose: () => void;
}

function TurnoStepContent({ step, esSecretario, unaSolEspecialidad, especialistaUnico, misEspecialistas, especialidades, especialidadesDisponibles, especialistas, obrasSociales, pacientes, selectedDate, nuevoTurno, setNuevoTurno, editTurnoId, handleSubmit, createMutation, updateMutation, onClose }: TurnoStepProps) {
  const espSel = esSecretario
    ? (misEspecialistas.find((e) => e.id === nuevoTurno.especialista_id) || especialistaUnico)
    : especialistas.find((e) => e.id === nuevoTurno.especialista_id);

  return (
    <div className="space-y-4 min-h-50px">
      {step === 0 && (
        <StepPaciente pacientes={pacientes} selectedId={nuevoTurno.paciente_id}
          onSelect={(id) => setNuevoTurno((prev) => ({ ...prev, paciente_id: id, especialista_id: unaSolEspecialidad ? prev.especialista_id : 0, especialidad_id: unaSolEspecialidad ? prev.especialidad_id : 0 }))} />
      )}

      {step === 1 && esSecretario && !unaSolEspecialidad && (
        <div>
          <label className="block text-sm font-medium mb-2">Seleccionar especialista</label>
          <div className="grid grid-cols-1 max-h-60 overflow-y-auto gap-1">
            {misEspecialistas.map((esp) => (
              <button key={esp.id} type="button" onClick={() => setNuevoTurno((prev) => ({ ...prev, especialista_id: esp.id, especialidad_id: 0 }))}
                className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${nuevoTurno.especialista_id === esp.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}>
                Dr/a. {esp.apellido}, {esp.nombre}
                <span className="text-xs text-slate-400 ml-2">({esp.especialidades.map((e) => e.nombre).join(", ")})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && !esSecretario && (
        <div>
          <label className="block text-sm font-medium mb-2">Seleccionar especialidad</label>
          <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
            {especialidades.map((e) => (
              <button key={e.id} type="button" onClick={() => setNuevoTurno((prev) => ({ ...prev, especialidad_id: e.id, especialista_id: 0 }))}
                className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${nuevoTurno.especialidad_id === e.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}>
                {e.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && esSecretario && (
        <div>
          <label className="block text-sm font-medium mb-2">Seleccionar especialidad</label>
          <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
            {especialidadesDisponibles.map((e) => (
              <button key={e.id} type="button" onClick={() => {
                let imp = nuevoTurno.importe;
                if (espSel?.especialidad_precios) {
                  const precio = espSel.especialidad_precios.find((p) => p.especialidad_id === e.id && (p.obra_social_id || null) === (nuevoTurno.obra_social_id || null));
                  if (precio) imp = String(precio.importe);
                }
                setNuevoTurno((prev) => ({ ...prev, especialidad_id: e.id, importe: imp }));
              }}
                className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${nuevoTurno.especialidad_id === e.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}>
                {e.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && !esSecretario && (
        <div>
          <label className="block text-sm font-medium mb-2">Seleccionar especialista</label>
          <div className="grid grid-cols-1 max-h-60 overflow-y-auto gap-1">
            {especialistas.filter((esp) => esp.especialidad?.id === nuevoTurno.especialidad_id).map((esp) => (
              <button key={esp.id} type="button" onClick={() => setNuevoTurno((prev) => ({ ...prev, especialista_id: esp.id }))}
                className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${nuevoTurno.especialista_id === esp.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}>
                Dr/a. {esp.apellido}, {esp.nombre}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <div className="bg-slate-50 p-3 rounded-lg text-sm space-y-1">
            <p><strong>Paciente:</strong> {pacientes.find((p) => p.id === nuevoTurno.paciente_id)?.apellido}, {pacientes.find((p) => p.id === nuevoTurno.paciente_id)?.nombre}</p>
            <p><strong>Especialidad:</strong> {especialidadesDisponibles.find((e) => e.id === nuevoTurno.especialidad_id)?.nombre || especialistaUnico?.especialidades?.find((e) => e.id === nuevoTurno.especialidad_id)?.nombre}</p>
            <p><strong>Especialista:</strong> Dr/a. {espSel?.apellido}</p>
            <p><strong>Fecha:</strong> {formatFechaCorta(selectedDate)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Horario disponible *</label>
            <SlotsSelector especialistaId={nuevoTurno.especialista_id} especialidadId={nuevoTurno.especialidad_id} fecha={selectedDate}
              selected={nuevoTurno.hora} onSelect={(h) => setNuevoTurno((prev) => ({ ...prev, hora: h }))} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Obra social</label>
              <select value={nuevoTurno.obra_social_id || ""} onChange={(e) => {
                const osId = e.target.value ? Number(e.target.value) : null;
                let imp = nuevoTurno.importe;
                if (espSel?.especialidad_precios) {
                  const precio = espSel.especialidad_precios.find((p) => p.especialidad_id === nuevoTurno.especialidad_id && (p.obra_social_id || null) === osId);
                  if (precio) imp = String(precio.importe);
                }
                setNuevoTurno((prev) => ({ ...prev, obra_social_id: osId, importe: imp }));
              }}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">Sin obra social</option>
                {obrasSociales.filter((os) => !espSel || espSel.especialista_obras_sociales?.some((eos) => eos.obra_social.id === os.id))
                  .map((os) => <option key={os.id} value={os.id}>{os.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Importe ($)</label>
              <input type="text" value={nuevoTurno.importe ? `$${nuevoTurno.importe}` : "—"}
                readOnly
                className="w-full border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-600 text-sm cursor-not-allowed" />
              {!nuevoTurno.importe && <p className="text-xs text-amber-500 mt-1">Sin precio configurado - Configurar en Mi Perfil</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Observaciones</label>
            <textarea value={nuevoTurno.observaciones} onChange={(e) => setNuevoTurno((prev) => ({ ...prev, observaciones: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={2} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
            <button type="button" onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">
              {createMutation.isPending || updateMutation.isPending ? "Guardando..." : editTurnoId ? "Actualizar turno" : "Guardar turno"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepPaciente({ pacientes, selectedId, onSelect }: { pacientes: Paciente[]; selectedId: number; onSelect: (id: number) => void }) {
  const [busqueda, setBusqueda] = useState("");

  const filtrados = pacientes.filter((p) => {
    if (!busqueda) return true;
    const q = busqueda.toLowerCase();
    return (
      p.apellido.toLowerCase().includes(q) ||
      p.nombre.toLowerCase().includes(q) ||
      p.dni.includes(q)
    );
  });

  return (
    <div>
      <label className="block text-sm font-medium mb-2">Seleccionar paciente</label>
      <input
        type="text"
        placeholder="Buscar por apellido, nombre o DNI..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 mb-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
        autoFocus
      />
      <div className="grid grid-cols-1 max-h-48 overflow-y-auto gap-1">
        {filtrados.map((p) => (
          <button key={p.id} type="button" onClick={() => onSelect(p.id)}
            className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${selectedId === p.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}>
            {p.apellido}, {p.nombre} <span className="text-gray-400 text-xs ml-1">({p.dni})</span>
          </button>
        ))}
        {filtrados.length === 0 && <p className="text-sm text-gray-400 py-2 text-center">Sin resultados</p>}
      </div>
    </div>
  );
}

function TurnosListModal({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState(1);
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroOrigen, setFiltroOrigen] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("hoy");
  const limit = 15;
  const queryClient = useQueryClient();

  const getFechaLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const { data, isLoading } = useQuery({
    queryKey: ["turnos-paginados", page, filtroEstado, filtroFecha, filtroOrigen],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, limit };
      if (filtroEstado !== "todos") params.estado = filtroEstado;
      if (filtroOrigen) params.origen = filtroOrigen;
      if (filtroFecha === "hoy") params.desde = getFechaLocal(new Date());
      else if (filtroFecha === "semana") {
        const d = new Date();
        d.setDate(d.getDate() - d.getDay() + 1);
        params.desde = getFechaLocal(d);
        const f = new Date(d);
        f.setDate(f.getDate() + 6);
        params.hasta = getFechaLocal(f);
      }
      const r = await api.get("/turnos", { params });
      return { data: r.data.data as Turno[], total: r.data.meta.total as number, page: r.data.meta.page as number };
    },
  });

  const doAction = (id: number, estado: string, msg: string) => {
    api.put(`/turnos/${id}`, { estado })
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["turnos-paginados"] });
        queryClient.invalidateQueries({ queryKey: ["turnos"] });
        Swal.fire({ icon: "success", title: msg, timer: 1500, showConfirmButton: false });
      })
      .catch(() => Swal.fire({ icon: "error", title: "Error", text: "No se pudo actualizar el turno" }));
  };

  const totalPages = data ? Math.ceil(data.total / limit) : 1;
  const tabs = [
    { key: "todos", label: "Todos", color: "text-slate-600 border-b-2 border-slate-400" },
    { key: "pendiente", label: "Pendientes", color: "text-amber-600 border-b-2 border-amber-500" },
    { key: "confirmado", label: "Presentes", color: "text-emerald-600 border-b-2 border-emerald-500" },
    { key: "llamando", label: "Llamando", color: "text-orange-600 border-b-2 border-orange-500" },
    { key: "en_curso", label: "En curso", color: "text-blue-600 border-b-2 border-blue-500" },
    { key: "atendido", label: "Atendidos", color: "text-purple-600 border-b-2 border-purple-500" },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-5 pb-0">
          <h3 className="text-xl font-bold">Turnos</h3>
          <div className="flex items-center gap-3">
            <select value={filtroOrigen} onChange={(e) => { setFiltroOrigen(e.target.value); setPage(1); }}
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer">
              <option value="">Todos</option>
              <option value="manual">Manual</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
            <select value={filtroFecha} onChange={(e) => { setFiltroFecha(e.target.value); setPage(1); }}
              className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer">
              <option value="hoy">Hoy</option>
              <option value="semana">Esta semana</option>
              <option value="todos">Todas las fechas</option>
            </select>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700 cursor-pointer p-1 rounded hover:bg-gray-100">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-0 px-6 border-b border-slate-200">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => { setFiltroEstado(tab.key); setPage(1); }}
              className={`px-4 py-2.5 text-sm font-medium transition cursor-pointer ${
                filtroEstado === tab.key ? tab.color : "text-slate-400 hover:text-slate-600 border-b-2 border-transparent"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading ? <p className="text-gray-500 text-center py-8">Cargando...</p> : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-2 text-xs font-semibold text-slate-500 uppercase">Paciente</th>
                  <th className="pb-2 text-xs font-semibold text-slate-500 uppercase">Especialista</th>
                  <th className="pb-2 text-xs font-semibold text-slate-500 uppercase">Fecha/Hora</th>
                  <th className="pb-2 text-xs font-semibold text-slate-500 uppercase">Estado</th>
                  <th className="pb-2 text-xs font-semibold text-slate-500 uppercase text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(data?.data || []).map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-sm whitespace-nowrap">{t.paciente.apellido}, {t.paciente.nombre}</span>
                          {t.origen === "whatsapp" && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-700">WA</span>}
                        </div>
                      </td>
                    <td className="py-2.5 text-sm text-slate-600 whitespace-nowrap">Dr/a. {t.especialista.apellido}</td>
                    <td className="py-2.5 text-sm text-slate-600 whitespace-nowrap">{formatFecha(t.fecha_hora)}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        t.estado === "confirmado" ? "bg-emerald-50 text-emerald-700" :
                        t.estado === "pendiente" ? "bg-amber-50 text-amber-700" :
                        t.estado === "llamando" ? "bg-orange-50 text-orange-700" :
                        t.estado === "en_curso" ? "bg-blue-50 text-blue-700" :
                        t.estado === "atendido" ? "bg-purple-50 text-purple-700" :
                        "bg-slate-100 text-slate-500"
                      }`}>{t.estado === "confirmado" ? "presente" : t.estado}</span>
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="flex gap-1 justify-end">
                        {t.estado === "pendiente" && (
                          <>
                            <button onClick={() => doAction(t.id, "confirmado", "Presente")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                              Confirmar
                            </button>
                            <button onClick={() => doAction(t.id, "cancelado", "Cancelado")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 border border-red-200 transition cursor-pointer">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                              Cancelar
                            </button>
                          </>
                        )}
                        {t.estado === "confirmado" && (
                          <button onClick={() => doAction(t.id, "cancelado", "Cancelado")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 border border-red-200 transition cursor-pointer">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                            Cancelar
                          </button>
                        )}
                        {t.estado === "atendido" && <span className="text-xs text-slate-400">Finalizado</span>}
                        {t.estado === "cancelado" && <span className="text-xs text-slate-400">Cancelado</span>}
                      </div>
                    </td>
                  </tr>
                ))}
                {(!data?.data || data.data.length === 0) && (
                  <tr><td colSpan={5} className="py-12 text-center text-slate-400">No hay turnos para este filtro</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200">
            <span className="text-sm text-slate-400">{data?.total || 0} turnos — Página {page} de {totalPages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                Anterior
              </button>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
