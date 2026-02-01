"use client";
import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { X, Download, Shirt } from "lucide-react";

export function QrModal({ isOpen, onClose, product }: any) {
  const qrRef = useRef<SVGSVGElement>(null);

  if (!isOpen || !product) return null;

  const downloadQR = () => {
    const svg = qrRef.current;
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = 500;
      canvas.height = 500;
      if (ctx) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, 500, 500);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `QR-${product.name}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/70 backdrop-blur-md p-0 md:p-4">
      <div className="bg-white w-full max-w-sm rounded-t-[3rem] md:rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Shirt className="text-white w-4 h-4" />
            </div>
            <span className="font-black italic uppercase text-sm tracking-tighter">
              Etiqueta MoonStore
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-zinc-100 rounded-full text-zinc-400"
          >
            <X />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <div className="bg-zinc-50 p-6 rounded-[2.5rem] border border-zinc-100 mb-6 shadow-inner">
            <QRCodeSVG
              ref={qrRef}
              // Asegúrate de usar product.id sin recortes
              value={`https://moon-store-phi.vercel.app/product/${product.id}`}
              size={200}
              level={"H"}
              includeMargin={true}
            />
          </div>

          <div className="text-center mb-8">
            <h3 className="text-2xl font-black uppercase italic leading-tight text-zinc-900">
              {product.name}
            </h3>
            <p className="text-zinc-500 font-bold text-xl mt-1">
              C$ {product.price_nio}
            </p>
          </div>

          <button
            onClick={downloadQR}
            className="w-full bg-black text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Download className="w-6 h-6" /> DESCARGAR ETIQUETA
          </button>

          <p className="mt-4 text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
            Listo para impresión de etiquetas
          </p>
        </div>
      </div>
    </div>
  );
}
