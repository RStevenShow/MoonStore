"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, LogOut, Shirt, Edit, Trash2, QrCode, Loader2, Package, Search } from "lucide-react";
import Image from "next/image";

// Componentes
import { AddProductModal } from "@/components/AddProductModal";
import { EditProductModal } from "@/components/EditProductModal";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { QrModal } from "@/components/QrModal";

export default function AdminDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  // Estado para la búsqueda en tiempo real
  const [searchTerm, setSearchTerm] = useState("");
  
  // Estados para Control de Modales
  const [activeModal, setActiveModal] = useState<"add" | "edit" | "delete" | "qr" | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // 1. Cargar productos desde Supabase
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      if (data) setProducts(data);
    } catch (err) {
      console.error("Error cargando inventario:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Validación de sesión
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        window.location.href = "/";
        return;
      }
      setCheckingAuth(false);
      fetchProducts();
    };
    checkSession();
  }, [fetchProducts]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const handleAction = (type: "edit" | "delete" | "qr", product: any) => {
    setSelectedProduct(product);
    setActiveModal(type);
  };

  // 3. Lógica de Eliminación (DB + Storage)
  const handleConfirmDelete = async () => {
    if (!selectedProduct) return;
    setDeleteLoading(true);
    try {
      const { error: dbError } = await supabase.from("products").delete().eq("id", selectedProduct.id);
      if (dbError) throw dbError;

      if (selectedProduct.image_url) {
        const fileName = selectedProduct.image_url.split("/").pop();
        if (fileName) await supabase.storage.from("product-images").remove([fileName]);
      }
      
      await fetchProducts();
      setActiveModal(null);
      setSelectedProduct(null);
    } catch (err) {
      alert("Error al eliminar el producto");
    } finally {
      setDeleteLoading(false);
    }
  };

  // --- 4. LÓGICA DE FILTRADO ---
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (checkingAuth) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50">
      <Loader2 className="animate-spin w-8 h-8 text-black" />
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 pb-20 font-sans">
      {/* Header con Icono */}
      <header className="sticky top-0 z-30 bg-white border-b border-zinc-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 overflow-hidden rounded-xl bg-black shadow-lg shadow-zinc-200">
            <Image src="/Icon1.png" alt="MoonStore Logo" fill className="object-contain p-1.5" priority />
          </div>
          <h1 className="font-black text-2xl tracking-tighter text-black italic uppercase">MoonStore</h1>
        </div>
        <button 
          onClick={handleLogout} 
          className="p-3 bg-zinc-100 text-zinc-500 hover:bg-red-50 hover:text-red-600 rounded-2xl transition-all active:scale-90"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Barra de Título y Herramientas */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div className="w-full md:w-auto">
            <h2 className="text-3xl font-black text-zinc-900 italic uppercase leading-none">Inventario</h2>
            <p className="text-zinc-500 font-medium mt-1">Gestión de stock MoonStore Pro</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            {/* Buscador de Alto Contraste */}
            <div className="relative flex-grow sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="text"
                placeholder="Buscar por nombre..."
                className="w-full pl-12 pr-4 py-4 bg-zinc-200 border border-zinc-300 rounded-2xl outline-none font-bold text-zinc-900 focus:ring-2 focus:ring-black focus:bg-white transition-all shadow-sm placeholder:text-zinc-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button 
              onClick={() => setActiveModal("add")} 
              className="bg-black text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all uppercase tracking-widest text-sm"
            >
              <Plus className="w-6 h-6" /> AGREGAR
            </button>
          </div>
        </div>

        {/* Grid de Productos */}
        <div className="grid grid-cols-1 gap-4">
          {loading ? (
             <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-zinc-200 shadow-inner">
               <Loader2 className="animate-spin mx-auto h-8 w-8 text-zinc-300" />
               <p className="mt-4 text-zinc-400 font-bold uppercase text-[10px] tracking-[0.2em]">Actualizando stock...</p>
             </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-zinc-300 shadow-inner">
               <Package className="mx-auto h-12 w-12 text-zinc-200 mb-4" />
               <p className="text-zinc-400 font-bold uppercase text-xs tracking-widest italic">
                 {searchTerm ? `Sin resultados para "${searchTerm}"` : "No hay productos en inventario"}
               </p>
            </div>
          ) : (
            filteredProducts.map((item) => (
              <div key={item.id} className="bg-white p-5 rounded-[2.5rem] border border-zinc-100 shadow-sm flex flex-col md:grid md:grid-cols-7 md:items-center gap-6 hover:shadow-md transition-all group">
                
                {/* 1. Previsualización */}
                <div className="relative w-28 h-28 rounded-3xl overflow-hidden bg-zinc-50 border border-zinc-100 mx-auto md:mx-0 shadow-inner flex-shrink-0">
                  <Image src={item.image_url || "/Icon1.png"} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>

                {/* 2. Información */}
                <div className="md:col-span-2 text-center md:text-left">
                  <h3 className="font-black text-xl text-zinc-900 uppercase italic leading-tight">{item.name}</h3>
                  <p className="text-zinc-400 text-[10px] font-black tracking-widest uppercase mt-1">ID: {item.id.slice(0,8)}</p>
                </div>

                {/* 3. Finanzas */}
                <div className="text-center md:text-left font-black text-2xl text-black italic">
                  <span className="text-sm mr-1 not-italic text-zinc-400 font-bold">C$</span>{item.price_nio}
                </div>

                {/* 4. Stock */}
                <div className="text-center md:text-left">
                  <div className={`font-black text-2xl flex items-center justify-center md:justify-start gap-2 ${item.stock_quantity <= 5 ? 'text-red-500 animate-pulse' : 'text-zinc-900'}`}>
                    {item.stock_quantity}
                    <span className="text-[10px] font-black uppercase tracking-tighter text-zinc-400">uds</span>
                  </div>
                </div>

                {/* 5. QR */}
                <button 
                  onClick={() => handleAction("qr", item)} 
                  className="bg-zinc-950 text-white px-4 py-3 rounded-2xl text-[10px] font-black flex items-center justify-center gap-2 uppercase tracking-widest active:scale-95 transition-all shadow-lg hover:bg-black"
                >
                  <QrCode className="w-5 h-5" /> VER QR
                </button>

                {/* 6. CRUD */}
                <div className="flex justify-center md:justify-end gap-3">
                  <button onClick={() => handleAction("edit", item)} className="bg-zinc-100 p-4 rounded-2xl text-zinc-600 hover:bg-zinc-200 active:scale-90 transition-all"><Edit className="w-5 h-5" /></button>
                  <button onClick={() => handleAction("delete", item)} className="bg-red-50 p-4 rounded-2xl text-red-500 hover:bg-red-500 hover:text-white active:scale-90 transition-all shadow-sm"><Trash2 className="w-5 h-5" /></button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* RENDERIZADO DE MODALES */}
      <AddProductModal isOpen={activeModal === "add"} onClose={() => setActiveModal(null)} onRefresh={fetchProducts} />
      <EditProductModal isOpen={activeModal === "edit"} onClose={() => setActiveModal(null)} onRefresh={fetchProducts} product={selectedProduct} />
      <ConfirmDeleteModal isOpen={activeModal === "delete"} onClose={() => setActiveModal(null)} onConfirm={handleConfirmDelete} productName={selectedProduct?.name} loading={deleteLoading} />
      <QrModal isOpen={activeModal === "qr"} onClose={() => setActiveModal(null)} product={selectedProduct} />
    </div>
  );
}