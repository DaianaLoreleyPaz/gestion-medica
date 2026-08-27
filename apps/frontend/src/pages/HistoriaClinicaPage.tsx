import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { apiBaseUrl } from "../lib/axios";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { Modal, StepHeader } from "../components/Modal";
import { IconPlus } from "../components/Icon";
import { useAuth } from "../context/AuthContext";

interface Paciente { id: number; apellido: string; nombre: string; dni?: string }
interface Especialista { id: number; apellido: string; nombre: string }
interface HistoriaClinicaEntry {
  id: number; created_at: string; tipo: string;
  descripcion?: string; diagnostico?: string; observaciones?: string; tratamiento?: string;
  archivos_medicos: { id: number; nombre_original: string; nombre_archivo: string; tipo: string }[];
  especialista: Especialista | null;
}

export default function HistoriaClinicaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pacienteIdParam = searchParams.get("pacienteId");
  const { usuario } = useAuth();
  const [busqueda, setBusqueda] = useState("");
  const [selectedPaciente, setSelectedPaciente] = useState<Paciente | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [verDetalle, setVerDetalle] = useState<HistoriaClinicaEntry | null>(null);
  const [pagePacientes, setPagePacientes] = useState(1);
  const [pageHC, setPageHC] = useState(1);
  const LIMIT = 10;

  const { data: pacientesData } = useQuery({
    queryKey: ["pacientes", busqueda, pagePacientes],
    queryFn: async () => {
      const params: Record<string, string | number> = { page: pagePacientes, limit: LIMIT };
      if (busqueda) params.busqueda = busqueda;
      const r = await api.get("/pacientes", { params });
      return { data: r.data.data as Paciente[], total: r.data.meta.total as number };
    },
  });

  const pacientes = pacientesData?.data || [];
  const totalPacientes = pacientesData?.total || 0;
  const totalPagesPacientes = Math.ceil(totalPacientes / LIMIT);

  const qcHC = useQueryClient();

  const { data: turnos } = useQuery({
    queryKey: ["turnos"],
    queryFn: async () => { const r = await api.get("/turnos"); return r.data.data as { paciente: Paciente }[]; },
    enabled: usuario?.rol === "ESPECIALISTA",
  });

  const { data: miPerfil } = useQuery({
    queryKey: ["mi-perfil-especialista"],
    queryFn: async () => { const r = await api.get("/especialistas/mi-perfil"); return r.data.data as { id: number }; },
    enabled: usuario?.rol === "ESPECIALISTA",
  });

  const { data: siguientePaciente } = useQuery({
    queryKey: ["siguiente-paciente", miPerfil?.id],
    queryFn: async () => {
      const r = await api.get("/turnos", { params: { estado: "confirmado", limit: "1" } });
      const result = r.data.data as { data: { id: number; paciente: Paciente }[] };
      return result.data?.[0]?.paciente || null;
    },
    enabled: usuario?.rol === "ESPECIALISTA" && !!miPerfil?.id,
    refetchInterval: 10_000,
  });

  const { data: pacienteActual } = useQuery({
    queryKey: ["paciente-actual", miPerfil?.id],
    queryFn: async () => {
      const r = await api.get("/turnos", { params: { estado: "en_curso", limit: "1" } });
      const result = r.data.data as { data: { id: number; paciente: Paciente }[] };
      return result.data?.[0]?.paciente || null;
    },
    enabled: usuario?.rol === "ESPECIALISTA" && !!miPerfil?.id,
    refetchInterval: 10_000,
  });

  const llamarMut = useMutation({
    mutationFn: () => api.post(`/turnos/llamar-siguiente/${miPerfil!.id}`),
    onSuccess: (res) => {
      const p = res.data.data?.paciente;
      if (p) { qcHC.invalidateQueries({ queryKey: ["turnos"] }); qcHC.invalidateQueries({ queryKey: ["siguiente-paciente"] }); qcHC.invalidateQueries({ queryKey: ["paciente-actual"] }); setSearchParams({ pacienteId: String(p.id) }); }
    },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No hay pacientes en espera" }),
  });

  const llamarAnteriorMut = useMutation({
    mutationFn: () => api.post(`/turnos/llamar-anterior/${miPerfil!.id}`),
    onSuccess: (res) => {
      const p = res.data.data?.paciente;
      if (p) { qcHC.invalidateQueries({ queryKey: ["turnos"] }); qcHC.invalidateQueries({ queryKey: ["siguiente-paciente"] }); qcHC.invalidateQueries({ queryKey: ["paciente-actual"] }); setSearchParams({ pacienteId: String(p.id) }); Swal.fire({ icon: "success", title: "Paciente anterior restaurado", timer: 1500, showConfirmButton: false }); }
    },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No hay paciente anterior" }),
  });

  const pacientesFiltrados = (() => {
    if (usuario?.rol === "ESPECIALISTA" && turnos) {
      const ids = new Set(turnos.map((t) => t.paciente.id));
      return pacientes.filter((p) => ids.has(p.id));
    }
    return pacientes;
  })();

  const { data: hcData } = useQuery({
    queryKey: ["historia-clinica", selectedPaciente?.id, pageHC],
    queryFn: async () => {
      const r = await api.get(`/historia-clinica?paciente_id=${selectedPaciente!.id}&page=${pageHC}&limit=${LIMIT}`);
      return { data: r.data.data as HistoriaClinicaEntry[], total: r.data.meta.total as number };
    },
    enabled: !!selectedPaciente,
  });

  const entries = hcData?.data || [];
  const totalHC = hcData?.total || 0;
  const totalPagesHC = Math.ceil(totalHC / LIMIT);

  useEffect(() => {
    if (pacienteIdParam) {
      const found = (pacientesFiltrados.length ? pacientesFiltrados : pacientes).find((p) => p.id === Number(pacienteIdParam));
      if (found) { setSelectedPaciente(found); setPageHC(1); }
    }
  }, [pacienteIdParam]);

  const filtered = pacientesFiltrados.filter((p) => `${p.apellido} ${p.nombre}`.toLowerCase().includes(busqueda.toLowerCase()));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-1">
        <h2 className="text-lg font-bold mb-3">Pacientes</h2>
        <input type="text" placeholder="Buscar paciente..." value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagePacientes(1); }}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-blue-500 outline-none" />
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 max-h-[55vh] overflow-y-auto">
          {filtered?.map((p) => (
            <button key={p.id} type="button" onClick={() => { setSelectedPaciente(p); setPageHC(1); }}
              className={`w-full text-left px-4 py-3 border-b border-slate-100 text-sm transition cursor-pointer ${selectedPaciente?.id === p.id ? "bg-blue-50 text-blue-700 font-medium" : "hover:bg-slate-50"}`}>
              <div>{p.apellido}, {p.nombre}</div>
              {p.dni && <div className="text-xs text-slate-400 mt-0.5">DNI: {p.dni}</div>}
            </button>
          ))}
          {filtered?.length === 0 && <p className="p-4 text-sm text-slate-400">Sin resultados</p>}
        </div>
        {totalPagesPacientes > 1 && (
          <div className="flex items-center justify-between mt-2 text-xs text-slate-400">
            <span>{totalPacientes} pacientes</span>
            <div className="flex gap-1">
              <button disabled={pagePacientes <= 1} onClick={() => setPagePacientes((p) => p - 1)}
                className="px-2 py-1 border rounded hover:bg-slate-50 disabled:opacity-40 cursor-pointer">←</button>
              <span>{pagePacientes}/{totalPagesPacientes}</span>
              <button disabled={pagePacientes >= totalPagesPacientes} onClick={() => setPagePacientes((p) => p + 1)}
                className="px-2 py-1 border rounded hover:bg-slate-50 disabled:opacity-40 cursor-pointer">→</button>
            </div>
          </div>
        )}
      </div>

          <div className="md:col-span-2">
        {selectedPaciente ? (
          <>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800">{selectedPaciente.apellido}, {selectedPaciente.nombre}</h2>
                {selectedPaciente.dni && <p className="text-sm text-slate-400">DNI: {selectedPaciente.dni}</p>}
              </div>
              {usuario?.rol === "ESPECIALISTA" && miPerfil && (siguientePaciente || pacienteActual) && (
                <div className="flex items-center gap-3">
                  {pacienteActual && (
                    <button onClick={() => llamarAnteriorMut.mutate()} disabled={llamarAnteriorMut.isPending}
                      className="bg-amber-500 text-white px-4 py-2 rounded-xl hover:bg-amber-600 transition text-sm font-semibold cursor-pointer disabled:opacity-50">
                      {llamarAnteriorMut.isPending ? "Restaurando..." : "Volver a llamar"}
                    </button>
                  )}
                  {siguientePaciente && (
                    <>
                      <span className="text-sm text-slate-500">
                        Siguiente: <span className="font-medium text-slate-700">{siguientePaciente.apellido}, {siguientePaciente.nombre}</span>
                      </span>
                      <button onClick={() => {
                        Swal.fire({
                          title: "Llamar siguiente paciente",
                          text: `¿Llamar a ${siguientePaciente.apellido}, ${siguientePaciente.nombre}?`,
                          icon: "question",
                          showCancelButton: true,
                          confirmButtonText: "Sí, llamar",
                          cancelButtonText: "Cancelar",
                          confirmButtonColor: "#4f46e5",
                        }).then((r) => { if (r.isConfirmed) llamarMut.mutate(); });
                      }} disabled={llamarMut.isPending}
                        className="bg-indigo-600 text-white px-5 py-2 rounded-xl hover:bg-indigo-700 transition text-sm font-semibold cursor-pointer disabled:opacity-50">
                        {llamarMut.isPending ? "Llamando..." : "+ Llamar siguiente"}
                      </button>
                    </>
                  )}
                </div>
              )}
              <button onClick={() => setShowForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 text-sm cursor-pointer">
                <IconPlus /> Nueva entrada
              </button>
            </div>
            {showForm && <HistoriaForm pacienteId={selectedPaciente.id} onClose={() => { setShowForm(false); setPageHC(1); }} />}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Fecha</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Tipo</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Diagnóstico</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Especialista</th>
                    <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Archivos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {entries.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setVerDetalle(e)}>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{new Date(e.created_at).toLocaleDateString("es-AR")}</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">{e.tipo}</span></td>
                      <td className="px-4 py-3 text-sm max-w-xs truncate" title={e.diagnostico || e.descripcion || ""}>{e.diagnostico || e.descripcion || "-"}</td>
                      <td className="px-4 py-3 text-sm">{e.especialista ? `Dr/a. ${e.especialista.apellido}` : "-"}</td>
                      <td className="px-4 py-3">{e.archivos_medicos?.length > 0 ? <span className="text-blue-600 text-sm">📎 {e.archivos_medicos.length}</span> : <span className="text-gray-400 text-sm">-</span>}</td>
                    </tr>
                  ))}
                  {entries.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Sin entradas</td></tr>}
                </tbody>
              </table>
            </div>
            {totalPagesHC > 1 && (
              <div className="flex items-center justify-between mt-3 text-sm text-slate-400">
                <span>{totalHC} entradas — Página {pageHC} de {totalPagesHC}</span>
                <div className="flex gap-2">
                  <button disabled={pageHC <= 1} onClick={() => setPageHC((p) => p - 1)}
                    className="px-3 py-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer">← Anterior</button>
                  <button disabled={pageHC >= totalPagesHC} onClick={() => setPageHC((p) => p + 1)}
                    className="px-3 py-1 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer">Siguiente →</button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-64 bg-white rounded-xl border border-slate-200">
            <p className="text-slate-400">Seleccione un paciente para ver su historia clínica</p>
          </div>
        )}
      </div>

      {verDetalle && (
        <DetalleHCModal entry={verDetalle} onClose={() => setVerDetalle(null)} />
      )}
    </div>
  );
}

