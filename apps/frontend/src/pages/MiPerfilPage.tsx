import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";

interface Perfil {
  id: number; nombre: string; apellido: string; matricula: string; telefono: string | null; email: string | null;
  especialista_especialidad: { especialidad: { id: number; nombre: string }; max_pacientes_por_dia: number | null }[];
  especialista_obras_sociales: { obra_social: { id: number; nombre: string }; plus_consulta: number }[];
  especialidad_precios: { especialidad_id: number; obra_social_id: number | null; importe: number; obra_social: { id: number; nombre: string } | null; especialidad: { id: number; nombre: string } }[];
}

interface MisEspecialista {
  id: number; nombre: string; apellido: string;
  especialidad: { id: number; nombre: string } | null;
  especialidades: { id: number; nombre: string }[];
  especialista_obras_sociales: { obra_social: { id: number; nombre: string }; plus_consulta: number }[];
  especialidad_precios: { especialidad_id: number; obra_social_id: number | null; importe: number; obra_social: { id: number; nombre: string } | null }[];
}

const tabs = [
  { key: "datos", label: "Datos personales" },
  { key: "especialidades", label: "Especialidades y OS" },
  { key: "horarios", label: "Horarios" },
  { key: "password", label: "Contraseña" },
];

export default function MiPerfilPage() {
  const { usuario } = useAuth();

  if (usuario?.rol === "SECRETARIO") return <PerfilSecretario />;
  return <PerfilEspecialista />;
}

function PerfilEspecialista() {
  const { data: perfil, isLoading } = useQuery({
    queryKey: ["mi-perfil"],
    queryFn: async () => { const r = await api.get("/especialistas/mi-perfil"); return r.data.data as Perfil | null; },
  });

  if (isLoading) return <p className="text-gray-500">Cargando...</p>;
  if (!perfil) return <RegistroEspecialista />;
  return <VerPerfilEspecialista perfil={perfil} />;
}

