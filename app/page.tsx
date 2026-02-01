"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase"; 
import { useRouter } from "next/navigation";
import { Lock, Mail, Loader2 } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    console.log("Intentando iniciar sesión con:", email); // Depuración

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        console.error("Error de Supabase:", authError.message); // Depuración
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (data?.session) {
        console.log("Login exitoso, redirigiendo..."); // Depuración
        router.push("/dashboard");
        // router.refresh() ayuda a que el middleware reconozca la nueva cookie
        router.refresh(); 
      }
    } catch (err) {
      console.error("Error crítico en el cliente:", err); // Depuración
      setError("Ocurrió un error inesperado de conexión.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 border border-zinc-100">
        
        {/* Encabezado con tu Icono */}
        <div className="text-center mb-10">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <Image
              src="/Icon1.png"
              alt="MoonStore Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-black">MoonStore</h1>
          <p className="text-zinc-500 mt-2 font-medium">Panel Administrativo</p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-zinc-400 mb-2 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-zinc-400" />
              <input
                type="email"
                required
                className="w-full pl-12 pr-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black font-medium placeholder:text-zinc-400"
                placeholder="admin@moonstore.com"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest font-bold text-zinc-400 mb-2 ml-1">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-zinc-400" />
              <input
                type="password"
                required
                className="w-full pl-12 pr-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black font-medium placeholder:text-zinc-400"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center disabled:bg-zinc-300 shadow-lg shadow-zinc-200"
          >
            {loading ? <Loader2 className="animate-spin mr-2" /> : "Iniciar Sesión"}
          </button>
        </form>
      </div>
    </div>
  );
}