import React, { useState } from 'react';
import { 
  CheckCircle, 
  Download, 
  Info, 
  Settings, 
  ChevronDown, 
  Image, 
  Globe, 
  FileCode, 
  FileText,
  MousePointer2
} from 'lucide-react';
import { AppOptions, DrawingType, UnitType, DetailLevel, LabelMode } from '../types';
import { COLOR_PALETTES, SINGLE_COLORS, INTERVAL_OPTIONS, BOLD_INTERVAL_OPTIONS } from '../constants';

interface SidebarProps {
  options: AppOptions;
  setOptions: React.Dispatch<React.SetStateAction<AppOptions>>;
  onGenerate: () => void;
  onSelectArea: () => void;
  isPaid: boolean;
  onOpenSamples: () => void;
  onExport: (format: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  options,
  setOptions,
  onGenerate,
  onSelectArea,
  isPaid,
  onOpenSamples,
  onExport
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showColorDropdown, setShowColorDropdown] = useState(false);

  const updateOption = <K extends keyof AppOptions>(key: K, value: AppOptions[K]) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="w-full md:w-96 bg-white border-r border-gray-200 flex flex-col h-full overflow-y-auto shrink-0 shadow-xl z-10">
      <div className="p-4 space-y-4">
        
        {/* Status Buttons */}
        <div className="space-y-2">
            <button 
              onClick={onSelectArea}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors flex items-center justify-center gap-2"
            >
              <MousePointer2 size={18} />
              1. Select Area
            </button>

            <button 
                onClick={onGenerate}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded transition-colors shadow-sm"
            >
                2. Generate Preview
            </button>
            
            {isPaid && (
                 <div className="w-full bg-gray-100 text-gray-600 font-semibold py-1 px-4 rounded flex items-center justify-center gap-2 cursor-default text-xs">
                    Paid Plan Active <CheckCircle size={14} />
                 </div>
            )}
        </div>

        <hr className="border-gray-200" />

        {/* Basic Options */}
        <div className="space-y-4">
          
