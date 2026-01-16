import React, { useEffect, useRef, useState } from 'react';
import { AppOptions, LatLngBounds } from '../types';
import { COLOR_PALETTES, SINGLE_COLORS } from '../constants';

declare global {
  interface Window {
    L: any;
    d3: any;
  }
}

interface MapAreaProps {
  isSelecting: boolean;
  onAreaSelected: (bounds: LatLngBounds) => void;
  options: AppOptions;
  triggerGeneration: number;
  onGenerationComplete: () => void;
}

// Utility to get tile coordinates from Lat/Lng and Zoom
const getTileXYZ = (lat: number, lng: number, zoom: number) => {
    const n = Math.pow(2, zoom);
    const x = Math.floor(n * ((lng + 180) / 360));
    const latRad = (lat * Math.PI) / 180;
    const y = Math.floor((n * (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI)) / 2);
    return { x, y, z: zoom };
};

export const MapArea: React.FC<MapAreaProps> = ({ 
  isSelecting, 
  onAreaSelected, 
  options, 
  triggerGeneration,
  onGenerationComplete
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const layerRef = useRef<any>(null);
  const selectionRectRef = useRef<any>(null);
  const contoursLayerRef = useRef<any>(null);
  const [activeLayer, setActiveLayer] = useState<'map' | 'satellite'>('map');

  // Logic refs for drag selection
  const isDraggingRef = useRef(false);
  const startLatLngRef = useRef<any>(null);
  const tempRectRef = useRef<any>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const L = window.L;
    if (!L) return;

    // Create Map
    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([46.57, 7.91], 10); // Alps default view for elevation demo

    L.control.attribution({ position: 'bottomright' }).addTo(map);
    mapInstanceRef.current = map;

    updateLayer(map, 'map');

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Base Layer
  const updateLayer = (map: any, type: 'map' | 'satellite') => {
    const L = window.L;
    if (layerRef.current) map.removeLayer(layerRef.current);

    if (type === 'map') {
      layerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
      }).addTo(map);
    } else {
      layerRef.current = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles © Esri'
      }).addTo(map);
    }
  };

  const handleLayerChange = (type: 'map' | 'satellite') => {
    if (!mapInstanceRef.current || activeLayer === type) return;
    setActiveLayer(type);
    updateLayer(mapInstanceRef.current, type);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!mapInstanceRef.current) return;
    if (direction === 'in') mapInstanceRef.current.zoomIn();
    else mapInstanceRef.current.zoomOut();
  };

  // --- SELECTION LOGIC ---
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const L = window.L;

    // Update cursor
    if (mapContainerRef.current) {
      mapContainerRef.current.style.cursor = isSelecting ? 'crosshair' : 'grab';
    }

    if (!isSelecting) {
      map.dragging.enable();
      return;
    }

    // Disable dragging to allow selection box drawing
    map.dragging.disable();

    const onMouseDown = (e: any) => {
      if (!isSelecting) return;
      isDraggingRef.current = true;
      startLatLngRef.current = e.latlng;
      
      // Remove old selection if exists
      if (selectionRectRef.current) {
        map.removeLayer(selectionRectRef.current);
        selectionRectRef.current = null;
      }
      // Remove old contours
      if (contoursLayerRef.current) {
        map.removeLayer(contoursLayerRef.current);
        contoursLayerRef.current = null;
      }

      // Create temp rect
      tempRectRef.current = L.rectangle([e.latlng, e.latlng], {
        color: '#2563eb',
        weight: 2,
        fillOpacity: 0.2
      }).addTo(map);
    };

    const onMouseMove = (e: any) => {
      if (!isDraggingRef.current || !tempRectRef.current) return;
      tempRectRef.current.setBounds([startLatLngRef.current, e.latlng]);
    };

    const onMouseUp = (e: any) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      
      if (tempRectRef.current) {
        const bounds = tempRectRef.current.getBounds();
        selectionRectRef.current = tempRectRef.current; // Promote temp to perm
        tempRectRef.current = null;

        onAreaSelected(bounds);
        // Re-enable map dragging handled by useEffect dependency change
      }
    };

    map.on('mousedown', onMouseDown);
    map.on('mousemove', onMouseMove);
    map.on('mouseup', onMouseUp);

    return () => {
      map.off('mousedown', onMouseDown);
      map.off('mousemove', onMouseMove);
      map.off('mouseup', onMouseUp);
    };
  }, [isSelecting, onAreaSelected]);

  // --- REAL DATA CONTOUR GENERATION LOGIC ---
  useEffect(() => {
    if (triggerGeneration === 0 || !selectionRectRef.current || !mapInstanceRef.current) return;

    const generate = async () => {
      const L = window.L;
      const d3 = window.d3;
      const bounds = selectionRectRef.current.getBounds();
      const ne = bounds.getNorthEast();
      const sw = bounds.getSouthWest();

      // 1. Determine Tile Range for AWS Terrain Tiles
      // We choose a zoom level that gives us roughly 512px resolution for the area
      // or at least detail better than 100m.
      // Zoom 12 is approx 38m/pixel at equator. 
      // Zoom 13 is approx 19m/pixel.
      // Let's dynamic pick, capping at 14 to avoid massive downloads for large areas
      const mapZoom = mapInstanceRef.current.getZoom();
      const targetZoom = Math.min(Math.max(mapZoom + 2, 10), 13); 
      
      const neTile = getTileXYZ(ne.lat, ne.lng, targetZoom);
      const swTile = getTileXYZ(sw.lat, sw.lng, targetZoom);
      
      const minX = Math.min(swTile.x, neTile.x);
      const maxX = Math.max(swTile.x, neTile.x);
      const minY = Math.min(neTile.y, swTile.y); // Y is flipped in TMS, but standard XYZ is top-left origin. 
      // Standard OSM/AWS Tiles: Y=0 is North. Lat increases as Y decreases.
      const maxY = Math.max(neTile.y, swTile.y);

      // 2. Fetch all tiles
      const tilePromises = [];
      const tileSize = 256;
      const totalWidth = (maxX - minX + 1) * tileSize;
      const totalHeight = (maxY - minY + 1) * tileSize;

      // Limit max processing size
      if ((maxX - minX + 1) * (maxY - minY + 1) > 25) {
          alert("Selected area is too large for high detail. Please select a smaller area or zoom out.");
          onGenerationComplete();
          return;
      }

      for (let x = minX; x <= maxX; x++) {
          for (let y = minY; y <= maxY; y++) {
              const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${targetZoom}/${x}/${y}.png`;
              tilePromises.push(
                  new Promise<{img: HTMLImageElement, x: number, y: number}>((resolve, reject) => {
                      const img = new Image();
                      img.crossOrigin = "Anonymous";
                      img.onload = () => resolve({ img, x: x - minX, y: y - minY });
                      img.onerror = () => reject();
                      img.src = url;
                  })
              );
          }
      }

      try {
          const tiles = await Promise.all(tilePromises);
          
          // 3. Composite tiles onto a canvas
          const canvas = document.createElement('canvas');
          canvas.width = totalWidth;
          canvas.height = totalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error("No canvas context");

          tiles.forEach(t => {
              ctx.drawImage(t.img, t.x * tileSize, t.y * tileSize);
          });

          // 4. Crop to specific LatLng Bounds (pixel precise)
          // Calculate pixel coordinates of the bounds within the total tile area
          const n = Math.pow(2, targetZoom);
          
          const latRadNe = (ne.lat * Math.PI) / 180;
          const worldYNe = (n * (1 - Math.log(Math.tan(latRadNe) + 1 / Math.cos(latRadNe)) / Math.PI)) / 2;
          const worldXNe = n * ((ne.lng + 180) / 360);
          
          const latRadSw = (sw.lat * Math.PI) / 180;
          const worldYSw = (n * (1 - Math.log(Math.tan(latRadSw) + 1 / Math.cos(latRadSw)) / Math.PI)) / 2;
          const worldXSw = n * ((sw.lng + 180) / 360);

          const globalPixelX_W = worldXSw * 256; // West
          const globalPixelX_E = worldXNe * 256; // East
          const globalPixelY_N = worldYNe * 256; // North (lower val)
          const globalPixelY_S = worldYSw * 256; // South (higher val)

          const tileOriginX = minX * 256;
          const tileOriginY = minY * 256;

          const cropX = Math.floor(globalPixelX_W - tileOriginX);
          const cropY = Math.floor(globalPixelY_N - tileOriginY);
          const cropW = Math.ceil(globalPixelX_E - globalPixelX_W);
          const cropH = Math.ceil(globalPixelY_S - globalPixelY_N);

          // 5. Read pixel data from cropped area
          // Resize for performance if needed (e.g. max 500x500)
          const maxDim = 500;
          const scale = Math.min(1, maxDim / Math.max(cropW, cropH));
          const finalW = Math.floor(cropW * scale);
          const finalH = Math.floor(cropH * scale);

          const dataCanvas = document.createElement('canvas');
          dataCanvas.width = finalW;
          dataCanvas.height = finalH;
          const dCtx = dataCanvas.getContext('2d');
          if (!dCtx) throw new Error("No context");

          dCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, finalW, finalH);
          const imageData = dCtx.getImageData(0, 0, finalW, finalH);
          const raw = imageData.data;

          // 6. Convert RGB to Elevation (Meters)
          // Terrarium format: (r * 256 + g + b / 256) - 32768
          const values = new Float32Array(finalW * finalH);
          let minZ = Infinity;
          let maxZ = -Infinity;

          for (let i = 0; i < values.length; i++) {
              const r = raw[i * 4];
              const g = raw[i * 4 + 1];
              const b = raw[i * 4 + 2];
              
              const h = (r * 256 + g + b / 256) - 32768;
              values[i] = h;
              
              if (h < minZ) minZ = h;
              if (h > maxZ) maxZ = h;
          }

          // 7. Generate Contours
          // Ensure we don't have too many intervals if range is huge
          let interval = options.interval;
          if ((maxZ - minZ) / interval > 200) {
              interval = Math.ceil((maxZ - minZ) / 100);
              console.warn(`Interval adjusted to ${interval}m to prevent overflow`);
          }

          const contours = d3.contours()
            .size([finalW, finalH])
            .thresholds(d3.range(Math.floor(minZ), Math.ceil(maxZ), interval))
            (values);

          // 8. Transform to GeoJSON
          // We need to map 0..finalW back to sw.lng..ne.lng
          // and 0..finalH back to ne.lat..sw.lat
          const transformPoint = (p: number[]) => {
             const px = p[0];
             const py = p[1];
             const pctX = px / finalW;
             const pctY = py / finalH;
             
             const lng = sw.lng + pctX * (ne.lng - sw.lng);
             const lat = ne.lat - pctY * (ne.lat - sw.lat); // y goes down, lat goes down
             return [lng, lat];
          };

          // Border detection for clean lines
          const isBorder = (p1: number[], p2: number[]) => {
            const tolerance = 1e-4;
            const x1 = p1[0], y1 = p1[1];
            const x2 = p2[0], y2 = p2[1];
            if (Math.abs(x1 - 0) < tolerance && Math.abs(x2 - 0) < tolerance) return true;
            if (Math.abs(x1 - finalW) < tolerance && Math.abs(x2 - finalW) < tolerance) return true;
            if (Math.abs(y1 - 0) < tolerance && Math.abs(y2 - 0) < tolerance) return true;
            if (Math.abs(y1 - finalH) < tolerance && Math.abs(y2 - finalH) < tolerance) return true;
            return false;
          };

          const geoJsonFeatures = contours.map((c: any) => {
            const lines: number[][][] = [];
            c.coordinates.forEach((polygon: any) => {
                polygon.forEach((ring: any) => {
                    let currentLine: number[][] = [];
                    for (let i = 0; i < ring.length - 1; i++) {
                        const p1 = ring[i];
                        const p2 = ring[i+1];
                        if (isBorder(p1, p2)) {
                            if (currentLine.length > 0) {
                                lines.push(currentLine.map(transformPoint));
                                currentLine = [];
                            }
                        } else {
                            if (currentLine.length === 0) currentLine.push(p1);
                            currentLine.push(p2);
                        }
                    }
                    if (currentLine.length > 0) lines.push(currentLine.map(transformPoint));
                });
            });

            return {
              type: "Feature",
              properties: { value: c.value },
              geometry: {
                type: "MultiLineString",
                coordinates: lines
              }
            };
          });

          // 9. Render
          if (contoursLayerRef.current) {
            mapInstanceRef.current.removeLayer(contoursLayerRef.current);
          }

          const getColor = (value: number) => {
            if (options.colorPalette === 'jet') {
                const t = (value - minZ) / (maxZ - minZ || 1);
                return d3.interpolateTurbo(t); 
            } else if (SINGLE_COLORS.includes(options.colorPalette)) {
                return options.colorPalette;
            }
            return '#ff0000';
          };

          contoursLayerRef.current = L.geoJSON({
            type: "FeatureCollection",
            features: geoJsonFeatures
          }, {
            style: (feature: any) => ({
              color: getColor(feature.properties.value),
              weight: 2,
              opacity: 1,
              lineJoin: 'round'
            })
          }).addTo(mapInstanceRef.current);
          
          // Fit bounds
          mapInstanceRef.current.fitBounds(bounds);

      } catch (err) {
          console.error("Failed to fetch tiles or generate contours", err);
          alert("Error generating contours. Please try a smaller area.");
      } finally {
          onGenerationComplete();
      }
    };

    setTimeout(generate, 100);

  }, [triggerGeneration, options]);

  return (
    <div className="w-full h-full bg-gray-100 relative group overflow-hidden">
      
      {/* Map Container */}
      <div ref={mapContainerRef} className="absolute inset-0 z-0" style={{ zIndex: 0 }} />

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-[400]">
        <button 
          onClick={() => handleLayerChange('map')}
          className={`p-2 shadow rounded font-bold text-sm transition-colors ${activeLayer === 'map' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
        >
          Map
        </button>
        <button 
          onClick={() => handleLayerChange('satellite')}
          className={`p-2 shadow rounded font-bold text-sm transition-colors ${activeLayer === 'satellite' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
        >
          Satellite
        </button>
      </div>
      
      <div className="absolute bottom-6 right-4 flex flex-col gap-2 z-[400]">
         <button 
            onClick={() => handleZoom('in')}
            className="bg-white w-8 h-8 flex items-center justify-center shadow rounded hover:bg-gray-50 text-2xl font-bold text-gray-600 active:bg-gray-200"
         >
          +
        </button>
         <button 
            onClick={() => handleZoom('out')}
            className="bg-white w-8 h-8 flex items-center justify-center shadow rounded hover:bg-gray-50 text-2xl font-bold text-gray-600 active:bg-gray-200"
         >
          -
        </button>
      </div>
    </div>
  );
};