function PasoHeader({ step, items, onChange }: { step: string; items: { key: string; label: string }[]; onChange: (key: string) => void }) {
  const idx = items.findIndex((t) => t.key === step);
  return (
    <div className="flex items-center gap-2 text-sm mb-6 flex-wrap">
      {items.map((t, i) => (
        <div key={t.key} className="flex items-center gap-2 whitespace-nowrap">
          <button type="button" onClick={() => onChange(t.key)}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors cursor-pointer ${
              i === idx ? "bg-blue-600 text-white" : i < idx ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
            }`}>
            {i < idx ? "✓" : i + 1}
          </button>
          <span className={`${i === idx ? "text-blue-600 font-medium" : "text-gray-500"}`}>{t.label}</span>
          {i < items.length - 1 && <span className="text-gray-300">›</span>}
        </div>
      ))}
    </div>
  );
}

function VerPerfilEspecialista({ perfil }: { perfil: Perfil }) {
  const [tab, setTab] = useState("datos");

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Mi Perfil</h2>
      <PasoHeader step={tab} items={tabs} onChange={setTab} />

      {tab === "datos" && <DatosPersonales perfil={perfil} />}
      {tab === "especialidades" && <EspecialidadesOS perfil={perfil} />}
      {tab === "horarios" && <MisHorarios especialistaId={perfil.id} />}
      {tab === "password" && <CambiarPassword />}
    </div>
  );
}

function DatosPersonales({ perfil }: { perfil: Perfil }) {
  const { usuario } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nombre: perfil.nombre, apellido: perfil.apellido, telefono: perfil.telefono || "", email: perfil.email || "" });
  const qc = useQueryClient();

  const mut = useMutation({
    mutationFn: () => api.put("/especialistas/mi-perfil", form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mi-perfil"] }); setEditing(false); Swal.fire({ icon: "success", title: "Perfil actualizado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-xl">
      {!editing ? (
        <>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Apellido</span>
              <p className="mt-0.5 font-medium text-slate-800">{perfil.apellido}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Nombre</span>
              <p className="mt-0.5 font-medium text-slate-800">{perfil.nombre}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Matrícula</span>
              <p className="mt-0.5 font-medium text-slate-800">{perfil.matricula}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Teléfono</span>
              <p className="mt-0.5 font-medium text-slate-800">{perfil.telefono || <span className="text-slate-300">—</span>}</p>
            </div>
            <div className="col-span-2">
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Email</span>
              <p className="mt-0.5 font-medium text-slate-800">{perfil.email || <span className="text-slate-300">—</span>}</p>
            </div>
            <div className="col-span-2 border-t border-slate-100 pt-3">
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Usuario de ingreso</span>
              <p className="mt-0.5 font-medium text-slate-800">{usuario?.usuario}</p>
            </div>
          </div>
          <button onClick={() => setEditing(true)}
            className="mt-5 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition cursor-pointer">
            Editar datos
          </button>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); mut.mutate(); }} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-700">Apellido *</label>
              <input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-700">Nombre *</label>
              <input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">Teléfono</label>
            <input type="text" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditing(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
            <button type="submit" disabled={mut.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Guardar</button>
          </div>
        </form>
      )}
    </div>
  );
}

function EspecialidadesOS({ perfil }: { perfil: Perfil }) {
  const obrasSociales = perfil.especialista_obras_sociales?.map((o) => o.obra_social) || [];
  const qc = useQueryClient();

  const [limites, setLimites] = useState<Record<number, number | null>>(() => {
    const init: Record<number, number | null> = {};
    perfil.especialista_especialidad?.forEach((ee) => { init[ee.especialidad.id] = ee.max_pacientes_por_dia; });
    return init;
  });

  const limitesMut = useMutation({
    mutationFn: () => api.put("/especialistas/mi-perfil/limites", {
      limites: Object.entries(limites).map(([especialidad_id, max]) => ({ especialidad_id: Number(especialidad_id), max_pacientes_por_dia: max })),
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mi-perfil"] }); Swal.fire({ icon: "success", title: "Límites actualizados", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const getPrecio = (espId: number, osId: number | null) => {
    return perfil.especialidad_precios?.find((p) => p.especialidad_id === espId && (p.obra_social_id || null) === osId);
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">E</span>
          Especialidades
        </h3>
        <div className="flex flex-wrap gap-2">
          {perfil.especialista_especialidad?.map((ee) => (
            <span key={ee.especialidad.id} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">{ee.especialidad.nombre}</span>
          ))}
          {(!perfil.especialista_especialidad || perfil.especialista_especialidad.length === 0) && (
            <span className="text-sm text-slate-400">Sin especialidades asignadas</span>
          )}
        </div>
      </div>

      {perfil.especialista_especialidad?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">L</span>
            Límite diario de pacientes
          </h3>
          <div className="space-y-2">
            {perfil.especialista_especialidad.map((ee) => (
              <div key={ee.especialidad.id} className="flex items-center gap-3 border border-slate-100 rounded-lg p-3">
                <span className="font-medium text-sm text-slate-700 w-40">{ee.especialidad.nombre}</span>
                <input type="number" min="1" value={limites[ee.especialidad.id] ?? ""}
                  onChange={(e) => setLimites({ ...limites, [ee.especialidad.id]: e.target.value ? Number(e.target.value) : null })}
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Sin límite" />
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-3">
            <button onClick={() => limitesMut.mutate()} disabled={limitesMut.isPending}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 text-sm cursor-pointer">
              {limitesMut.isPending ? "Guardando..." : "Guardar límites"}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">$</span>
          Precios por especialidad
        </h3>
        {perfil.especialista_especialidad?.length > 0 ? (
          <div className="space-y-3">
            {perfil.especialista_especialidad.map((ee) => (
              <div key={ee.especialidad.id} className="border border-slate-100 rounded-lg p-3">
                <div className="font-medium text-slate-700 text-sm mb-2">{ee.especialidad.nombre}</div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Particular</span>
                    <span className="font-medium">{getPrecio(ee.especialidad.id, null) ? `$${Number(getPrecio(ee.especialidad.id, null)?.importe).toFixed(2)}` : <span className="text-slate-300">—</span>}</span>
                  </div>
                  {obrasSociales.map((os) => (
                    <div key={os.id} className="flex justify-between">
                      <span className="text-slate-500">{os.nombre}</span>
                      <span className="font-medium">{getPrecio(ee.especialidad.id, os.id) ? `$${Number(getPrecio(ee.especialidad.id, os.id)?.importe).toFixed(2)}` : <span className="text-slate-300">—</span>}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-sm text-slate-400">Sin especialidades asignadas</span>
        )}
      </div>
    </div>
  );
}

function CambiarPassword() {
  const [form, setForm] = useState({ password_actual: "", password_nuevo: "", confirmar: "" });

  const mut = useMutation({
    mutationFn: () => api.put("/usuarios/cambiar-password", { password_actual: form.password_actual, password_nuevo: form.password_nuevo }),
    onSuccess: () => {
      setForm({ password_actual: "", password_nuevo: "", confirmar: "" });
      Swal.fire({ icon: "success", title: "Contraseña actualizada", timer: 1500, showConfirmButton: false });
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "No se pudo cambiar la contraseña" });
    },
  });

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (form.password_nuevo !== form.confirmar) {
      Swal.fire({ icon: "error", title: "Error", text: "Las contraseñas nuevas no coinciden" });
      return;
    }
    mut.mutate();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-xl">
      <p className="text-sm text-slate-500 mb-4">Actualizá tu contraseña de ingreso al sistema.</p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Contraseña actual *</label>
          <input type="password" value={form.password_actual} onChange={(e) => setForm({ ...form, password_actual: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Nueva contraseña *</label>
          <input type="password" value={form.password_nuevo} onChange={(e) => setForm({ ...form, password_nuevo: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required minLength={4} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">Confirmar nueva contraseña *</label>
          <input type="password" value={form.confirmar} onChange={(e) => setForm({ ...form, confirmar: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required minLength={4} />
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={mut.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">
            {mut.isPending ? "Guardando..." : "Cambiar contraseña"}
          </button>
        </div>
      </form>
    </div>
  );
}

function PerfilSecretario() {
  const { usuario, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nombre: usuario?.nombre || "", apellido: usuario?.apellido || "" });

  const { data: especialistas, isLoading: loadingEsp } = useQuery({
    queryKey: ["mis-especialistas"],
    queryFn: async () => { const r = await api.get("/secretario-especialista/mis-especialistas"); return r.data.data as MisEspecialista[]; },
  });

  const mut = useMutation({
    mutationFn: () => api.put("/usuarios/mi-perfil", form),
    onSuccess: async () => { await refreshUser(); setEditing(false); Swal.fire({ icon: "success", title: "Perfil actualizado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const [tab, setTab] = useState("datos");
  const tabsSec = [
    { key: "datos", label: "Datos personales" },
    { key: "especialistas_asignados", label: "Especialistas" },
    { key: "password", label: "Contraseña" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Mi Perfil</h2>
      <PasoHeader step={tab} items={tabsSec} onChange={setTab} />

      {tab === "datos" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-xl">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-4">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Usuario</span>
              <p className="mt-0.5 font-medium text-slate-800">{usuario?.usuario}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Rol</span>
              <p className="mt-0.5 font-medium text-slate-800">{usuario?.rol}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Apellido</span>
              <p className="mt-0.5 font-medium text-slate-800">{usuario?.apellido || <span className="text-slate-300">—</span>}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold tracking-wide">Nombre</span>
              <p className="mt-0.5 font-medium text-slate-800">{usuario?.nombre || <span className="text-slate-300">—</span>}</p>
            </div>
          </div>

          {!editing ? (
            <button onClick={() => setEditing(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition cursor-pointer">Editar datos</button>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); mut.mutate(); }} className="space-y-3 mt-4 pt-4 border-t border-slate-200">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700">Apellido</label>
                  <input type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700">Nombre</label>
                  <input type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
                <button type="submit" disabled={mut.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Guardar</button>
              </div>
            </form>
          )}
        </div>
      )}

      {tab === "especialistas_asignados" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl">
          {loadingEsp ? <p className="text-gray-500">Cargando...</p> : (
            <>
              {(!especialistas || especialistas.length === 0) && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center text-slate-400 md:col-span-2">No tenés especialistas asignados</div>
              )}
              {especialistas?.map((esp) => (
                <EspecialistaPrecios key={esp.id} especialista={esp} />
              ))}
            </>
          )}
        </div>
      )}

      {tab === "password" && <CambiarPassword />}
    </div>
  );
}

function EspecialistaPrecios({ especialista }: { especialista: MisEspecialista }) {
  const [editing, setEditing] = useState(false);
  const obrasSociales = especialista.especialista_obras_sociales?.map((o) => ({ id: o.obra_social.id, nombre: o.obra_social.nombre })) || [];

  const buildInitial = () => {
    const precios: Record<string, string> = {};
    especialista.especialidad_precios?.forEach((p) => {
      const key = `${p.especialidad_id}_${p.obra_social_id || "part"}`;
      precios[key] = String(p.importe);
    });
    return precios;
  };

  const [form, setForm] = useState<Record<string, string>>(buildInitial);
  const qc = useQueryClient();

  const mut = useMutation({
    mutationFn: () => {
      const precios: { especialidad_id: number; obra_social_id: number | null; importe: number }[] = [];
      especialista.especialidades?.forEach((esp) => {
        const partKey = `${esp.id}_part`;
        if (form[partKey]) precios.push({ especialidad_id: esp.id, obra_social_id: null, importe: Number(form[partKey]) });
        obrasSociales.forEach((os) => {
          const key = `${esp.id}_${os.id}`;
          if (form[key]) precios.push({ especialidad_id: esp.id, obra_social_id: os.id, importe: Number(form[key]) });
        });
      });
      return api.put(`/secretario-especialista/${especialista.id}/precios`, { precios });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mis-especialistas"] }); setEditing(false); Swal.fire({ icon: "success", title: "Precios actualizados", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const getPrecio = (espId: number, osId: number | null) => {
    return especialista.especialidad_precios?.find((p) => p.especialidad_id === espId && (p.obra_social_id || null) === osId);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-bold text-slate-800">Dr/a. {especialista.apellido}, {especialista.nombre}</h4>
          <p className="text-xs text-slate-400">{especialista.especialidades?.map((e) => e.nombre).join(", ")}</p>
        </div>
        {!editing ? (
          <button onClick={() => setEditing(true)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 cursor-pointer">Configurar precios</button>
        ) : (
          <button onClick={() => mut.mutate()} disabled={mut.isPending} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700 disabled:opacity-50 cursor-pointer">
            {mut.isPending ? "Guardando..." : "✓ Guardar"}
          </button>
        )}
      </div>

      {!editing ? (
        <div className="space-y-3 text-sm">
          {especialista.especialidades?.map((esp) => (
            <div key={esp.id} className="border border-slate-100 rounded-lg p-3">
              <div className="font-medium text-slate-700 mb-1">{esp.nombre}</div>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-slate-500 text-xs">Particular</span>
                  <span className="text-xs">{getPrecio(esp.id, null) ? `$${Number(getPrecio(esp.id, null)?.importe).toFixed(2)}` : "—"}</span>
                </div>
                {obrasSociales.map((os) => (
                  <div key={os.id} className="flex justify-between">
                    <span className="text-slate-500 text-xs">{os.nombre}</span>
                    <span className="text-xs">{getPrecio(esp.id, os.id) ? `$${Number(getPrecio(esp.id, os.id)?.importe).toFixed(2)}` : "—"}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {especialista.especialidades?.map((esp) => (
            <div key={esp.id} className="border border-slate-200 rounded-lg p-3 space-y-2">
              <div className="font-medium text-slate-700 text-sm">{esp.nombre}</div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 w-24">Particular</span>
                <input type="number" min="0" step="0.01" value={form[`${esp.id}_part`] || ""}
                  onChange={(e) => setForm({ ...form, [`${esp.id}_part`]: e.target.value })}
                  className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="$" />
              </div>
              {obrasSociales.map((os) => (
                <div key={os.id} className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 w-24 truncate">{os.nombre}</span>
                  <input type="number" min="0" step="0.01" value={form[`${esp.id}_${os.id}`] || ""}
                    onChange={(e) => setForm({ ...form, [`${esp.id}_${os.id}`]: e.target.value })}
                    className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="$" />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DIAS_COMPLETO = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

interface Horario {
  id: number; especialista_id: number; especialidad_id: number; dia_semana: number;
  hora_inicio: string; hora_fin: string; duracion_turno: number;
  especialidad: { id: number; nombre: string };
}

function MisHorarios({ especialistaId }: { especialistaId: number }) {
  const { data: horarios, isLoading } = useQuery({
    queryKey: ["horarios", especialistaId],
    queryFn: async () => { const r = await api.get(`/especialista-horarios/${especialistaId}`); return r.data.data as Horario[]; },
  });

  const { data: perfil } = useQuery({
    queryKey: ["mi-perfil"],
    queryFn: async () => { const r = await api.get("/especialistas/mi-perfil"); return r.data.data as Perfil; },
  });

  const qc = useQueryClient();
  const especialidades = perfil?.especialista_especialidad?.map((ee) => ee.especialidad) || [];

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ especialidad_id: 0, dia_semana: 1, hora_inicio: "08:00", hora_fin: "09:00", duracion_turno: 30 });

  const createMut = useMutation({
    mutationFn: () => api.post("/especialista-horarios", { ...form, especialista_id: especialistaId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["horarios"] }); setShowForm(false); setForm({ especialidad_id: 0, dia_semana: 1, hora_inicio: "08:00", hora_fin: "09:00", duracion_turno: 30 }); Swal.fire({ icon: "success", title: "Horario agregado", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/especialista-horarios/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["horarios"] }); Swal.fire({ icon: "success", title: "Horario eliminado", timer: 1500, showConfirmButton: false }); },
    onError: () => Swal.fire({ icon: "error", title: "Error", text: "No se pudo eliminar el horario" }),
  });

  const agrupados: Record<string, Horario[]> = {};
  (horarios || []).forEach((h) => {
    const key = h.especialidad?.nombre || "Sin especialidad";
    if (!agrupados[key]) agrupados[key] = [];
    agrupados[key].push(h);
  });

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500">Definí los días y horarios en que atendés cada especialidad.</p>
        <button onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer flex items-center gap-1">
          + Agregar horario
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Especialidad</label>
              <select value={form.especialidad_id} onChange={(e) => setForm({ ...form, especialidad_id: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                <option value={0}>Seleccionar...</option>
                {especialidades.map((e) => (<option key={e.id} value={e.id}>{e.nombre}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Día</label>
              <select value={form.dia_semana} onChange={(e) => setForm({ ...form, dia_semana: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                {DIAS_COMPLETO.map((d, i) => (<option key={i} value={i}>{d}</option>))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Hora inicio</label>
              <input type="time" value={form.hora_inicio} onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Hora fin</label>
              <input type="time" value={form.hora_fin} onChange={(e) => setForm({ ...form, hora_fin: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Duración por turno</label>
              <select value={form.duracion_turno} onChange={(e) => setForm({ ...form, duracion_turno: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                <option value={15}>15 min</option>
                <option value={20}>20 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
            <button onClick={() => createMut.mutate()} disabled={createMut.isPending || !form.especialidad_id}
              className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Guardar</button>
          </div>
        </div>
      )}

      {isLoading ? <p className="text-gray-500">Cargando...</p> : (
        Object.keys(agrupados).length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-400">
            No definiste horarios todavía. Agregá tu primer horario.
          </div>
        ) : (
          Object.entries(agrupados).map(([especialidad, horariosList]) => (
            <div key={especialidad} className="bg-white rounded-xl shadow-sm border border-slate-200 mb-4 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-semibold text-sm text-slate-700">{especialidad}</div>
              <div className="divide-y divide-slate-100">
                {horariosList.map((h) => (
                  <div key={h.id} className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium w-20">{DIAS[h.dia_semana]}</span>
                      <span className="text-sm text-slate-600">{h.hora_inicio} a {h.hora_fin} ({h.duracion_turno}min)</span>
                    </div>
                    <button onClick={() => { Swal.fire({ title: "¿Eliminar horario?", text: `${DIAS_COMPLETO[h.dia_semana]} ${h.hora_inicio}-${h.hora_fin}`, showCancelButton: true, confirmButtonText: "Eliminar", cancelButtonText: "Cancelar", confirmButtonColor: "#ef4444" }).then((r) => { if (r.isConfirmed) deleteMut.mutate(h.id); }); }}
                      className="text-red-500 hover:text-red-700 text-sm cursor-pointer">Eliminar</button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )
      )}
    </div>
  );
}

function RegistroEspecialista() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ apellido: "", nombre: "", matricula: "", telefono: "", email: "", especialidad_ids: [] as number[] });
  const qc = useQueryClient();

  const { data: especialidades } = useQuery({
    queryKey: ["especialidades"],
    queryFn: async () => { const r = await api.get("/especialidades", { params: { estado: "activa" } }); return r.data.data as { id: number; nombre: string }[]; },
  });

  const mut = useMutation({
    mutationFn: () => api.post("/especialistas/registro", form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mi-perfil"] }); Swal.fire({ icon: "success", title: "Perfil completado. Bienvenido/a!", timer: 2000, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Completá tu perfil de especialista</h2>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-lg">
        <div className="flex gap-2 mb-6">
          {["Datos personales", "Especialidades"].map((l, i) => (
            <div key={l} className="flex items-center gap-2 text-sm">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i + 1 === step ? "bg-blue-600 text-white" : i + 1 < step ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"}`}>{i + 1 < step ? "✓" : i + 1}</div>
              <span className={i + 1 === step ? "text-blue-600 font-medium" : "text-gray-500"}>{l}</span>
              {i === 0 && <span className="text-gray-300">›</span>}
            </div>
          ))}
        </div>

        {step === 1 && (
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
            <div className="flex justify-end pt-2">
              <button onClick={() => setStep(2)} disabled={!form.apellido || !form.nombre || !form.matricula}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Continuar</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <label className="block text-sm font-medium mb-2">Seleccioná tus especialidades</label>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
              {especialidades?.map((e) => (
                <button key={e.id} type="button" onClick={() => setForm({ ...form, especialidad_ids: form.especialidad_ids.includes(e.id) ? form.especialidad_ids.filter((x) => x !== e.id) : [...form.especialidad_ids, e.id] })}
                  className={`text-left px-3 py-2 rounded-lg border text-sm transition cursor-pointer ${form.especialidad_ids.includes(e.id) ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"}`}>
                  {e.nombre}
                </button>
              ))}
            </div>
            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(1)} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Atrás</button>
              <button onClick={() => mut.mutate()} disabled={mut.isPending || form.especialidad_ids.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Completar registro</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
