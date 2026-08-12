import React, { useState } from 'react';
import { Building2, ChevronDown, Plus } from 'lucide-react';
import { useTrust } from '../context/TrustContext';

const Header = () => {
    const { trusts, selectedTrustId, changeTrust, createTrust } = useTrust();
    const selectedTrust = trusts.find(t => t._id === selectedTrustId);
    
    // Role-to-Name Mapping as per user request
    const roleMap = {
        'Super Admin': 'Tanmay Patel',
        'Admin': 'Taanu Patel',
        'Committee Member': 'Prachi Patel',
        'Auditor': 'Parth Patel'
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userName = roleMap[user.role] || user.name || 'John Doe';

    const handleAddTrust = async () => {
        const name = prompt("Enter new Trust name:");
        if (name && name.trim()) {
            try {
                await createTrust(name.trim());
            } catch (error) {
                alert("Failed to create trust profile");
            }
        }
    };

    return (
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 gap-8">
            <div className="flex items-center gap-4 min-w-[300px]">
                <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 transition-all cursor-pointer group relative">
                    <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                        <Building2 size={16} />
                    </div>
                    <div className="flex flex-col pr-2">
                        <span className="text-[10px] font-black text-[#94a3b8] tracking-widest uppercase leading-none mb-1">Select Trust</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[14px] font-bold text-[#1e293b] leading-all">
                                {selectedTrustId === 'all' ? 'All Trusts' : (selectedTrust?.name || 'Loading...')}
                            </span>
                            <ChevronDown size={14} className="text-slate-400" />
                        </div>
                    </div>

                    <select
                        value={selectedTrustId}
                        onChange={(e) => changeTrust(e.target.value)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    >
                        <option value="all">All Trusts</option>
                        {trusts.map((trust) => (
                            <option key={trust._id} value={trust._id}>
                                {trust.name}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleAddTrust}
                    className="flex items-center gap-2 px-4 py-2 bg-[#4f46e5]/5 text-[#4f46e5] rounded-xl text-[12px] font-black uppercase tracking-wider hover:bg-[#4f46e5]/10 transition-all"
                >
                    <Plus size={16} /> New
                </button>
            </div>

            {/* Profile Section (Right Side) */}
            <div className="flex items-center gap-3 pl-2 ml-auto">
                <div className="text-right hidden sm:block">
                    <p className="text-[13px] font-black text-[#1e293b] leading-tight">{userName}</p>
                    <p className="text-[10px] font-black text-[#94a3b8] tracking-widest uppercase">{user.role || 'Super Admin'}</p>
                </div>
                <div className="relative">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 border-2 border-white shadow-sm flex items-center justify-center font-bold text-sm">
                        {userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
                <ChevronDown size={14} className="text-slate-400" />
            </div>
        </header>
    );
};

export default Header;
