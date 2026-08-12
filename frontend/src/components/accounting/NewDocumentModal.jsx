import React, { useRef, useState } from 'react';
import { X, Plus, FileText, Upload, Shield, Check } from 'lucide-react';

const NewDocumentModal = ({ isOpen, onClose, onConfirm, categories }) => {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentName, setDocumentName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categories[0] || 'Other');

  const handleSubmit = (e) => {
    e.preventDefault();

    onConfirm?.({
      name: documentName.trim() || selectedFile?.name || 'Untitled Document',
      category: selectedCategory,
      fileName: selectedFile?.name || ''
    });

    setDocumentName('');
    setSelectedCategory(categories[0] || 'Other');
    setSelectedFile(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 border border-slate-100 mt-auto mb-auto">
        
        {/* Header */}
        <div className="p-8 pb-4 flex items-start justify-between border-b border-slate-50">
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">New Document</h3>
            <p className="text-sm font-medium text-slate-400 mt-1">Securely upload trust files</p>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all active:scale-90"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* Document Name */}
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-slate-700 ml-1">Document Name</label>
            <input 
              type="text" 
              placeholder="e.g., Trust Deed 2024"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-slate-700 ml-1">Category</label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full appearance-none px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <Plus size={16} className="rotate-45" /> {/* Using Plus as arrow icon variant */}
              </div>
            </div>
          </div>

          {/* Dropzone */}
          <div 
            onClick={() => fileInputRef.current.click()}
            className={`relative border-2 border-dashed rounded-[32px] p-10 text-center transition-all cursor-pointer group ${selectedFile ? 'border-emerald-200 bg-emerald-50/10' : 'border-blue-100 bg-blue-50/10 hover:bg-blue-50/30'}`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,.jpg,.png"
              onChange={(e) => setSelectedFile(e.target.files[0])}
            />
            
            <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg mx-auto mb-5 transition-all group-hover:scale-110 ${selectedFile ? 'bg-emerald-500 shadow-emerald-100' : 'bg-white shadow-blue-100/50'}`}>
              {selectedFile ? <Check className="text-white w-8 h-8" /> : <Plus className="text-blue-600 w-8 h-8" />}
            </div>
            
            <h4 className={`text-[15px] font-black mb-1 ${selectedFile ? 'text-emerald-600' : 'text-blue-600'}`}>
              {selectedFile ? selectedFile.name : 'Select PDF, JPG or PNG'}
            </h4>
            <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              {selectedFile ? `(${(selectedFile.size / 1024 / 1024).toFixed(2)} MB)` : 'Max file size: 10MB'}
            </p>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-[13px] font-bold text-slate-700 ml-1">Tags (comma separated)</label>
            <input 
              type="text" 
              placeholder="important, draft, 2024"
              className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-slate-300"
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            className="w-full py-5 bg-[#2563eb] text-white rounded-2xl font-black text-[15px] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95 mt-4"
          >
            Confirm Upload
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewDocumentModal;
