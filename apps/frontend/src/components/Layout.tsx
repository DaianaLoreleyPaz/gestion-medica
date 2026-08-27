import { useState } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  const paths: Record<string, string> = {
    dashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    perfil: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
    pacientes: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z",
    turnos: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    historia: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    clinica: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
    secretarios: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z",
    especialistas: "M19.5 14.5v-2.629A2.25 2.25 0 0017.25 9h-.621m0 0l-3.404-3.404a2.25 2.25 0 00-3.182 0l-3.404 3.404m3.182 0A2.25 2.25 0 007.5 9v11.25m3-9h6",
    especialidades: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
    obras: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    usuarios: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
    misSecretarios: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z",
    chevronDown: "M19 9l-7 7-7-7",
    menu: "M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5",
    close: "M6 18L18 6M6 6l12 12",
    logout: "M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9",
    building: "M3.75 21h16.5M4.5 21V6.75A2.25 2.25 0 016.75 4.5h10.5a2.25 2.25 0 012.25 2.25V21m-6.75-12h.008M12 9h.008M15.75 9h.008M12 12.75h.008M15.75 12.75h.008M12 16.5h.008M15.75 16.5h.008M9 21V16.5a.75.75 0 01.75-.75h4.5a.75.75 0 01.75.75V21",
  };
  const d = paths[name] || paths.dashboard;
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const navItems = [
  { path: "/", label: "Dashboard", icon: "dashboard", roles: ["ADMIN", "SECRETARIO", "ESPECIALISTA"] },
  { path: "/mi-perfil", label: "Mi Perfil", icon: "perfil", roles: ["ESPECIALISTA", "SECRETARIO"] },
  { path: "/mis-secretarios", label: "Mis Secretarios", icon: "misSecretarios", roles: ["ESPECIALISTA"] },
  { path: "/pacientes", label: "Pacientes", icon: "pacientes", roles: ["ADMIN", "SECRETARIO", "ESPECIALISTA"] },
  { path: "/turnos", label: "Turnos", icon: "turnos", roles: ["ADMIN", "SECRETARIO", "ESPECIALISTA"] },
  { path: "/historia-clinica", label: "Historia Clínica", icon: "historia", roles: ["ADMIN", "ESPECIALISTA"] },
  { path: "/mi-clinica", label: "Mi Clínica", icon: "clinica", roles: ["ADMIN"] },
  { path: "/secretarios", label: "Secretarios", icon: "secretarios", roles: ["ADMIN"] },
  { path: "/especialistas", label: "Especialistas", icon: "especialistas", roles: ["ADMIN"] },
  { path: "/especialidades", label: "Especialidades", icon: "especialidades", roles: ["ADMIN"] },
  { path: "/obras-sociales", label: "Obras Sociales", icon: "obras", roles: ["ADMIN"] },
  { path: "/usuarios", label: "Usuarios", icon: "usuarios", roles: ["ADMIN", "SUPER_ADMIN"] },
  { path: "/admin", label: "Panel Admin", icon: "dashboard", roles: ["SUPER_ADMIN"] },
];

const adminGroups: { label: string; paths: string[] }[] = [
  { label: "Atención", paths: ["/turnos", "/pacientes", "/historia-clinica"] },
  { label: "Administración", paths: ["/mi-clinica", "/usuarios", "/secretarios", "/especialistas", "/especialidades", "/obras-sociales"] },
];

