import React from 'react';
import { X, Check, Copy, Download, Info, ChevronRight } from 'lucide-react';
import { ModalType } from '../types';

interface ModalWrapperProps {
  children: React.ReactNode;
  onClose: () => void;
  title?: string;
  maxWidth?: string;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ children, onClose, title, maxWidth = "max-w-lg" }) => (
  <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
    <div className={`bg-white rounded-lg shadow-2xl w-full ${maxWidth} overflow-hidden relative flex flex-col max-h-[90vh]`}>
      <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
        <h3 className="text-xl font-bold text-gray-800">{title || 'ContourMap.app'}</h3>
        <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1 transition-colors"
        >
            <X size={24} />
        </button>
      </div>
      <div className="overflow-y-auto p-4 md:p-6">
        {children}
      </div>
    </div>
  </div>
);

// --- Pricing Modal ---
export const PricingModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [plan, setPlan] = React.useState<'single' | 'unlimited'>('single');

    return (
        <ModalWrapper onClose={onClose} title="Upgrade Plan">
             <div className="text-center mb-6">
                <p className="text-gray-500 mt-1">Unlock professional features instantly</p>
             </div>

             <div className="space-y-4">
                <div 
                    onClick={() => setPlan('single')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${plan === 'single' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}
                >
                    <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                            <input type="radio" checked={plan === 'single'} onChange={() => {}} className="text-blue-600" />
                            <span className="font-bold text-lg">Single Map</span>
                        </div>
                        <span className="font-bold text-xl">$9</span>
                    </div>
                </div>

                <div className="space-y-2 pl-4 text-sm text-gray-700">
                    {['High Resolution Image', 'Google Earth File (KMZ)', 'Online Shareable Map', 'DWG, DXF & SVG', 'Shapefile & GeoJSON'].map(f => (
                        <div key={f} className="flex items-center gap-2">
                            <Check size={16} className="text-green-500" /> {f}
                        </div>
                    ))}
                </div>

                <div 
                    onClick={() => setPlan('unlimited')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all mt-6 ${plan === 'unlimited' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}
                >
                    <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                            <input type="radio" checked={plan === 'unlimited'} onChange={() => {}} className="text-blue-600" />
                            <span className="font-bold text-lg">1 Year Unlimited</span>
                        </div>
                        <span className="font-bold text-xl">$95</span>
                    </div>
                </div>
                
                 <div className="space-y-2 pl-4 text-sm text-gray-700">
                    <div className="flex items-center gap-2"><Check size={16} className="text-green-500" /> Everything in Single Map</div>
                    <div className="flex items-center gap-2"><Check size={16} className="text-green-500" /> Unlimited Locations & Downloads</div>
                    <div className="flex items-center gap-2"><Check size={16} className="text-green-500" /> Team Sharing Allowed</div>
                </div>
             </div>

             <div className="mt-8">
                <button className="w-full bg-[#FFC439] hover:bg-[#F4BB29] text-black font-bold py-3 rounded-full shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-95">
                    <span className="italic font-serif font-bold text-blue-900">Pay</span>
                    <span className="italic font-serif font-bold text-blue-400">Pal</span>
                </button>
                <div className="text-center mt-3">
                     <label className="flex items-center justify-center gap-2 text-xs text-gray-500">
                        <input type="checkbox" /> I agree to the terms and privacy policy
                     </label>
                </div>
             </div>
        </ModalWrapper>
    );
}

// --- Samples Modal ---
export const SamplesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <ModalWrapper onClose={onClose} title="Sample Downloads">
        <div className="space-y-4">
            <p className="text-gray-600 mb-4">Download these sample files to test compatibility with your software.</p>
            
            <h4 className="font-bold text-gray-900 border-b pb-1">Visual Maps</h4>
            <div className="grid gap-2">
                <button className="flex items-center justify-between p-3 border rounded hover:bg-gray-50 text-blue-600">
                    <span>High Resolution Image (JPG)</span>
                    <Download size={18} />
                </button>
                <button className="flex items-center justify-between p-3 border rounded hover:bg-gray-50 text-blue-600">
                    <span>Google Earth (KMZ)</span>
                    <Download size={18} />
                </button>
            </div>

            <h4 className="font-bold text-gray-900 border-b pb-1 mt-4">CAD & GIS Data</h4>
            <div className="grid gap-2">
                <button className="flex items-center justify-between p-3 border rounded hover:bg-gray-50 text-blue-600">
                    <span>AutoCAD (DWG)</span>
                    <Download size={18} />
                </button>
                <button className="flex items-center justify-between p-3 border rounded hover:bg-gray-50 text-blue-600">
                    <span>Shapefile (ZIP)</span>
                    <Download size={18} />
                </button>
            </div>
        </div>
    </ModalWrapper>
);

