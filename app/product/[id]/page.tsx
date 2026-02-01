import { supabase } from "@/lib/supabase";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ShoppingBag, CheckCircle2, AlertCircle } from "lucide-react";

// Forzamos que la página se trate como dinámica para evitar errores de caché en dev
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PublicProductPage({ params }: PageProps) {
  // 1. Resolvemos la promesa de params inmediatamente
  const resolvedParams = await params;
  const { id } = resolvedParams;

  // 2. Consulta a Supabase usando el ID completo
  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !product) {
    console.error("Error o producto no encontrado:", error?.message);
    notFound();
  }

  const isOutOfStock = product.stock_quantity <= 0;

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <header className="p-6 flex justify-center border-b border-zinc-100 sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 bg-black rounded-xl overflow-hidden shadow-lg shadow-zinc-200">
            <Image src="/Icon1.png" alt="MoonStore" fill className="object-contain p-2" />
          </div>
          <span className="font-black uppercase tracking-tighter italic text-2xl">MoonStore</span>
        </div>
      </header>

      <main className="max-w-md mx-auto p-6 md:p-8">
        {/* Imagen con bordes redondeados pro */}
        <div className="relative w-full aspect-[4/5] bg-zinc-100 rounded-[3rem] overflow-hidden shadow-2xl shadow-zinc-200">
          <Image
            src={product.image_url || "/Icon1.png"}
            alt={product.name}
            fill
            className="object-cover"
            priority
          />
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center">
              <span className="bg-white text-black px-8 py-3 rounded-full font-black uppercase tracking-widest text-xs">
                Agotado
              </span>
            </div>
          )}
        </div>

        <div className="mt-10 space-y-6">
          <div className="flex justify-between items-start">
            <h1 className="text-4xl font-black uppercase italic leading-none tracking-tighter text-zinc-900">
              {product.name}
            </h1>
            <div className="text-right">
              <span className="text-4xl font-black italic text-black">
                <span className="text-sm mr-1 not-italic text-zinc-400">C$</span>
                {product.price_nio}
              </span>
            </div>
          </div>

          <div className={`flex items-center gap-3 p-5 rounded-[2rem] border ${isOutOfStock ? 'bg-red-50 border-red-100 text-red-600' : 'bg-green-50 border-green-100 text-green-600'}`}>
            {isOutOfStock ? <AlertCircle /> : <CheckCircle2 />}
            <span className="font-black uppercase text-xs tracking-widest">
              {isOutOfStock ? 'Sin Existencias' : 'Producto en Stock'}
            </span>
          </div>

          <a
            href={!isOutOfStock ? `https://wa.me/50587609417?text=Hola MoonStore! 👋 Me interesa la camisa *${product.name}* que vi en el código QR.` : "#"}
            className={`w-full py-6 rounded-[2rem] font-black text-lg flex items-center justify-center gap-4 transition-all shadow-xl ${
              isOutOfStock 
              ? "bg-zinc-200 text-zinc-400 cursor-not-allowed shadow-none" 
              : "bg-black text-white active:scale-95 shadow-zinc-300"
            }`}
          >
            <ShoppingBag className="w-6 h-6" />
            {isOutOfStock ? "NO DISPONIBLE" : "COMPRAR AHORA"}
          </a>
        </div>
      </main>
    </div>
  );
}