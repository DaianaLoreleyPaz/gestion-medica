import { IconX } from "./Icon";
import type { ReactNode } from "react";

const sizes = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-3xl", xl: "max-w-5xl" };

export function Modal({ title, children, onClose, size = "md" }: { title: string; children: ReactNode; onClose: () => void; size?: "sm" | "md" | "lg" | "xl" }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div className={`bg-white rounded-lg p-6 w-full ${sizes[size]} max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 cursor-pointer p-1 rounded hover:bg-gray-100">
            <IconX />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StepHeader({ step, labels, onStepClick }: { step: number; labels: string[]; onStepClick?: (i: number) => void }) {
  return (
    <div className="flex items-center gap-2 text-sm mb-5">
      {labels.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <button type="button" onClick={() => onStepClick?.(i)}
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors cursor-pointer ${
              i === step ? "bg-blue-600 text-white" : i < step ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
            }`}>
            {i < step ? "✓" : i + 1}
          </button>
          <span className={`${i === step ? "text-blue-600 font-medium" : "text-gray-500"}`}>{label}</span>
          {i < labels.length - 1 && <span className="text-gray-300">›</span>}
        </div>
      ))}
    </div>
  );
}

export function ActionButtons({ onEdit, onToggle, isActive, hideEdit }: { onEdit?: () => void; onToggle: () => void; isActive: boolean; hideEdit?: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {!hideEdit && (
      <button onClick={onEdit} title="Editar"
        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition cursor-pointer" >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>
      )}
      {isActive ? (
        <button onClick={onToggle} title="Desactivar"
          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition cursor-pointer">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </button>
      ) : (
        <button onClick={onToggle} title="Activar"
          className="p-1.5 text-green-600 hover:bg-green-50 rounded transition cursor-pointer">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><path d="M8 12l2 2 4-4" />
          </svg>
        </button>
      )}
    </div>
  );
}
