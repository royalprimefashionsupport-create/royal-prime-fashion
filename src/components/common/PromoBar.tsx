import React from 'react';
import { Sparkles, Truck } from 'lucide-react';

export const PromoBar: React.FC = () => {
  return (
    <div className="bg-[#050505] border-b border-[#FFB000]/30 text-[#FFB000] text-[11px] sm:text-xs py-2 px-4 text-center font-extrabold tracking-widest uppercase flex items-center justify-center gap-2 overflow-hidden select-none">
      <Sparkles className="w-3.5 h-3.5 text-[#FFB000] animate-pulse shrink-0" />
      <span className="truncate">
        ✦ ROYAL PRIME FASHION &bull; FREE EXPRESS SHIPPING ON ORDERS OVER &#8377;1,999 ✦
      </span>
      <Truck className="w-3.5 h-3.5 text-[#FFB000] shrink-0 hidden sm:inline-block" />
    </div>
  );
};

