
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import {
    Search,
    Plus,
    Filter,
    GitBranch,
    MapPin,
    Phone,
    Mail,
    Trash2, 
    X,
    Loader2,
    CheckCircle2,
    Building2
} from 'lucide-react';
import axios from 'axios';
import BranchModal from '../components/BranchModal';
import { useTrust } from '../context/TrustContext';

const API_BASE_URL = 'http://localhost:4000';

const Branches = () => {
    const { selectedTrustId, trusts } = useTrust();
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const selectedTrust = trusts.find(t => t._id === selectedTrustId);

    useEffect(() => {
        if (selectedTrustId) {
            fetchBranches();
        }
    }, [selectedTrustId]);

    const fetchBranches = async () => {
        setLoading(true);
        try {
            const url = selectedTrustId === 'all' 
                ? `${API_BASE_URL}/branches/read`
                : `${API_BASE_URL}/branches/read?trustId=${selectedTrustId}`;
            const response = await axios.get(url);
            setBranches(response.data);
        } catch (error) {
            console.error('Error fetching branches:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddBranch = async (branchData) => {
        try {
            await axios.post(`${API_BASE_URL}/branches/create`, {
                ...branchData,
                trustId: selectedTrustId
            });
            fetchBranches();
        } catch (error) {
            console.error('Error creating branch:', error);
            alert('Failed to add branch');
        }
    };

    const filteredBranches = branches.filter(branch =>
        branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        branch.city?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <BranchModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAddBranch={handleAddBranch}
            />

            <div className="p-10 max-w-7xl mx-auto min-h-full">
                {/* Page Header matching screenshot */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-[#eef2ff] rounded-[20px] flex items-center justify-center text-[#4f46e5] shadow-sm">
                            <Building2 size={28} />
                        </div>
                        <div>
                            <h1 className="text-[28px] font-black text-[#1e293b] leading-none mb-2">Manage Branches</h1>
                            <p className="text-[#94a3b8] font-bold text-[13px]">View and filter all trust branches</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative w-64 md:w-80">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search branches..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white border border-slate-100 rounded-2xl pl-14 pr-6 py-3.5 text-[14px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 shadow-sm"
                            />
                        </div>
                        <button
                            onClick={() => {
                                if (selectedTrustId === 'all') {
                                    alert('Please select a specific trust from the top menu to add a branch.');
                                } else {
                                    setIsModalOpen(true);
                                }
                            }}
                            className="flex items-center justify-center w-12 h-12 bg-[#4f46e5] text-white rounded-2xl shadow-lg shadow-indigo-200 hover:bg-[#4338ca] transition-all"
                        >
                            <Plus size={20} />
                        </button>
                    </div>
                </div>

                {/* Branches Table Layout matching screenshot */}
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden  min-h-[400px]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-[#f8fafc]">
                                <tr>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase border-b border-slate-100">Selected Trust</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase border-b border-slate-100">Branch Name</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase border-b border-slate-100">Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="3" className="py-24 text-center">
                                            <div className="flex flex-col items-center justify-center gap-4">
                                                <Loader2 className="animate-spin text-indigo-200" size={32} />
                                                <span className="text-[14px] font-bold text-slate-300">Loading branches...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredBranches.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="py-24 text-center">
                                            <div className="flex flex-col items-center justify-center gap-4 text-slate-300">
                                                <GitBranch size={48} />
                                                <span className="text-[14px] font-bold uppercase tracking-wider">No branches found</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBranches.map((branch) => (
                                        <tr key={branch._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all group">
                                            <td className="px-10 py-6">
                                                <span className="text-[14px] font-black text-[#1e293b]">
                                                    {selectedTrustId === 'all' ? (trusts.find(t => t._id === branch.trustId)?.name || 'N/A') : (selectedTrust?.name || 'N/A')}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-lg ${branch.isMainBranch ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-400'}`}>
                                                        <GitBranch size={16} />
                                                    </div>
                                                    <span className="text-[14px] font-bold text-[#1e293b]">{branch.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className="text-[14px] font-bold text-slate-500">{branch.address}</span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Branches;