function NavLink({ item, active, onClick }: {
  item: typeof navItems[0];
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link to={item.path} onClick={onClick}
      className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
        active
          ? "bg-blue-50/80 text-blue-700 shadow-sm ring-1 ring-blue-200/50"
          : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
      }`}>
      <span className={`flex-shrink-0 w-5 h-5 transition-colors duration-150 ${
        active ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
      }`}>
        <Icon name={item.icon} />
      </span>
      <span>{item.label}</span>
    </Link>
  );
}

function SidebarContent({ filteredNav, onNavClick }: {
  filteredNav: typeof navItems;
  onNavClick?: () => void;
}) {
  const location = useLocation();
  const role = useAuth().usuario?.rol;

  if (role === "SUPER_ADMIN") {
    return (
      <nav className="space-y-1 flex-1">
        {filteredNav.map((item) => (
          <NavLink key={item.path} item={item} active={location.pathname === item.path} onClick={onNavClick} />
        ))}
      </nav>
    );
  }

  if (role === "ADMIN") {
    return (
      <nav className="space-y-1 flex-1">
        <div className="mb-2">
          <NavLink
            item={filteredNav.find(i => i.path === "/")!}
            active={location.pathname === "/"}
            onClick={onNavClick}
          />
        </div>
        {adminGroups.map((group) => (
          <AdminGroup key={group.label} group={group} filteredNav={filteredNav} onNavClick={onNavClick} />
        ))}
        {filteredNav.filter(i => i.path !== "/" && !adminGroups.some(g => g.paths.includes(i.path))).map((item) => (
          <NavLink key={item.path} item={item} active={location.pathname === item.path} onClick={onNavClick} />
        ))}
      </nav>
    );
  }

  return (
    <nav className="space-y-1 flex-1">
      {filteredNav.map((item) => (
        <NavLink key={item.path} item={item} active={location.pathname === item.path} onClick={onNavClick} />
      ))}
    </nav>
  );
}

function AdminGroup({ group, filteredNav, onNavClick }: {
  group: typeof adminGroups[0];
  filteredNav: typeof navItems;
  onNavClick?: () => void;
}) {
  const location = useLocation();
  const groupActive = group.paths.some(p => location.pathname === p);
  const [open, setOpen] = useState(groupActive);

  if (open !== groupActive && groupActive) {
    setOpen(true);
  }

  return (
    <div className="mb-2">
      <button onClick={() => setOpen(!open)}
        className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer ${
          groupActive ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
        }`}>
        <span className="flex items-center gap-2">
          <span className={`w-1 h-4 rounded-full transition-colors duration-150 ${groupActive ? "bg-blue-500" : "bg-transparent"}`} />
          {group.label}
        </span>
        <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="ml-3 pl-3 border-l border-slate-200 space-y-0.5 mt-1">
          {group.paths.map((path) => {
            const item = filteredNav.find(i => i.path === path);
            if (!item) return null;
            return <NavLink key={path} item={item} active={location.pathname === path} onClick={onNavClick} />;
          })}
        </div>
      )}
    </div>
  );
}

export function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: institucion } = useQuery({
    queryKey: ["mi-institucion"],
    queryFn: async () => { const r = await api.get("/instituciones/mi-institucion"); return r.data.data as { nombre: string; logo: string | null }; },
    enabled: !!usuario,
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const filteredNav = navItems.filter((item) => item.roles.includes(usuario?.rol || ""));

  const sidebar = (onClick?: () => void) => (
    <SidebarContent filteredNav={filteredNav} onNavClick={onClick} />
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 to-slate-700 text-white px-4 sm:px-6 py-0 flex items-center justify-between shadow-lg sticky top-0 z-30 h-14 sm:h-16">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer">
            <Icon name="menu" className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center gap-2.5 group">
            {institucion?.logo ? (
              <img src={institucion.logo} alt="Logo" className="h-8 w-auto" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 21V6.75A2.25 2.25 0 016.75 4.5h10.5a2.25 2.25 0 012.25 2.25V21m-6.75-12h.008M12 9h.008M15.75 9h.008M12 12.75h.008M15.75 12.75h.008M12 16.5h.008M15.75 16.5h.008M9 21V16.5a.75.75 0 01.75-.75h4.5a.75.75 0 01.75.75V21" />
                </svg>
              </div>
            )}
            <div className="hidden sm:block">
              <span className="text-base sm:text-lg font-bold tracking-tight">{institucion?.nombre || "Gestión Médica"}</span>
            </div>
          </Link>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden sm:flex items-center gap-3 text-right">
            <div>
              <p className="text-sm font-medium text-slate-100">{usuario?.usuario}</p>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider">{usuario?.rol}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-sm font-semibold text-white">
              {usuario?.usuario?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>
          <div className="hidden sm:block w-px h-6 bg-white/10" />
          <button onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
            <Icon name="logout" className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        </div>
      )}

      {/* Mobile drawer */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-72 bg-white shadow-2xl border-r border-slate-200 transform transition-transform duration-300 ease-out md:hidden ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="h-14 bg-gradient-to-r from-slate-800 to-slate-700 flex items-center justify-between px-4">
          <span className="text-sm font-semibold text-white/80 uppercase tracking-wider">Navegación</span>
          <button onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer">
            <Icon name="close" className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto h-[calc(100%-56px)]">
          {sidebar(() => setSidebarOpen(false))}
        </div>
      </aside>

      {/* Desktop sidebar + content */}
      <div className="flex flex-1">
        <aside className="w-64 bg-white shadow-sm min-h-full flex flex-col border-r border-slate-200 hidden md:flex">
          <div className="flex-1 p-4 overflow-y-auto pt-5">
            {sidebar()}
          </div>
          <div className="px-4 py-3 border-t border-slate-100 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              v1.0.0
            </div>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto min-h-[calc(100vh-3.5rem)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
