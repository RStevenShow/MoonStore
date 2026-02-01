"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, Loader2, Camera, Package } from "lucide-react";

export function AddProductModal({ isOpen, onClose, onRefresh }: any) {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0"); // Nuevo estado para stock

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = "";

      // 1. Subir la foto al Storage si existe
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("product-images")
          .getPublicUrl(filePath);
        
        imageUrl = publicUrl;
      }

      // 2. Guardar en la tabla de productos usando stock_quantity
      const { error } = await supabase.from("products").insert([
        { 
          name, 
          price_nio: parseFloat(price), 
          stock_quantity: parseInt(stockQuantity), // Vinculado a tu tabla
          image_url: imageUrl 
        },
      ]);

      if (error) throw error;

      onRefresh(); 
      onClose();   
      // Limpiar campos
      setName(""); setPrice(""); setStockQuantity("0"); setFile(null); setPreview(null);
    } catch (err) {
      alert("Error al guardar en MoonStore. Revisa la consola.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-[2.5rem] md:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[95vh]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-black italic uppercase italic">Nueva Camisa</h2>
          <button onClick={onClose} className="p-2 bg-zinc-100 rounded-full text-zinc-400 active:scale-90 transition-transform">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Selector de Imagen Oscuro */}
          <div className="relative group">
            <div className={`w-full h-44 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all ${preview ? 'border-zinc-900 bg-zinc-900' : 'border-zinc-300 bg-zinc-200 shadow-inner'}`}>
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-zinc-500">
                  <Camera className="w-10 h-10 mb-2" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Añadir Fotografía</span>
                </div>
              )}
              <input 
                type="file" accept="image/*" 
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* Input Nombre (Fondo Oscuro) */}
          <div>
            <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1 ml-1 tracking-widest text-zinc-400">Nombre del Producto</label>
            <input 
              required className="w-full px-6 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-bold text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm"
              placeholder="Ej: Oversize Moon Black"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Input Precio */}
            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1 ml-1 tracking-widest text-zinc-400">Precio (C$)</label>
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-zinc-500">C$</span>
                <input 
                  type="number" required 
                  className="w-full pl-14 pr-6 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-black text-xl text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm"
                  placeholder="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </div>

            {/* Input Stock */}
            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1 ml-1 tracking-widest text-zinc-400">Cantidad</label>
              <div className="relative">
                <Package className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input 
                  type="number" required 
                  className="w-full pl-14 pr-6 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-black text-xl text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm"
                  placeholder="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-black text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-zinc-300 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center"
          >
            {loading ? <Loader2 className="animate-spin h-6 w-6" /> : "REGISTRAR EN MOONSTORE"}
          </button>
        </form>
      </div>
    </div>
  );
}