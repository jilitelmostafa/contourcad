import React, { useState } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MapArea } from './components/MapArea';
import { 
  PricingModal, 
  MenuModal, 
  SamplesModal, 
  DownloadReadyModal,
  FAQModal
} from './components/Modals';
import { AppOptions, ModalType, LatLngBounds } from './types';

function App() {
  const [modal, setModal] = useState<ModalType>(null);
  const [options, setOptions] = useState<AppOptions>({
    interval: 50, // Default to a safe interval for real data
    unit: 'm',
    showRoads: false,
    colorPalette: 'jet',
    reverseColors: false,
    boldInterval: 5,
    labelMode: 'bold',
    detailLevel: 'standard',
    drawingType: 'rect'
  });

  // Map Interaction State
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedBounds, setSelectedBounds] = useState<LatLngBounds | null>(null);
  const [triggerGenerationCount, setTriggerGenerationCount] = useState(0);

  const [isPaid, setIsPaid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectAreaClick = () => {
    setIsSelecting(true);
    setSelectedBounds(null); // Reset previous selection
  };

  const handleAreaSelected = (bounds: LatLngBounds) => {
    setSelectedBounds(bounds);
    setIsSelecting(false);
  };

  const handleGenerate = () => {
    if (!selectedBounds) {
        alert("Please click 'Select Area' and draw a rectangle on the map first.");
        return;
    }
    setIsLoading(true);
    // Trigger generation in MapArea via useEffect dependency
    setTriggerGenerationCount(prev => prev + 1);
  };

  const handleGenerationComplete = () => {
      setIsLoading(false);
  };

  const handleExport = (format: string) => {
    if (!isPaid && format !== 'share') {
        setModal('pricing');
        return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
        setIsLoading(false);
        setModal('download');
    }, 1000);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
      <Header 
        onOpenPricing={() => setModal('pricing')}
        onOpenMenu={() => setModal('menu')}
      />
      
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar 
            options={options}
            setOptions={setOptions}
            onGenerate={handleGenerate}
            onSelectArea={handleSelectAreaClick}
            isPaid={isPaid}
            onOpenSamples={() => setModal('samples')}
            onExport={handleExport}
        />
        
        <main className="flex-1 relative">
            <MapArea 
                isSelecting={isSelecting}
                onAreaSelected={handleAreaSelected}
                options={options}
                triggerGeneration={triggerGenerationCount}
                onGenerationComplete={handleGenerationComplete}
            />
            
            {/* Contextual Overlay Instructions */}
            {isSelecting && (
                <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[500] bg-blue-600 text-white px-6 py-2 rounded-full shadow-lg font-bold animate-pulse pointer-events-none">
                    Click and drag to select an area
                </div>
            )}
            
            {/* Loading Overlay */}
            {isLoading && (
                <div className="absolute inset-0 bg-black/50 z-[1000] flex items-center justify-center backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
                        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                        <span className="font-medium text-gray-800">Fetching AWS Terrain Data & Generating...</span>
                    </div>
                </div>
            )}
        </main>
      </div>

      {/* Modals */}
      {modal === 'pricing' && <PricingModal onClose={() => setModal(null)} />}
      {modal === 'menu' && <MenuModal onClose={() => setModal(null)} onOpenSamples={() => setModal('samples')} onOpenFAQ={() => setModal('faq')} />}
      {modal === 'samples' && <SamplesModal onClose={() => setModal(null)} />}
      {modal === 'download' && <DownloadReadyModal onClose={() => setModal(null)} />}
      {modal === 'faq' && <FAQModal onClose={() => setModal(null)} />}

    </div>
  );
}

export default App;