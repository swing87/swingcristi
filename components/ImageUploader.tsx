import React, { useRef } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
  label?: string;
  currentImage?: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, label = "上传图片", currentImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageSelect(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full h-full">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center w-full h-64 md:h-80 
          border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden group
          ${currentImage 
            ? 'border-cyan-500/50 bg-slate-800/50' 
            : 'border-slate-600 hover:border-cyan-400 bg-slate-800/30 hover:bg-slate-800/60'
          }
        `}
      >
        {currentImage ? (
          <>
            <img 
              src={currentImage} 
              alt="Selected" 
              className="w-full h-full object-contain z-10 p-2" 
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
              <p className="text-white font-medium flex items-center">
                <Upload className="w-5 h-5 mr-2" />
                更换图片
              </p>
            </div>
          </>
        ) : (
          <div className="text-center px-4">
            <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
              <ImageIcon className="w-8 h-8" />
            </div>
            <p className="text-lg font-semibold text-slate-200">{label}</p>
            <p className="text-sm text-slate-400 mt-2">支持 JPG, PNG (最大 5MB)</p>
          </div>
        )}
      </div>
    </div>
  );
};