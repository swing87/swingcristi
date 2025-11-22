import React from 'react';
import { ImageAsset } from '../types';
import { Download } from 'lucide-react';

interface GalleryProps {
  images: ImageAsset[];
}

export const Gallery: React.FC<GalleryProps> = ({ images }) => {
  if (images.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 glass-panel border-t border-slate-700/50 animate-slide-up">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-500 mb-3 flex items-center">
          <span className="w-2 h-2 rounded-full bg-cyan-500 mr-2 animate-pulse"></span>
          生成历史 Gallery
        </h3>
        <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
          {images.slice().reverse().map((img) => (
            <div key={img.id} className="relative group flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border border-slate-700 cursor-pointer">
              <img src={img.data} alt="History" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <a 
                  href={img.data} 
                  download={`neofuse-${img.id}.png`}
                  className="text-white hover:text-cyan-400 p-1"
                >
                  <Download className="w-5 h-5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};