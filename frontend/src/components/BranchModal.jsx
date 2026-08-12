import React, { useState, useEffect } from 'react';
import { X, Building2, MapPin, Phone, Mail, Globe } from 'lucide-react';

const BranchModal = ({ isOpen, onClose, onAddBranch, branch }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        city: '',
        phone: '',
        email: '',
        isMainBranch: false
    });

    useEffect(() => {
        if (branch) {
            setFormData({
                name: branch.name || '',
                address: branch.address || '',
                city: branch.city || '',
                phone: branch.phone || '',
                email: branch.email || '',
                isMainBranch: branch.isMainBranch || false
            });
        } else {
            setFormData({
                name: '',
                address: '',
                city: '',
                phone: '',
                email: '',
                isMainBranch: false
            });
        }
    }, [branch, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onAddBranch(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Modal Header */}
                <div className="flex justify-between items-center p-8 border-b border-slate-50 bg-[#f8fafc]/50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-900 leading-tight">
                                {branch ? 'Edit Branch' : 'Add New Branch'}
                            </h3>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-0.5">Branch Details</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 hover:bg-white hover:shadow-md rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-100"
                    >
                        <X size={20} strokeWidth={2.5} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-5">
                        {/* Branch Name */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Branch Name</label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                                    <Building2 size={18} />
                                </div>
                                <input
                                    required
                                    type="text"
                                    placeholder="e.g. Main Headquarters"
                                    className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[20px] text-[14px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all focus:bg-white focus:border-indigo-100"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Address</label>
                            <div className="relative">
                                <div className="absolute left-4 top-5 text-slate-300">
                                    <MapPin size={18} />
                                </div>
                                <textarea
                                    required
                                    rows="3"
                                    placeholder="Street, Building, Area..."
                                    className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[20px] text-[14px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all focus:bg-white focus:border-indigo-100 resize-none"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5">
                            {/* City */}
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">City</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Mumbai"
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[20px] text-[14px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all focus:bg-white focus:border-indigo-100"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                />
                            </div>
                            {/* Phone */}
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Phone</label>
                                <input
                                    type="tel"
                                    placeholder="Contact number"
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[20px] text-[14px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all focus:bg-white focus:border-indigo-100"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    placeholder="branch@example.com"
                                    className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[20px] text-[14px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all focus:bg-white focus:border-indigo-100"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Checkbox for Main Branch */}
                        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-[20px] border border-slate-100 group cursor-pointer hover:bg-indigo-50/30 transition-all" onClick={() => setFormData({ ...formData, isMainBranch: !formData.isMainBranch })}>
                            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.isMainBranch ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-200'}`}>
                                {formData.isMainBranch && <X size={14} className="text-white rotate-45" strokeWidth={4} />}
                            </div>
                            <span className="text-[13px] font-bold text-slate-600">Set as Main Branch</span>
                        </div>
                    </div>

                    <div className="pt-4 flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-8 py-4 bg-white border border-slate-200 text-slate-600 font-black rounded-[20px] hover:bg-slate-50 transition-all active:scale-95"
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            className="flex-[2] px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-[20px] shadow-xl shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            {branch ? 'Save Changes' : 'Add Branch'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BranchModal;
