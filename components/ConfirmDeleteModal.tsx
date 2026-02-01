"use client";
import { Trash2, X, AlertTriangle } from "lucide-react";

export function ConfirmDeleteModal({ isOpen, onClose, onConfirm, productName, loading }: any) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-4">
      <div className="bg-white w-full max-w-sm rounded-t-[2.5rem] md:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          
          <h2 className="text-xl font-black text-zinc-900 uppercase italic">¿Eliminar Camisa?</h2>
          <p className="text-zinc-500 mt-2 font-medium">
            Estás a punto de borrar <span className="text-black font-bold">"{productName}"</span>. Esta acción no se puede deshacer.
          </p>
        </div>

        <div className="flex flex-col gap-3 mt-8">
          <button
            onClick={onConfirm}
            disabled={loading}
            className="w-full bg-red-500 text-white py-4 rounded-2xl font-black shadow-lg shadow-red-100 hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {loading ? "ELIMINANDO..." : "SÍ, ELIMINAR"}
          </button>
          
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full bg-zinc-100 text-zinc-500 py-4 rounded-2xl font-black hover:bg-zinc-200 active:scale-95 transition-all"
          >
            CANCELAR
          </button>
        </div>
      </div>
    </div>
  );
}