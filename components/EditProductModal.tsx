"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { X, Save, Loader2, Camera, Package } from "lucide-react";

export function EditProductModal({ isOpen, onClose, onRefresh, product }: any) {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0"); // Estado para stock_quantity

  // Precargar los datos cuando el modal se abre con un producto seleccionado
  useEffect(() => {
    if (product) {
      setName(product.name);
      setPrice(product.price_nio.toString());
      setStockQuantity(product.stock_quantity?.toString() || "0");
      setPreview(product.image_url);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = product.image_url;

      // Subir nueva foto solo si el usuario seleccionó una
      if (file) {
        const fileName = `${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);
        
        imageUrl = publicUrl;
      }

      // Actualizar en la base de datos usando el nombre exacto de tu tabla
      const { error } = await supabase
        .from("products")
        .update({ 
          name, 
          price_nio: parseFloat(price), 
          stock_quantity: parseInt(stockQuantity), // Vinculado a tu int4 en Supabase
          image_url: imageUrl 
        })
        .eq("id", product.id);

      if (error) throw error;

      onRefresh();
      onClose();
    } catch (err) {
      alert("Error al actualizar el producto");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] md:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[95vh]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-black italic uppercase italic">Editar Camisa</h2>
          <button onClick={onClose} className="p-2 bg-zinc-100 rounded-full text-zinc-400 active:scale-90 transition-transform">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          {/* Preview de Imagen con fondo oscuro para resaltar la prenda */}
          <div className="relative w-full h-44 bg-zinc-900 border-2 border-dashed border-zinc-600 rounded-3xl overflow-hidden flex flex-col items-center justify-center shadow-inner group">
            {preview ? (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-8 h-8 text-zinc-500" />
            )}
            <div className="absolute bottom-2 right-2 bg-black/50 p-2 rounded-full backdrop-blur-md border border-white/10">
                <Camera className="w-4 h-4 text-white" />
            </div>
            <input 
              type="file" accept="image/*" 
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
              }}
            />
          </div>

          <div className="space-y-4">
            {/* Campo Nombre */}
            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1 ml-1 tracking-widest">Nombre del Producto</label>
              <input 
                required 
                className="w-full px-6 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-bold text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm"
                value={name} 
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Campo Precio */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1 ml-1 tracking-widest">Precio (C$)</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-zinc-600">C$</span>
                  <input 
                    type="number" 
                    required 
                    className="w-full pl-14 pr-6 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-black text-xl text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm"
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>

              {/* Campo Stock_quantity */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1 ml-1 tracking-widest">Stock</label>
                <div className="relative">
                  <Package className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
                  <input 
                    type="number" 
                    required 
                    className="w-full pl-14 pr-6 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-black text-xl text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm"
                    value={stockQuantity} 
                    onChange={(e) => setStockQuantity(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-black text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-zinc-300 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin h-6 w-6" /> : "ACTUALIZAR PRODUCTO"}
          </button>
        </form>
      </div>
    </div>
  );
}