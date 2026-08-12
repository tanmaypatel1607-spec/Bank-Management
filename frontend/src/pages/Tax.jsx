import React, { useState, useEffect } from 'react';
import {
    Search,
    Filter,
    ChevronDown,
    RefreshCw,
    FileText,
    ArrowUpRight,
    X,
    Loader2,
    Download,
    CheckCircle2,
    Clock,
    ShieldCheck,
    Plus,
    Calendar,
    CreditCard,
    Save
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const Tax = () => {
    const [donations, setDonations] = useState([]);
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [stats, setStats] = useState({
        totalAmount: 0,
        totalCount: 0,
        completedCount: 0,
        pendingCount: 0
    });

    const [formData, setFormData] = useState({
        donorId: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        method: 'Cash',
        purpose: 'General',
        transactionId: '',
        eligibleForTaxBenefit: true
    });

    useEffect(() => {
        fetchTaxDonations();
        fetchDonors();
    }, []);

    const fetchTaxDonations = async (search = '') => {
        setLoading(true);
        try {
            const url = search
                ? `${API_BASE_URL}/donations/tax-list?search=${encodeURIComponent(search)}`
                : `${API_BASE_URL}/donations/tax-list`;
            const response = await axios.get(url);
            const data = response.data;
            setDonations(data);
            
            // Calculate stats
            const total = data.reduce((sum, item) => sum + item.amount, 0);
            const completed = data.filter(item => item.status === 'Completed').length;
            const pending = data.filter(item => item.status === 'Pending').length;
            
            setStats({
                totalAmount: total,
                totalCount: data.length,
                completedCount: completed,
                pendingCount: pending
            });
        } catch (error) {
            console.error('Error fetching tax donations:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDonors = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/donors/read`);
            setDonors(response.data);
        } catch (error) {
            console.error('Error fetching donors:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const receiptNumber = `TAX-${Date.now().toString().slice(-6)}`;
            await axios.post(`${API_BASE_URL}/donations/create`, {
                ...formData,
                receiptNumber
            });
            await fetchTaxDonations();
            setIsModalOpen(false);
            setFormData({
                donorId: '',
                amount: '',
                date: new Date().toISOString().split('T')[0],
                method: 'Cash',
                purpose: 'General',
                transactionId: '',
                eligibleForTaxBenefit: true
            });
        } catch (error) {
            console.error('Error recording donation:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'Pending': return 'bg-amber-50 text-amber-600 border-amber-100';
            case 'Cancelled': return 'bg-red-50 text-red-600 border-red-100';
            default: return 'bg-slate-50 text-slate-600 border-slate-100';
        }
    };

    return (
        <div className="p-10 max-w-7xl mx-auto min-h-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-[#4f46e5]/10 rounded-xl flex items-center justify-center">
                                <ShieldCheck className="text-[#4f46e5] w-6 h-6" />
                            </div>
                            <h1 className="text-[28px] font-black text-[#1e293b] leading-none">80G Tax Dashboard</h1>
                        </div>
                        <p className="text-[#94a3b8] font-bold text-[13px]">Manage and track donations eligible for tax benefits.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3.5 bg-[#4f46e5] text-white rounded-2xl text-[14px] font-bold shadow-lg shadow-indigo-200 hover:bg-[#4338ca] transition-all"
                        >
                            <Plus size={18} /> Record 80G Receipt
                        </button>
                        <button
                            onClick={() => fetchTaxDonations(searchTerm)}
                            className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all shadow-sm"
                            title="Refresh Data"
                        >
                            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm transition-all hover:shadow-md group">
                        <div className="flex flex-col gap-1">
                            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <ShieldCheck className="text-indigo-600" size={24} />
                            </div>
                            <span className="text-[11px] font-black text-[#94a3b8] uppercase tracking-widest">Total 80G Value</span>
                            <span className="text-[24px] font-black text-[#1e293b]">₹{stats.totalAmount.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm transition-all hover:shadow-md group">
                        <div className="flex flex-col gap-1">
                            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <CheckCircle2 className="text-emerald-600" size={24} />
                            </div>
                            <span className="text-[11px] font-black text-[#94a3b8] uppercase tracking-widest">Completed</span>
                            <span className="text-[24px] font-black text-[#1e293b]">{stats.completedCount} Receipts</span>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm transition-all hover:shadow-md group">
                        <div className="flex flex-col gap-1">
                            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <Clock className="text-amber-600" size={24} />
                            </div>
                            <span className="text-[11px] font-black text-[#94a3b8] uppercase tracking-widest">Pending Verification</span>
                            <span className="text-[24px] font-black text-[#1e293b]">{stats.pendingCount} Receipts</span>
                        </div>
                    </div>

                    <div className="bg-[#0b0e14] p-8 rounded-[40px] shadow-2xl transition-all hover:scale-[1.02] group relative overflow-hidden flex flex-col justify-between">
                        <div className="relative z-10 flex flex-col gap-1">
                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform shadow-inner border border-white/5">
                                <FileText className="text-white" size={24} />
                            </div>
                            <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Total Certificates</span>
                            <span className="text-[24px] font-black text-white">{stats.totalCount} Issued</span>
                        </div>
                        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/20 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500/10 blur-3xl rounded-full -ml-12 -mb-12 pointer-events-none"></div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm mb-10">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex-1 relative w-full">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search by donor, PAN, or receipt number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        fetchTaxDonations(searchTerm);
                                    }
                                }}
                                className="w-full bg-slate-50 border-none rounded-2xl pl-14 pr-6 py-4.5 text-[15px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            {searchTerm && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        fetchTaxDonations('');
                                    }}
                                    className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-2 font-bold text-[14px]"
                                >
                                    <X size={20} /> Reset
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Receipt / Date</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Donor</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Purpose / Method</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase text-right">Amount</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Status</th>
                                    <th className="px-10 py-6 text-[11px] font-black text-[#94a3b8] tracking-[0.15em] uppercase text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="py-32">
                                            <div className="flex flex-col items-center justify-center">
                                                <Loader2 size={40} className="animate-spin text-indigo-500 mb-4" />
                                                <p className="text-slate-400 font-bold">Loading tax list...</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : donations.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="py-32 px-10">
                                            <div className="flex flex-col items-center justify-center text-center">
                                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
                                                    <ShieldCheck size={40} />
                                                </div>
                                                <h3 className="text-[18px] font-black text-[#1e293b] mb-2">No 80G Donations Found</h3>
                                                <p className="text-[#94a3b8] text-[14px] font-bold max-w-xs">No donations have been marked as eligible for tax benefit yet.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    donations.map((donation, index) => (
                                        <tr key={donation._id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-all group animate-in slide-in-from-top-4 fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                                                        <ArrowUpRight size={16} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[14px] font-bold text-[#1e293b]">{donation.receiptNumber}</p>
                                                        <p className="text-[12px] font-bold text-slate-400">{new Date(donation.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <p className="text-[14px] font-bold text-[#1e293b]">{donation.donorId?.name || 'Unknown'}</p>
                                                <p className="text-[12px] font-bold text-slate-400">{donation.donorId?.type || 'General'}</p>
                                            </td>
                                            <td className="px-10 py-6">
                                                <p className="text-[14px] font-bold text-[#1e293b]">{donation.purpose}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <p className="text-[12px] font-bold text-slate-400">{donation.method}</p>
                                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-tighter">PAN: {donation.donorId?.pan || 'N/A'}</p>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[16px] font-black text-[#4f46e5]">₹{donation.amount.toLocaleString()}</span>
                                                    <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md mt-1 italic tracking-tight">80G Eligible</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider ${getStatusColor(donation.status)}`}>
                                                    {donation.status}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <button 
                                                    className={`p-2.5 rounded-xl transition-all ${donation.status === 'Completed' ? 'bg-slate-50 text-slate-400 hover:text-[#4f46e5] hover:bg-indigo-50' : 'bg-slate-50 text-slate-200 cursor-not-allowed'}`}
                                                    disabled={donation.status !== 'Completed'}
                                                    title={donation.status === 'Completed' ? "Download 80G Certificate" : "Pending completion"}
                                                >
                                                    <Download size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
        </div>
    );
};

export default Tax;
