import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import api from "../lib/axios";

interface Clinica {
  id: number; nombre: string; razon_social: string | null; cuit: string | null;
  telefono: string | null; email: string | null; direccion: string | null; logo: string | null;
}

interface WhatsAppConfig {
  id: number; whatsapp_number_id: string; phone_number: string;
  mensaje_bienvenida: string | null; estado: string;
}

type Tab = "datos" | "whatsapp";

export default function ClinicaSettingsPage() {
  const [tab, setTab] = useState<Tab>("datos");

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Mi Clínica</h2>
      <div className="flex gap-1 mb-6 border-b border-slate-200">
        <button onClick={() => setTab("datos")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition cursor-pointer ${tab === "datos" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          Datos de la clínica
        </button>
        <button onClick={() => setTab("whatsapp")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition cursor-pointer ${tab === "whatsapp" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
          WhatsApp
        </button>
      </div>
      {tab === "datos" ? <DatosClinica /> : <WhatsAppConfig />}
    </div>
  );
}

function DatosClinica() {
  const { data, isLoading } = useQuery({
    queryKey: ["mi-institucion"],
    queryFn: async () => { const r = await api.get("/instituciones/mi-institucion"); return r.data.data as Clinica; },
  });

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Clinica>>({});
  const qc = useQueryClient();

  const mut = useMutation({
    mutationFn: () => api.put("/instituciones/mi-institucion", form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mi-institucion"] }); setEditing(false); Swal.fire({ icon: "success", title: "Datos actualizados", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  if (isLoading) return <p className="text-gray-500">Cargando...</p>;
  if (!data) return <p className="text-red-500">No se encontraron datos de la clínica</p>;

  if (!editing) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-xl">
        <div className="flex gap-6">
          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="text-xs text-slate-500 uppercase font-semibold">Nombre</label><p className="font-medium">{data.nombre}</p></div>
              <div className="col-span-2"><label className="text-xs text-slate-500 uppercase font-semibold">Razón social</label><p className="font-medium">{data.razon_social || "-"}</p></div>
              <div><label className="text-xs text-slate-500 uppercase font-semibold">CUIT</label><p className="font-medium">{data.cuit || "-"}</p></div>
              <div><label className="text-xs text-slate-500 uppercase font-semibold">Teléfono</label><p className="font-medium">{data.telefono || "-"}</p></div>
              <div><label className="text-xs text-slate-500 uppercase font-semibold">Email</label><p className="font-medium">{data.email || "-"}</p></div>
              <div className="col-span-2"><label className="text-xs text-slate-500 uppercase font-semibold">Dirección</label><p className="font-medium">{data.direccion || "-"}</p></div>
            </div>
          </div>
          {data.logo && (
            <div className="flex-shrink-0">
              <img src={data.logo} alt="Logo" className="w-24 h-24 object-contain rounded-lg border border-slate-200" />
            </div>
          )}
        </div>
        <button onClick={() => { setForm(data); setEditing(true); }} className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer">Editar datos</button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); mut.mutate(); }} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 max-w-xl space-y-4">
      <div className="flex gap-6">
        <div className="flex-1 min-w-0 space-y-4">
          <div><label className="block text-sm font-medium mb-1">Nombre *</label><input type="text" value={form.nombre || ""} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
          <div><label className="block text-sm font-medium mb-1">Razón social</label><input type="text" value={form.razon_social || ""} onChange={(e) => setForm({ ...form, razon_social: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        </div>
        <div className="flex-shrink-0 flex flex-col items-center gap-2">
          {form.logo && <img src={form.logo} alt="Logo" className="w-20 h-20 object-contain rounded-lg border border-slate-200" />}
          <label className="cursor-pointer text-xs text-blue-600 hover:text-blue-800 font-medium">
            {form.logo ? "Cambiar" : "Agregar logo"}
            <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const fd = new FormData();
              fd.append("logo", file);
              try {
                const r = await api.post("/instituciones/upload-logo", fd);
                setForm({ ...form, logo: r.data.data.logo });
                qc.invalidateQueries({ queryKey: ["mi-institucion"] });
                Swal.fire({ icon: "success", title: "Logo actualizado", timer: 1500, showConfirmButton: false });
              } catch { Swal.fire({ icon: "error", title: "Error", text: "No se pudo subir el logo" }); }
            }} />
          </label>
          <p className="text-[10px] text-slate-400">PNG, JPG, SVG, WebP</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div><label className="block text-sm font-medium mb-1">CUIT</label><input type="text" value={form.cuit || ""} onChange={(e) => setForm({ ...form, cuit: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        <div><label className="block text-sm font-medium mb-1">Teléfono</label><input type="text" value={form.telefono || ""} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
      </div>
      <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" /></div>
      <div><label className="block text-sm font-medium mb-1">Dirección</label><textarea value={form.direccion || ""} onChange={(e) => setForm({ ...form, direccion: e.target.value })} className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={2} /></div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={() => setEditing(false)} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
        <button type="submit" disabled={mut.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Guardar</button>
      </div>
    </form>
  );
}

function WhatsAppConfig() {
  const qc = useQueryClient();

  const { data: config, isLoading } = useQuery({
    queryKey: ["whatsapp-config"],
    queryFn: async () => { const r = await api.get("/whatsapp/config"); return r.data.data as WhatsAppConfig | null; },
  });

  const   [form, setForm] = useState({
    phone_number: "", whatsapp_number_id: "", token_acceso: "", app_secret: "",
    verify_token: "", api_key: "",
    mensaje_bienvenida: "", estado: "activa" as string,
  });
  const [showForm, setShowForm] = useState(false);

  const mut = useMutation({
    mutationFn: () => {
      const payload: Record<string, unknown> = { ...form };
      if (config) {
        if (!payload.token_acceso) delete payload.token_acceso;
        if (!payload.app_secret) delete payload.app_secret;
        if (!payload.verify_token) delete payload.verify_token;
        if (!payload.api_key) delete payload.api_key;
      }
      return api.put("/whatsapp/config", payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["whatsapp-config"] }); setShowForm(false); Swal.fire({ icon: "success", title: "Configuración guardada", timer: 1500, showConfirmButton: false }); },
    onError: (err: { response?: { data?: { message?: string } } }) => Swal.fire({ icon: "error", title: "Error", text: err.response?.data?.message || "Error" }),
  });

  const startEdit = () => {
    if (config) {
      setForm({
        phone_number: config.phone_number,
        whatsapp_number_id: config.whatsapp_number_id,
        token_acceso: "", app_secret: "", api_key: "",
        verify_token: "",
        mensaje_bienvenida: config.mensaje_bienvenida || "",
        estado: config.estado,
      });
    }
    setShowForm(true);
  };

  if (isLoading) return <p className="text-gray-500">Cargando...</p>;

  return (
    <div className="max-w-xl">
      {!showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          {config ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Conexión WhatsApp</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.estado === "activa" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{config.estado}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><label className="text-xs text-slate-500 uppercase font-semibold">Número</label><p className="font-medium">{config.phone_number}</p></div>
                <div><label className="text-xs text-slate-500 uppercase font-semibold">Phone Number ID</label><p className="font-medium">{config.whatsapp_number_id}</p></div>
                <div className="col-span-2"><label className="text-xs text-slate-500 uppercase font-semibold">Mensaje de bienvenida</label><p className="font-medium">{config.mensaje_bienvenida || "-"}</p></div>
              </div>
              <button onClick={startEdit} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm cursor-pointer">Editar configuración</button>
            </div>
          ) : (
            <div>
              <p className="text-slate-400 text-sm mb-4">No hay configuración de WhatsApp. Agregá los datos de tu número de negocio.</p>
              <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm cursor-pointer">+ Configurar WhatsApp</button>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <form onSubmit={(e) => { e.preventDefault(); mut.mutate(); }} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
          <h3 className="font-semibold text-lg">Configuración de WhatsApp</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Número visible *</label><input type="text" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} placeholder="+5491155551234" className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
            <div><label className="block text-sm font-medium mb-1">Phone Number ID *</label><input type="text" value={form.whatsapp_number_id} onChange={(e) => setForm({ ...form, whatsapp_number_id: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" required /></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Token de acceso {!config && "*"}</label><input type="password" value={form.token_acceso} onChange={(e) => setForm({ ...form, token_acceso: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder={config ? "•••••••• (dejar vacío para mantener)" : ""} required={!config} /></div>
            <div><label className="block text-sm font-medium mb-1">App Secret</label><input type="password" value={form.app_secret} onChange={(e) => setForm({ ...form, app_secret: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder={config ? "••••••••" : ""} /></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">Verify Token {!config && "*"}</label><input type="text" value={form.verify_token} onChange={(e) => setForm({ ...form, verify_token: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder={config ? "•••••••• (dejar vacío para mantener)" : "Ej: clinica123"} required={!config} /></div>
            <div><label className="block text-sm font-medium mb-1">API Key {!config && "*"}</label><input type="text" value={form.api_key} onChange={(e) => setForm({ ...form, api_key: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder={config ? "•••••••• (dejar vacío para mantener)" : "Ej: whk_abc123xyz"} required={!config} /></div>
          </div>

          <div><label className="block text-sm font-medium mb-1">Mensaje de bienvenida</label><textarea value={form.mensaje_bienvenida} onChange={(e) => setForm({ ...form, mensaje_bienvenida: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" rows={3} placeholder="Hola! Bienvenido a la clínica. Ingresá tu DNI para sacar un turno" /></div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <label className="text-sm font-medium mr-2">Estado</label>
              <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="border rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="activa">Activa</option>
                <option value="inactiva">Inactiva</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm cursor-pointer">Cancelar</button>
              <button type="submit" disabled={mut.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm cursor-pointer">Guardar</button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
