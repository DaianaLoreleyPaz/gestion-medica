import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, useRef } from "react";
import api from "../lib/axios";

interface PantallaTurno {
  paciente: { id: number; nombre: string; apellido: string; dni: string };
  hora: string;
}

interface PantallaEspecialista {
  especialista: { id: number; nombre: string; apellido: string; especialidad: string };
  enCurso: PantallaTurno | null;
  llamando: PantallaTurno | null;
  siguiente: PantallaTurno | null;
  enEspera: number;
}

function playDoorbell() {
  try {
    const ctx = new AudioContext();
    const t = ctx.currentTime;
    const play = (freq: number, start: number, dur: number, vol: number, type: OscillatorType = "square") => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = type;
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.start(start);
      osc.stop(start + dur);
    };
    play(880, t, 0.12, 0.6, "square");
    play(1100, t + 0.15, 0.12, 0.6, "square");
    play(1320, t + 0.3, 0.25, 0.6, "square");
  } catch (e) {}
}

export default function PantallaTV() {
  const [hora, setHora] = useState(new Date());
  const prevLlamando = useRef<string>("");

  useEffect(() => {
    const interval = setInterval(() => setHora(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const { data } = useQuery({
    queryKey: ["pantalla-turnos"],
    queryFn: async () => {
      const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
      const r = await api.get("/turnos/pantalla", { params: { institucion_id: usuario.institucion_id || 1 } });
      return r.data.data as PantallaEspecialista[];
    },
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (!data) return;
    const llamandoActual = data.filter((e) => e.llamando).map((e) => `${e.especialista.id}-${e.llamando?.paciente.id}`).join(",");
    if (llamandoActual && llamandoActual !== prevLlamando.current) {
      playDoorbell();
    }
    prevLlamando.current = llamandoActual;
  }, [data]);

  const horaStr = hora.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const fechaStr = hora.toLocaleDateString("es-AR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Sala de Espera</h1>
          <p className="text-slate-400 text-sm capitalize">{fechaStr}</p>
        </div>
        <div className="text-right">
          <div className="text-4xl font-mono font-bold text-blue-400">{horaStr}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.map((esp) => (
          <div key={esp.especialista.id} className="bg-slate-800/80 backdrop-blur rounded-2xl border border-slate-700 overflow-hidden">
            <div className="px-5 py-3 bg-slate-700/50 border-b border-slate-600">
              <h2 className="font-bold text-lg">Dr/a. {esp.especialista.apellido}</h2>
              <p className="text-xs text-slate-400">{esp.especialista.especialidad}</p>
            </div>

            <div className="p-5 space-y-4">
              {esp.enCurso ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs font-semibold text-green-400 uppercase tracking-wider">Atendiendo</span>
                  </div>
                  <div className="text-xl font-bold">{esp.enCurso.paciente.apellido}, {esp.enCurso.paciente.nombre}</div>
                  <div className="text-sm text-slate-400">DNI: {esp.enCurso.paciente.dni}</div>
                </div>
              ) : esp.llamando ? (
                <div className="border-2 border-amber-400 rounded-xl p-4"
                  style={{ animation: "flash 1s ease-in-out infinite", backgroundColor: "rgba(245,158,11,0.15)" }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-3 h-3 bg-amber-400 rounded-full animate-pulse" />
                    <span className="text-sm font-bold text-amber-400 uppercase tracking-wider">Llamando</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{esp.llamando.paciente.apellido}, {esp.llamando.paciente.nombre}</div>
                  <div className="text-lg text-slate-300">DNI: {esp.llamando.paciente.dni}</div>
                </div>
              ) : (
                <div className="bg-slate-700/30 rounded-xl p-4 text-center">
                  <span className="text-slate-500 text-sm">Sin pacientes</span>
                </div>
              )}

              {esp.siguiente ? (
                <div className="bg-slate-700/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2.5 h-2.5 bg-slate-400 rounded-full" />
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Siguiente</span>
                  </div>
                  <div className="text-lg font-bold">{esp.siguiente.paciente.apellido}, {esp.siguiente.paciente.nombre}</div>
                  <div className="text-sm text-slate-400">DNI: {esp.siguiente.paciente.dni}</div>
                </div>
              ) : (
                <div className="bg-slate-700/30 rounded-xl p-4 text-center">
                  <span className="text-slate-500 text-sm">Sin turnos pendientes</span>
                </div>
              )}

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">En espera</span>
                <span className="text-2xl font-bold text-white">{esp.enEspera}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(!data || data.length === 0) && (
        <div className="flex items-center justify-center h-64">
          <p className="text-slate-500 text-lg">No hay especialistas atendiendo en este momento</p>
        </div>
      )}

      <style>{`
        @keyframes flash {
          0%, 100% { background-color: rgba(245,158,11,0.15); border-color: rgba(245,158,11,0.3); }
          50% { background-color: rgba(245,158,11,0.35); border-color: rgba(245,158,11,0.8); }
        }
      `}</style>
    </div>
  );
}