// --- Menu Modal ---
export const MenuModal: React.FC<{ onClose: () => void, onOpenSamples: () => void, onOpenFAQ: () => void }> = ({ onClose, onOpenSamples, onOpenFAQ }) => (
    <ModalWrapper onClose={onClose} title="Menu">
        <div className="space-y-2">
             <button onClick={() => { onClose(); onOpenSamples(); }} className="w-full flex items-center justify-between p-3 hover:bg-gray-100 rounded text-gray-800 font-medium">
                <span>See Sample Maps & Files</span>
                <ChevronRight size={16} className="text-gray-400" />
             </button>
             <button onClick={() => { onClose(); onOpenFAQ(); }} className="w-full flex items-center justify-between p-3 hover:bg-gray-100 rounded text-gray-800 font-medium">
                <span>Frequently Asked Questions</span>
                <ChevronRight size={16} className="text-gray-400" />
             </button>
             <button className="w-full flex items-center justify-between p-3 hover:bg-gray-100 rounded text-gray-800 font-medium">
                <span>Guide: Maps for Permaculture</span>
                <ChevronRight size={16} className="text-gray-400" />
             </button>
             <button className="w-full flex items-center justify-between p-3 hover:bg-gray-100 rounded text-gray-800 font-medium">
                <span>How to use Google Earth</span>
                <ChevronRight size={16} className="text-gray-400" />
             </button>
             <div className="border-t my-2"></div>
             <div className="p-3">
                <h5 className="font-bold text-gray-900">Contact Us</h5>
                <p className="text-gray-600 mt-1">contact@contourmap.app</p>
             </div>
        </div>
    </ModalWrapper>
);

// --- FAQ Modal ---
export const FAQModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <ModalWrapper onClose={onClose} title="Frequently Asked Questions" maxWidth="max-w-2xl">
        <div className="space-y-6 text-gray-700 leading-relaxed">
            <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-bold text-blue-900 text-lg mb-2">What is an elevation contour map?</h4>
                <p>An elevation contour map is a topographic representation of terrain where contour lines connect points of equal elevation. Each line represents a specific elevation level, allowing you to visualize the three-dimensional shape of the land on a two-dimensional map. The closer together the contour lines appear, the steeper the terrain.</p>
            </div>

            <div>
                <h4 className="font-bold text-gray-900 mb-1">What can I use contour maps for?</h4>
                <p>Contour maps have numerous applications including land development planning, landscape architecture, hiking and trail planning, flood analysis, construction site preparation, agricultural planning, environmental assessments, educational purposes, and as a foundation for 3D terrain modeling.</p>
            </div>

            <div>
                <h4 className="font-bold text-gray-900 mb-1">Is this contour map generator really free?</h4>
                <p>Yes! Our elevation contour generator is completely free to use. There are no hidden fees, subscription costs, or premium features locked behind a paywall. You can generate and download as many contour maps as you need.</p>
            </div>

            <div>
                <h4 className="font-bold text-gray-900 mb-1">What data source does your contour generator use?</h4>
                <p>Our tool uses elevation data from <strong>AWS Terrain Tiles</strong>, which provides global coverage with high-quality, consistent elevation data. This ensures accuracy and reliability for your topographic maps.</p>
            </div>

            <div>
                <h4 className="font-bold text-gray-900 mb-1">How large an area can I map at once?</h4>
                <p>You can generate contour maps for areas up to 1000 km² when using meters as your unit of measurement, or up to 1000 square miles when using feet. This generous limit allows for mapping large regions while maintaining performance.</p>
            </div>
            
             <div>
                <h4 className="font-bold text-gray-900 mb-1">How accurate are the elevation contours?</h4>
                <p>The contours are generated from AWS Terrain Tiles data, which has global coverage with typical vertical accuracy of approximately 5-10 meters in most regions. While suitable for most planning and visualization purposes, these contours may not meet requirements for detailed engineering design or construction where survey-grade accuracy is required.</p>
            </div>

            <div>
                <h4 className="font-bold text-gray-900 mb-1">What file format do you provide for downloads?</h4>
                <p>Currently, we offer downloads in GeoJSON format, which is widely supported by GIS software, CAD programs, and web mapping libraries. This open format ensures maximum compatibility with other tools in your workflow.</p>
            </div>
        </div>
    </ModalWrapper>
);

// --- Download Ready Modal ---
export const DownloadReadyModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <ModalWrapper onClose={onClose}>
        <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your File is Ready!</h2>
            
            <div className="bg-gray-50 p-4 rounded border my-6 text-left">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Coordinate System:</span>
                    <Info size={14} className="text-gray-400" />
                </div>
                <select className="w-full border rounded p-2 bg-white">
                    <option>WGS 84 (Default)</option>
                    <option>UTM Zone 32N</option>
                </select>
            </div>

            <button className="w-full bg-blue-600 text-white font-bold py-3 rounded hover:bg-blue-700 transition-colors mb-3">
                Download Now
            </button>
            <button className="flex items-center justify-center gap-2 text-blue-600 text-sm hover:underline w-full">
                <Copy size={14} /> Copy Download Link
            </button>
        </div>
    </ModalWrapper>
);