import React from 'react';
import { X, Ruler } from 'lucide-react';

interface SizeGuideModalProps {
  onClose: () => void;
  category?: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ onClose, category }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white bg-zinc-900 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Ruler className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white uppercase tracking-wider">
              Royal Prime Streetwear Size Guide
            </h3>
            <p className="text-xs text-zinc-400">
              Designed for authentic boxy & drop-shoulder oversized streetwear fit.
            </p>
          </div>
        </div>

        <div className="space-y-6 text-xs text-zinc-300">
          {/* Tops / Hoodies Table */}
          <div>
            <h4 className="font-bold text-amber-400 uppercase mb-2 tracking-wider">
              T-Shirts, Hoodies & Tops (Inches)
            </h4>
            <div className="overflow-x-auto border border-zinc-800 rounded-2xl bg-zinc-900/50">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900 text-amber-400 font-bold">
                    <th className="p-3">Size</th>
                    <th className="p-3">Chest (Inches)</th>
                    <th className="p-3">Length</th>
                    <th className="p-3">Shoulder Drop</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  <tr>
                    <td className="p-3 font-bold text-white">S</td>
                    <td className="p-3">42"</td>
                    <td className="p-3">28"</td>
                    <td className="p-3">21"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">M</td>
                    <td className="p-3">44"</td>
                    <td className="p-3">29"</td>
                    <td className="p-3">22"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">L</td>
                    <td className="p-3">46"</td>
                    <td className="p-3">30"</td>
                    <td className="p-3">23"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">XL</td>
                    <td className="p-3">48"</td>
                    <td className="p-3">31"</td>
                    <td className="p-3">24"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">XXL</td>
                    <td className="p-3">50"</td>
                    <td className="p-3">32"</td>
                    <td className="p-3">25"</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottoms / Baggy / Cargo Table */}
          <div>
            <h4 className="font-bold text-amber-400 uppercase mb-2 tracking-wider">
              Baggy Denim, Cargos & Track Pants (Waist Inches)
            </h4>
            <div className="overflow-x-auto border border-zinc-800 rounded-2xl bg-zinc-900/50">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900 text-amber-400 font-bold">
                    <th className="p-3">Size</th>
                    <th className="p-3">Waist (Inches)</th>
                    <th className="p-3">Inseam</th>
                    <th className="p-3">Thigh Sweep</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  <tr>
                    <td className="p-3 font-bold text-white">S</td>
                    <td className="p-3">28" - 30"</td>
                    <td className="p-3">30"</td>
                    <td className="p-3">26"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">M</td>
                    <td className="p-3">30" - 32"</td>
                    <td className="p-3">31"</td>
                    <td className="p-3">27"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">L</td>
                    <td className="p-3">32" - 34"</td>
                    <td className="p-3">32"</td>
                    <td className="p-3">28"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">XL</td>
                    <td className="p-3">34" - 36"</td>
                    <td className="p-3">32.5"</td>
                    <td className="p-3">29"</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">XXL</td>
                    <td className="p-3">36" - 38"</td>
                    <td className="p-3">33"</td>
                    <td className="p-3">30"</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-800 text-[11px] text-zinc-400 leading-relaxed">
            <span className="font-bold text-white">Fit Recommendation:</span> All Royal Prime apparel is pre-cut with an intentional relaxed streetwear silhouette. If you prefer a standard regular fit, choose one size smaller than your usual.
          </div>
        </div>
      </div>
    </div>
  );
};