          {/* Interval */}
          <div className="flex justify-between items-center">
            <span className="text-gray-700 font-medium">Contour Every</span>
            <div className="flex gap-2">
                <select 
                    value={options.interval}
                    onChange={(e) => updateOption('interval', Number(e.target.value))}
                    className="form-select border border-gray-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                >
                    {INTERVAL_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label} {options.unit}</option>
                    ))}
                </select>
                <select
                     value={options.unit}
                     onChange={(e) => updateOption('unit', e.target.value as UnitType)}
                     className="form-select border border-gray-300 rounded px-2 py-1 text-sm bg-gray-50"
                >
                    <option value="m">m</option>
                    <option value="ft">ft</option>
                </select>
            </div>
          </div>

          {/* Roads & Structures */}
          <div className="flex justify-between items-center group relative">
            <span className="text-gray-700 font-medium flex items-center gap-1">
                Roads & Structures
                <Info size={14} className="text-gray-400 cursor-help" />
            </span>
            <select 
                value={options.showRoads ? "on" : "off"}
                onChange={(e) => updateOption('showRoads', e.target.value === 'on')}
                className="border border-gray-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
            >
                <option value="off">Off</option>
                <option value="on">On</option>
            </select>
          </div>

          {/* Color Palette */}
          <div className="flex justify-between items-center relative">
            <span className="text-gray-700 font-medium">Colors</span>
            
            <div className="relative">
                <button 
                    onClick={() => setShowColorDropdown(!showColorDropdown)}
                    className="border border-gray-300 rounded p-1 w-24 flex items-center justify-center bg-white hover:bg-gray-50"
                >
                    <div className="h-4 w-full rounded-sm bg-gradient-to-r from-blue-700 via-yellow-400 to-red-600"></div>
                </button>

                {showColorDropdown && (
                    <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded shadow-xl p-3 z-50">
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <h6 className="text-xs font-bold text-gray-500 mb-2 uppercase text-center">Palettes</h6>
                                <div className="space-y-1">
                                    {COLOR_PALETTES.map(palette => (
                                        <button 
                                            key={palette.id}
                                            onClick={() => {
                                                updateOption('colorPalette', palette.id);
                                                setShowColorDropdown(false);
                                            }}
                                            className="w-full h-6 rounded border border-gray-200 hover:scale-105 transition-transform"
                                            style={{
                                                background: `linear-gradient(to right, ${palette.colors.join(',')})`
                                            }}
                                            title={palette.name}
                                        />
                                    ))}
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                    <input 
                                        type="checkbox" 
                                        id="revColors"
                                        checked={options.reverseColors}
                                        onChange={(e) => updateOption('reverseColors', e.target.checked)}
                                        className="rounded text-blue-600"
                                    />
                                    <label htmlFor="revColors" className="text-xs text-gray-600">Reverse</label>
                                </div>
                            </div>
                            <div className="w-24">
                                <h6 className="text-xs font-bold text-gray-500 mb-2 uppercase text-center">Solid</h6>
                                <div className="grid grid-cols-3 gap-1">
                                    {SINGLE_COLORS.map(color => (
                                        <button
                                            key={color}
                                            onClick={() => {
                                                updateOption('colorPalette', color);
                                                setShowColorDropdown(false);
                                            }}
                                            className="w-full aspect-square rounded border border-gray-200 hover:scale-110 transition-transform"
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
          </div>

          {/* More Options Toggle */}
          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full text-left text-blue-600 text-sm font-medium flex items-center gap-1 hover:underline"
          >
            <Settings size={14} />
            {showAdvanced ? 'Less Options' : 'More Options'}
          </button>

          {/* Advanced Options */}
          {showAdvanced && (
            <div className="bg-gray-50 p-3 rounded border border-gray-200 space-y-3 animate-in fade-in slide-in-from-top-2">
                
                <div className="flex justify-between items-center text-sm">
                    <span>Bold Interval</span>
                    <select 
                        value={options.boldInterval}
                        onChange={(e) => updateOption('boldInterval', Number(e.target.value))}
                        className="border border-gray-300 rounded px-1 py-0.5 w-28"
                    >
                        {BOLD_INTERVAL_OPTIONS.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span>Labels</span>
                    <select 
                        value={options.labelMode}
                        onChange={(e) => updateOption('labelMode', e.target.value as LabelMode)}
                        className="border border-gray-300 rounded px-1 py-0.5 w-28"
                    >
                        <option value="bold">Bold Only</option>
                        <option value="all">All Lines</option>
                        <option value="none">None</option>
                    </select>
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center gap-1">
                        Detail Level
                        <Info size={12} className="text-gray-400" />
                    </span>
                    <select 
                        value={options.detailLevel}
                        onChange={(e) => updateOption('detailLevel', e.target.value as DetailLevel)}
                        className="border border-gray-300 rounded px-1 py-0.5 w-28"
                    >
                        <option value="standard">Standard</option>
                        <option value="lidar">High (LiDAR)</option>
                    </select>
                </div>

                <div className="flex justify-between items-center text-sm">
                    <span>Selection Type</span>
                    <select 
                        value={options.drawingType}
                        onChange={(e) => updateOption('drawingType', e.target.value as DrawingType)}
                        className="border border-gray-300 rounded px-1 py-0.5 w-28"
                    >
                        <option value="rect">Rectangle</option>
                        <option value="polygon">Free / Polygon</option>
                    </select>
                </div>
            </div>
          )}

        </div>

        <div className="pt-2">
            <button 
                onClick={() => onExport('share')}
                className="w-full border-2 border-dashed border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-800 font-medium py-2 px-4 rounded transition-colors mb-4"
            >
                Save & Share Map
            </button>

            <div className="relative group">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded flex items-center justify-between transition-colors">
                    <span>Export As...</span>
                    <ChevronDown size={20} />
                </button>
                
                {/* Export Dropdown (simulated as always accessible for simplicity or hover based) */}
                <div className="hidden group-hover:block absolute bottom-full left-0 w-full bg-white shadow-xl rounded border border-gray-200 mb-1 z-50 overflow-hidden">
                    <div className="p-2">
                        <div className="text-xs font-bold text-gray-500 uppercase px-2 py-1">Maps</div>
                        <button onClick={() => onExport('image')} className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2 text-sm text-gray-700">
                            <Image size={16} /> High Res Image
                        </button>
                        <button onClick={() => onExport('kmz')} className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2 text-sm text-gray-700">
                            <Globe size={16} /> Google Earth (KMZ)
                        </button>
                        
                        <div className="border-t my-1"></div>
                        <div className="text-xs font-bold text-gray-500 uppercase px-2 py-1">CAD & GIS</div>
                        <button onClick={() => onExport('dwg')} className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2 text-sm text-gray-700">
                            <FileCode size={16} /> DWG / DXF
                        </button>
                        <button onClick={() => onExport('svg')} className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2 text-sm text-gray-700">
                            <FileCode size={16} /> SVG
                        </button>
                        <button onClick={() => onExport('shapefile')} className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2 text-sm text-gray-700">
                            <FileText size={16} /> Shapefile / GeoJSON
                        </button>

                        <div className="border-t my-1"></div>
                        <button onClick={onOpenSamples} className="w-full text-left px-2 py-2 hover:bg-blue-50 rounded flex items-center gap-2 text-sm text-blue-600 font-medium">
                            <Download size={16} /> See Sample Exports
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div className="text-xs text-gray-500 text-center mt-auto pb-2">
           *DO NOT close this page before downloading
        </div>
      </div>
    </div>
  );
};