function DetalleHCModal({ entry, onClose }: { entry: HistoriaClinicaEntry; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const hasArchivos = entry.archivos_medicos?.length > 0;
  const labels = ["Resumen", "Consulta", "Tratamiento", "Notas"];
  if (hasArchivos) labels.push("Archivos");

  return (
    <Modal title="Detalle de entrada" onClose={onClose} size="lg">
      <StepHeader step={step} labels={labels} onStepClick={setStep} />

      <div className="min-h-[200px]">
        {step === 0 && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500">Fecha</span>
              <span className="font-medium">{new Date(entry.created_at).toLocaleDateString("es-AR", { dateStyle: "long" })}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500">Tipo de visita</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">{entry.tipo}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-slate-500">Especialista</span>
              <span className="font-medium">{entry.especialista ? `Dr/a. ${entry.especialista.apellido}` : "-"}</span>
            </div>
            {entry.descripcion && (
              <div>
                <span className="text-slate-500 text-xs uppercase font-semibold tracking-wide">Motivo / Descripción</span>
                <p className="mt-1 whitespace-pre-wrap bg-slate-50 p-3 rounded-lg">{entry.descripcion}</p>
              </div>
            )}
            {entry.diagnostico && (
              <div>
                <span className="text-slate-500 text-xs uppercase font-semibold tracking-wide">Diagnóstico</span>
                <p className="mt-1 whitespace-pre-wrap bg-blue-50 p-3 rounded-lg text-blue-900">{entry.diagnostico}</p>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="text-sm">
            {entry.diagnostico ? (
              <div>
                <span className="text-slate-500 text-xs uppercase font-semibold tracking-wide">Diagnóstico completo</span>
                <p className="mt-1 whitespace-pre-wrap bg-blue-50 p-3 rounded-lg text-blue-900">{entry.diagnostico}</p>
              </div>
            ) : (
              <p className="text-slate-400 text-center py-8">Sin diagnóstico registrado</p>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="text-sm">
            {entry.tratamiento ? (
              <div>
                <span className="text-slate-500 text-xs uppercase font-semibold tracking-wide">Tratamiento / Medicación</span>
                <p className="mt-1 whitespace-pre-wrap bg-green-50 p-3 rounded-lg text-green-900">{entry.tratamiento}</p>
              </div>
            ) : (
              <p className="text-slate-400 text-center py-8">Sin tratamiento registrado</p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="text-sm">
            {entry.observaciones ? (
              <div>
                <span className="text-slate-500 text-xs uppercase font-semibold tracking-wide">Estudios / Cirugías / Notas</span>
                <p className="mt-1 whitespace-pre-wrap bg-amber-50 p-3 rounded-lg text-amber-900">{entry.observaciones}</p>
              </div>
            ) : (
              <p className="text-slate-400 text-center py-8">Sin notas registradas</p>
            )}
          </div>
        )}

        {step === 4 && hasArchivos && (
          <div className="text-sm">
            <span className="text-slate-500 text-xs uppercase font-semibold tracking-wide">Archivos adjuntos ({entry.archivos_medicos.length})</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {entry.archivos_medicos.map((arc) => {
                const url = `${apiBaseUrl}/uploads/${arc.nombre_archivo}`;
                const esImagen = arc.tipo.startsWith("image/");
                const esPdf = arc.tipo === "application/pdf";
                const esVideo = arc.tipo.startsWith("video/");
                const esDoc = arc.tipo.includes("word") || arc.tipo.includes("document");
                return (
                  <a key={arc.id} href={url} target="_blank" rel="noopener noreferrer"
                    className="group relative flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md transition-all cursor-pointer">
                    {esImagen ? (
                      <div className="w-full aspect-square rounded-lg overflow-hidden bg-slate-100">
                        <img src={url} alt={arc.nombre_original} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      </div>
                    ) : esPdf ? (
                      <div className="w-full aspect-square rounded-lg bg-red-50 flex items-center justify-center">
                        <svg className="w-10 h-10 text-red-500" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/></svg>
                      </div>
                    ) : esVideo ? (
                      <div className="w-full aspect-square rounded-lg bg-purple-50 flex items-center justify-center">
                        <svg className="w-10 h-10 text-purple-500" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
                      </div>
                    ) : esDoc ? (
                      <div className="w-full aspect-square rounded-lg bg-blue-50 flex items-center justify-center">
                        <svg className="w-10 h-10 text-blue-500" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                      </div>
                    ) : (
                      <div className="w-full aspect-square rounded-lg bg-slate-50 flex items-center justify-center">
                        <svg className="w-10 h-10 text-slate-400" viewBox="0 0 24 24" fill="currentColor"><path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/></svg>
                      </div>
                    )}
                    <span className="text-[11px] text-slate-500 text-center leading-tight line-clamp-2 max-w-full">{arc.nombre_original}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function HistoriaForm({ pacienteId, onClose }: { pacienteId: number; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    tipo: "consulta",
    descripcion: "",
    diagnostico: "",
    tratamiento: "",
    observaciones: "",
    archivos: [] as File[],
  });
  const queryClient = useQueryClient();

  const stepLabels = ["Tipo", "Consulta", "Tratamiento", "Notas", "Archivos"];

  const mutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("paciente_id", String(pacienteId));
      fd.append("tipo", form.tipo);
      if (form.descripcion) fd.append("descripcion", form.descripcion);
      if (form.diagnostico) fd.append("diagnostico", form.diagnostico);
      if (form.tratamiento) fd.append("tratamiento", form.tratamiento);
      if (form.observaciones) fd.append("observaciones", form.observaciones);
      form.archivos.forEach((f) => fd.append("archivos", f));
      await api.post("/historia-clinica", fd);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["historia-clinica"] }); onClose(); Swal.fire({ icon: "success", title: "Entrada guardada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo guardar la entrada" });
    },
  });

  return (
    <Modal title="Nueva entrada de historia clínica" onClose={onClose} size="lg">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <div className="flex items-center gap-2 text-sm">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                i === step ? "bg-blue-600 text-white" : i < step ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
              }`}>{i < step ? "✓" : i + 1}</div>
              <span className={`${i === step ? "text-blue-600 font-medium" : "text-gray-500"}`}>{label}</span>
              {i < stepLabels.length - 1 && <span className="text-gray-300">›</span>}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Tipo de visita</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: "consulta", label: "Consulta", desc: "Evaluación general" },
                { val: "control", label: "Control", desc: "Seguimiento" },
                { val: "urgencia", label: "Urgencia", desc: "Atención urgente" },
                { val: "cirugia", label: "Cirugía", desc: "Procedimiento quirúrgico" },
              ].map((t) => (
                <button key={t.val} type="button" onClick={() => setForm({ ...form, tipo: t.val })}
                  className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${
                    form.tipo === t.val ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"
                  }`}>
                  <div className="font-medium">{t.label}</div>
                  <div className="text-xs text-slate-400">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Motivo / Descripción</label>
              <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={3}
                placeholder="Motivo de la consulta..." />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Diagnóstico</label>
              <textarea value={form.diagnostico} onChange={(e) => setForm({ ...form, diagnostico: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={3}
                placeholder="Diagnóstico del paciente..." />
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <label className="block text-sm font-medium mb-1">Medicación / Tratamiento indicado</label>
            <textarea value={form.tratamiento} onChange={(e) => setForm({ ...form, tratamiento: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={4}
              placeholder="Medicación recetada, indicaciones, dosis..." />
          </div>
        )}

        {step === 3 && (
          <div>
            <label className="block text-sm font-medium mb-1">Estudios / Cirugías / Notas</label>
            <textarea value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={4}
              placeholder={"Ej:\nRx de tórax\nLaboratorio completo\nCirugía de vesícula programada para el 15/06\nDerivar a cardiología"} />
          </div>
        )}

        {step === 4 && (
          <div>
            <label className="block text-sm font-medium mb-2">Archivos adjuntos (opcional)</label>
            <input type="file" multiple
              onChange={(e) => {
                const nuevos = Array.from(e.target.files || []);
                if (nuevos.length) {
                  setForm((prev) => ({ ...prev, archivos: [...prev.archivos, ...nuevos] }));
                }
                e.target.value = "";
              }}
              className="w-full text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            {form.archivos.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {form.archivos.map((f, i) => {
                  const esImg = f.type.startsWith("image/");
                  const esPdf = f.type === "application/pdf";
                  return (
                    <div key={i} className="relative flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50">
                      <span className="text-lg">{esImg ? "🖼️" : esPdf ? "📄" : "📎"}</span>
                      <span className="text-xs text-slate-600 truncate flex-1">{f.name}</span>
                      <button type="button" onClick={() => setForm((prev) => ({ ...prev, archivos: prev.archivos.filter((_, j) => j !== i) }))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 cursor-pointer">
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between pt-2 border-t border-slate-100">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">← Atrás</button>
          ) : <div />}
          {step < stepLabels.length - 1 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer">Siguiente →</button>
          ) : (
            <button type="button" onClick={() => mutation.mutate()} disabled={mutation.isPending}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm cursor-pointer">
              {mutation.isPending ? "Guardando..." : "✓ Guardar entrada"}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
