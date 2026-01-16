import React from 'react';
import { Menu, Map as MapIcon } from 'lucide-react';

interface HeaderProps {
  onOpenPricing: () => void;
  onOpenMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPricing, onOpenMenu }) => {
  return (
    <header className="flex justify-between items-center bg-blue-600 text-white p-3 shadow-md z-20 relative">
      <div className="flex items-center gap-2">
        <MapIcon className="w-6 h-6" />
        <h1 className="text-xl font-bold tracking-tight">ContourMap.app</h1>
      </div>
      <div className="flex items-center gap-6">
        <button 
          onClick={onOpenPricing}
          className="hover:text-blue-100 font-medium transition-colors cursor-pointer"
        >
          Pricing
        </button>
        <button 
          onClick={onOpenMenu}
          className="hover:bg-blue-700 p-1 rounded transition-colors"
          aria-label="Menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
};