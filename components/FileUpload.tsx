import React, { useCallback } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface FileUploadProps {
  image: string | null;
  onImageChange: (base64: string | null) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ image, onImageChange }) => {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageChange]);

  const clearImage = () => onImageChange(null);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-300 mb-2">
        Satellite Imagery (Urban Area) <span className="text-slate-500 font-normal ml-1">(Optional)</span>
      </label>
      
      {!image ? (
        <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-700 border-dashed rounded-xl cursor-pointer bg-slate-900 hover:bg-slate-800 hover:border-slate-600 transition-all group">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <div className="p-3 bg-slate-800 rounded-full shadow-lg shadow-black/20 mb-3 group-hover:scale-110 transition-transform ring-1 ring-white/5">
              <Upload className="w-6 h-6 text-teal-400" />
            </div>
            <p className="mb-1 text-sm text-slate-300 font-semibold">Click to upload satellite image</p>
            <p className="text-xs text-slate-500">SVG, PNG, JPG (Max 5MB)</p>
          </div>
          <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="relative w-full h-64 rounded-xl overflow-hidden border border-slate-700 shadow-md group bg-slate-900">
          <img src={image} alt="Uploaded Analysis Target" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent opacity-60" />
          <button 
            onClick={clearImage}
            className="absolute top-2 right-2 bg-slate-800/90 p-1.5 rounded-full text-slate-400 hover:text-rose-400 hover:bg-slate-800 border border-slate-700 shadow-lg transition-all"
          >
            <X size={18} />
          </button>
          <div className="absolute bottom-3 left-3 bg-slate-950/80 text-teal-200 border border-teal-900/50 text-xs px-2.5 py-1 rounded-md backdrop-blur-md flex items-center shadow-lg">
            <ImageIcon size={12} className="mr-1.5 text-teal-400" /> Source Image
          </div>
        </div>
      )}
    </div>
  );
};