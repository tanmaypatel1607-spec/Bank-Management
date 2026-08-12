import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import { useTrust } from '../context/TrustContext';
import {
    Search,
    Plus,
    Filter,
    ChevronDown,
    RefreshCw,
    Heart,
    MoreHorizontal,
    Calendar,
    ArrowUpRight,
    X,
    Loader2,
    Save,
    CreditCard,
    FileText,
    ShieldCheck
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const Donations = () => {
    const navigate = useNavigate();
    const { selectedTrustId, trusts } = useTrust();
    const [donations, setDonations] = useState([]);
    const [donors, setDonors] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('All Status');
    const [selectedDonor, setSelectedDonor] = useState('All Donors');
    const [selectedPurpose, setSelectedPurpose] = useState('All Purposes');
    const [selectedMethod, setSelectedMethod] = useState('All Methods');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        donorId: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        method: 'Cash',
        purpose: 'General',
        transactionId: '',
        eligibleForTaxBenefit: false,
        trustId: selectedTrustId !== 'all' ? selectedTrustId : ''
    });

    const userRole = localStorage.getItem('userRole');

    const [userPermissions, setUserPermissions] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('userPermissions') || '[]');
        } catch (e) {
            return [];
        }
    });

    useEffect(() => {
        const fetchLatestPermissions = async () => {
            if (!userRole || userRole === 'Super Admin') return;
            try {
                const response = await axios.get(`${API_BASE_URL}/roles/name/${userRole}`);
                if (response.data && response.data.permissions) {
                    setUserPermissions(response.data.permissions);
                    localStorage.setItem('userPermissions', JSON.stringify(response.data.permissions));
                }
            } catch (err) {
                console.error('Failed to fetch latest permissions:', err);
            }
        };
        fetchLatestPermissions();
    }, [userRole]);

    const canAddDonations = React.useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Donation Management');
        return userModulePerms?.add === true;
    }, [userPermissions, userRole]);

    useEffect(() => {
        fetchDonations();
        fetchDonors();
    }, []);

    useEffect(() => {
        if (selectedTrustId) {
            fetchAccounts();
        }
    }, [selectedTrustId]);

    const fetchAccounts = async () => {
        try {
            const url = selectedTrustId !== 'all' 
                ? `${API_BASE_URL}/accounts/read?trustId=${selectedTrustId}`
                : `${API_BASE_URL}/accounts/read`;
            const response = await axios.get(url);
            setAccounts(response.data);
        } catch (error) {
            console.error('Error fetching accounts:', error);
        }
    };

    const fetchDonations = async (search = '') => {
        setLoading(true);
        try {
            const url = search
                ? `${API_BASE_URL}/donations/read?search=${encodeURIComponent(search)}`
                : `${API_BASE_URL}/donations/read`;
            const response = await axios.get(url);
            setDonations(response.data);
        } catch (error) {
            console.error('Error fetching donations:', error);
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

    const filteredDonations = React.useMemo(() => {
        const searchLower = searchTerm.trim().toLowerCase();
        return donations.filter(donation => {
            const donorName = (donation.donorId?.name || '').toLowerCase();
            const donorEmail = (donation.donorId?.email || '').toLowerCase();
            const receiptNum = (donation.receiptNumber || '').toLowerCase();

            const matchesSearch = !searchLower ||
                receiptNum.includes(searchLower) ||
                donorName.includes(searchLower) ||
                donorEmail.includes(searchLower);

            const matchesStatus = selectedStatus === 'All Status' || donation.status === selectedStatus;
            const matchesDonor = selectedDonor === 'All Donors' || donation.donorId?._id === selectedDonor;
            const matchesPurpose = selectedPurpose === 'All Purposes' || donation.purpose === selectedPurpose;
            const matchesMethod = selectedMethod === 'All Methods' || donation.method === selectedMethod;

            return matchesSearch && matchesStatus && matchesDonor && matchesPurpose && matchesMethod;
        });
    }, [donations, searchTerm, selectedStatus, selectedDonor, selectedPurpose, selectedMethod]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const receiptNumber = `REC-${Date.now().toString().slice(-6)}`;
            await axios.post(`${API_BASE_URL}/donations/create`, {
                ...formData,
                receiptNumber
            });
            await fetchDonations();
            setIsModalOpen(false);
            
            // Redirect to Tax dashboard if 80G is selected
            if (formData.eligibleForTaxBenefit) {
                navigate('/tax');
            } else {
                setFormData({
                    donorId: '',
                    amount: '',
                    date: new Date().toISOString().split('T')[0],
                    method: 'Cash',
                    purpose: 'General',
                    transactionId: '',
                    eligibleForTaxBenefit: false,
                    trustId: selectedTrustId !== 'all' ? selectedTrustId : ''
                });
            }
        } catch (error) {
            console.error('Error recording donation:', error);
            alert('Error recording donation. Please ensure all fields including Trust are selected.');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return 'bg-emerald-50 text-emerald-600';
            case 'Pending': return 'bg-amber-50 text-amber-600';
            case 'Cancelled': return 'bg-red-50 text-red-600';
            default: return 'bg-slate-50 text-slate-600';
        }
    };

    return (
        <>
            {/* Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-10">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-[24px] font-black text-[#1e293b]">Record Donation</h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-600"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {selectedTrustId === 'all' && (
                                    <div>
                                        <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Select Trust</label>
                                        <div className="relative">
                                            <select
                                                required
                                                value={formData.trustId}
                                                onChange={(e) => setFormData({ ...formData, trustId: e.target.value })}
                                                className="w-full bg-[#f8fafc] border-transparent rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 appearance-none cursor-pointer"
                                            >
                                                <option value="">Choose a trust</option>
                                                {trusts.map(trust => (
                                                    <option key={trust._id} value={trust._id}>{trust.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                        </div>
                                    </div>
                                )}

                                {/* Donor Selection */}
                                <div>
                                    <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">For:</label>
                                    <div className="relative">
                                        <select
                                            required
                                            value={formData.donorId}
                                            onChange={(e) => setFormData({ ...formData, donorId: e.target.value })}
                                            className="w-full bg-[#f8fafc] border-transparent rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 appearance-none cursor-pointer"
                                        >
                                            <option value="">Select Donor</option>
                                            {donors.map(donor => (
                                                <option key={donor._id} value={donor._id}>{donor.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                    </div>
                                </div>

                                {/* Amount */}
                                <div>
                                    <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Amount (INR)</label>
                                    <div className="relative">
                                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                        <input
                                            type="number"
                                            required
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            className="w-full bg-[#f8fafc] border-transparent rounded-2xl pl-12 pr-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 font-mono"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Date */}
                                    <div>
                                        <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Date</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="date"
                                                required
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                className="w-full bg-[#f8fafc] border-transparent rounded-2xl pl-14 pr-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                                            />
                                        </div>
                                    </div>

                                    {/* Method */}
                                    <div>
                                        <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Method</label>
                                        <div className="relative">
                                            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400">
                                                <CreditCard size={18} />
                                            </div>
                                            <select
                                                value={formData.method}
                                                onChange={(e) => setFormData({ ...formData, method: e.target.value })}
                                                className="w-full bg-[#f8fafc] border-transparent rounded-2xl pl-14 pr-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 appearance-none cursor-pointer"
                                            >
                                                <option>Cash</option>
                                                <option>Bank Transfer</option>
                                                <option>Cheque</option>
                                                <option>UPI</option>
                                            </select>
                                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                        </div>
                                    </div>



                                    {/* Purpose */}
                                    <div className="col-span-full">
                                        <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Purpose</label>
                                        <div className="relative">
                                            <Heart className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <select
                                                value={formData.purpose}
                                                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                                className="w-full bg-[#f8fafc] border-transparent rounded-2xl pl-14 pr-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 appearance-none cursor-pointer"
                                            >
                                                <option>General</option>
                                                <option>Education</option>
                                                <option>Healthcare</option>
                                                <option>Infrastructure</option>
                                            </select>
                                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                        </div>
                                    </div>

                                    {/* Transaction ID / Cheque No */}
                                    <div className="col-span-full">
                                        <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Transaction ID / Cheque No.</label>
                                        <div className="relative">
                                            <FileText className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="text"
                                                value={formData.transactionId}
                                                onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                                                className="w-full bg-[#f8fafc] border-transparent rounded-2xl pl-14 pr-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                                                placeholder="Optional"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Tax Benefit Checkbox */}
                                <div className="flex items-center gap-3 px-1 py-4">
                                    <input
                                        type="checkbox"
                                        id="taxBenefit"
                                        checked={formData.eligibleForTaxBenefit}
                                        onChange={(e) => setFormData({ ...formData, eligibleForTaxBenefit: e.target.checked })}
                                        className="w-5 h-5 rounded-lg border-slate-200 text-indigo-600 focus:ring-indigo-500/20"
                                    />
                                    <label htmlFor="taxBenefit" className="text-[14px] font-bold text-slate-600 select-none cursor-pointer">
                                        This donation is eligible for 80G tax benefit
                                    </label>
                                </div>

                                <div className="flex items-center justify-end gap-6 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="text-[14px] font-bold text-slate-400 hover:text-slate-600 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex items-center gap-3 px-10 py-4 bg-[#4f46e5] text-white rounded-[20px] text-[15px] font-black tracking-wide shadow-xl shadow-indigo-100 hover:bg-[#4338ca] transition-all disabled:opacity-50"
                                    >
                                        {submitting ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                                        Save Donation
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div className="p-10 max-w-7xl mx-auto min-h-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h1 className="text-[28px] font-black text-[#1e293b] leading-none mb-2">Donation History</h1>
                        <p className="text-[#94a3b8] font-bold text-[13px]">Track and manage all organization contributions.</p>
                    </div>

                    {canAddDonations && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3.5 bg-[#4f46e5] text-white rounded-2xl text-[14px] font-bold shadow-lg shadow-indigo-200 hover:bg-[#4338ca] transition-all"
                        >
                            <Plus size={18} /> Record Donation
                        </button>
                    )}
                </div>

                {/* Filters & Search */}
                <div className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm mb-10 flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex-1 relative w-full">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search by donor name or receipt number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        fetchDonations(searchTerm);
                                    }
                                }}
                                className="w-full bg-slate-50 border-none rounded-2xl pl-14 pr-6 py-4.5 text-[15px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                            />
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <button
                                onClick={() => {
                                    setSelectedStatus('All Status');
                                    setSelectedDonor('All Donors');
                                    setSelectedPurpose('All Purposes');
                                    setSelectedMethod('All Methods');
                                    setSearchTerm('');
                                    fetchDonations('');
                                }}
                                className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-2 font-bold text-[14px]"
                                title="Reset Filters"
                            >
                                <X size={20} />
                                <span className="hidden md:inline">Reset</span>
                            </button>

                            <button
                                onClick={() => navigate('/tax')}
                                className="p-4 bg-white border border-slate-100 rounded-2xl text-[#4f46e5] hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2 font-bold text-[14px]"
                                title="View 80G Tax Dashboard"
                            >
                                <ShieldCheck size={20} />
                                <span className="hidden md:inline text-[13px]">80G Tax</span>
                            </button>

                            <button
                                onClick={fetchDonations}
                                className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all"
                                title="Refresh Data"
                            >
                                <RefreshCw size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Donor Filter */}
                        <div className="relative">
                            <select
                                value={selectedDonor}
                                onChange={(e) => setSelectedDonor(e.target.value)}
                                className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-[13px] font-bold text-slate-600 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                            >
                                <option>All Donors</option>
                                {donors.map(donor => (
                                    <option key={donor._id} value={donor._id}>{donor.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>

                        {/* Purpose Filter */}
                        <div className="relative">
                            <select
                                value={selectedPurpose}
                                onChange={(e) => setSelectedPurpose(e.target.value)}
                                className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-[13px] font-bold text-slate-600 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                            >
                                <option>All Purposes</option>
                                <option>General</option>
                                <option>Education</option>
                                <option>Healthcare</option>
                                <option>Infrastructure</option>
                                <option>Manual Adjustment</option>
                            </select>
                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>

                        {/* Method Filter */}
                        <div className="relative">
                            <select
                                value={selectedMethod}
                                onChange={(e) => setSelectedMethod(e.target.value)}
                                className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-[13px] font-bold text-slate-600 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                            >
                                <option>All Methods</option>
                                <option>Cash</option>
                                <option>Bank Transfer</option>
                                <option>Cheque</option>
                                <option>UPI</option>
                            </select>
                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>

                        {/* Status Filter */}
                        <div className="relative">
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-[13px] font-bold text-slate-600 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                            >
                                <option>All Status</option>
                                <option>Completed</option>
                                <option>Pending</option>
                                <option>Cancelled</option>
                            </select>
                            <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                    </div>
                </div>

                {/* Data Table / Content */}
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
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
                                {filteredDonations.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="py-32 px-10">
                                            <div className="flex flex-col items-center justify-center text-center">
                                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
                                                    <Heart size={40} />
                                                </div>
                                                <h3 className="text-[18px] font-black text-[#1e293b] mb-2">No Donations Found</h3>
                                                <p className="text-[#94a3b8] text-[14px] font-bold max-w-xs">Try adjusting your filters or record a new donation.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDonations.map((donation) => (
                                        <tr key={donation._id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-all group">
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                                                        <ArrowUpRight size={16} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[14px] font-bold text-[#1e293b]">{donation.receiptNumber}</p>
                                                        <p className="text-[12px] font-bold text-slate-400">{new Date(donation.date).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <p className="text-[14px] font-bold text-[#1e293b]">{donation.donorId?.name || 'Unknown'}</p>
                                                <p className="text-[12px] font-bold text-slate-400">{donation.donorId?.type}</p>
                                            </td>
                                            <td className="px-10 py-6">
                                                <p className="text-[14px] font-bold text-[#1e293b]">{donation.purpose}</p>
                                                <p className="text-[12px] font-bold text-slate-400">{donation.method}</p>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[16px] font-black text-[#4f46e5]">₹{donation.amount.toLocaleString()}</span>
                                                    {donation.eligibleForTaxBenefit && (
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate('/tax');
                                                            }}
                                                            className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md mt-1 italic tracking-tight hover:bg-indigo-100 transition-all cursor-pointer"
                                                        >
                                                            80G Eligible
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider ${getStatusColor(donation.status)}`}>
                                                    {donation.status}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm">
                                                    <MoreHorizontal size={20} />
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
        </>
    );
};

export default Donations;
