
import React, { useState, useEffect } from 'react';
import { Building2, ShieldCheck, FileText, Check, Save, GitBranch, Plus, ChevronDown, Trash2, MapPin, Phone, Mail, Eye } from 'lucide-react';
import BranchModal from '../components/BranchModal';
import axios from 'axios';
import { useTrust } from '../context/TrustContext';

const API_BASE_URL = 'http://localhost:4000';

const TrustProfile = () => {
    const { selectedTrustId, trusts, changeTrust } = useTrust();
    const [branches, setBranches] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [profile, setProfile] = useState({
        name: 'patel',
        registrationDate: '',
        registrationNumber: '',
        panNumber: '',
        tanNumber: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        financialYear: { startMonth: 'April', endMonth: 'March' }
    });

    useEffect(() => {
        if (selectedTrustId && selectedTrustId !== 'all') {
            fetchBranches();
            fetchProfile();
        }
    }, [selectedTrustId]);

    const fetchBranches = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/branches/read?trustId=${selectedTrustId}`);
            setBranches(response.data);
        } catch (error) {
            console.error('Error fetching branches:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProfile = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/trust/read?id=${selectedTrustId}`);
            if (response.data) {
                setProfile({
                    ...profile,
                    ...response.data
                });
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const handleSaveProfile = async () => {
        try {
            await axios.put(`${API_BASE_URL}/trust/update?id=${selectedTrustId}`, profile);
            alert('Trust Profile saved successfully!');
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Failed to save Trust Profile');
        }
    };

    const updateProfileField = (field, value) => {
        setProfile({ ...profile, [field]: value });
    };

    const updateFinancialYear = (field, value) => {
        setProfile({
            ...profile,
            financialYear: { ...profile.financialYear, [field]: value }
        });
    };

    const handleAddBranch = async (branchData) => {
        try {
            await axios.post(`${API_BASE_URL}/branches/create`, {
                ...branchData,
                trustId: selectedTrustId
            });
            fetchBranches();
        } catch (error) {
            console.error('Error adding branch:', error);
            alert(error.response?.data?.error || 'Failed to add branch');
        }
    };

    const handleDeleteBranch = async (id) => {
        if (window.confirm('Are you sure you want to delete this branch?')) {
            try {
                await axios.delete(`${API_BASE_URL}/branches/${id}`);
                fetchBranches();
            } catch (error) {
                console.error('Error deleting branch:', error);
                alert('Failed to delete branch');
            }
        }
    };

    if (selectedTrustId === 'all') {
        return (
            <div className="p-10 max-w-7xl mx-auto bg-slate-50/30 min-h-screen">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-[#eef2ff] rounded-[20px] flex items-center justify-center text-[#4f46e5] shadow-sm">
                            <Building2 size={28} />
                        </div>
                        <div>
                            <h1 className="text-[28px] font-black text-[#1e293b] leading-none">All Trusts</h1>
                            <p className="text-[#94a3b8] font-black text-[11px] tracking-[0.1em] uppercase mt-1.5">Overview of all registered organizations</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden transition-all hover:shadow-md">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#f8fafc] border-b border-slate-50">
                                    <th className="px-8 py-6 text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Trust Name</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Reg. Number</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">PAN Number</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Branch Count</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase">Contact Email</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {trusts.map((trust) => (
                                    <tr key={trust._id} className="group hover:bg-[#f8fafc] transition-colors">
                                        <td className="px-8 py-6">
                                            <span className="text-[14px] font-black text-[#1e293b]">{trust.name}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-[14px] font-bold text-[#64748b]">{trust.registrationNumber || 'N/A'}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-[14px] font-bold text-[#64748b]">{trust.panNumber || 'N/A'}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                                                    <GitBranch size={14} />
                                                </div>
                                                <span className="text-[14px] font-black text-[#4f46e5]">{trust.branchCount || 0}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2 text-[#64748b]">
                                                <Mail size={14} className="text-[#94a3b8]" />
                                                <span className="text-[14px] font-bold">{trust.email || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <button
                                                onClick={() => changeTrust(trust._id)}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-[#4f46e5] rounded-xl text-[12px] font-black tracking-wide hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                                            >
                                                <Eye size={14} strokeWidth={2.5} /> View Profile
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="p-10 max-w-7xl mx-auto bg-slate-50/30 min-h-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-[#eef2ff] rounded-[20px] flex items-center justify-center text-[#4f46e5] shadow-sm">
                            <Building2 size={28} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-[28px] font-black text-[#1e293b] leading-none">Trust Profile</h1>
                            </div>
                            <p className="text-[#94a3b8] font-black text-[11px] tracking-[0.1em] uppercase mt-1.5">Manage organization details and configuration</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3.5 bg-white border border-slate-200 text-[#334155] rounded-2xl text-[14px] font-bold shadow-sm hover:bg-slate-50 transition-all active:scale-95"
                        >
                            <Plus size={18} /> Add Branch
                        </button>
                    </div>
                </div>

                {/* Basic Information Section */}
                <div className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-sm mb-10 transition-all hover:shadow-md">
                    <h2 className="text-[18px] font-black text-[#1e293b] mb-10 flex items-center gap-3">
                        Basic Information
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                        {/* Trust Name - Full Width */}
                        <div className="col-span-full">
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Trust Name</label>
                            <input
                                type="text"
                                value={profile.name}
                                onChange={(e) => updateProfileField('name', e.target.value)}
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>

                        {/* Registration Date */}
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Registration Date</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={profile.registrationDate}
                                    onChange={(e) => updateProfileField('registrationDate', e.target.value)}
                                    placeholder="dd-mm-yyyy"
                                    className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                                />
                                <div className="absolute right-5 top-1/2 -translate-y-1/2 p-2 border border-slate-200 rounded-lg bg-white text-slate-400">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                </div>
                            </div>
                        </div>

                        {/* Registration Number */}
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Registration Number</label>
                            <input
                                type="text"
                                value={profile.registrationNumber}
                                onChange={(e) => updateProfileField('registrationNumber', e.target.value)}
                                placeholder="Registration Number"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>

                        {/* PAN Number */}
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">PAN Number</label>
                            <input
                                type="text"
                                value={profile.panNumber}
                                onChange={(e) => updateProfileField('panNumber', e.target.value)}
                                placeholder="PAN Number"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>

                        {/* TAN Number */}
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">TAN Number</label>
                            <input
                                type="text"
                                value={profile.tanNumber}
                                onChange={(e) => updateProfileField('tanNumber', e.target.value)}
                                placeholder="TAN Number"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Trust Branches Section */}
                <div className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-sm transition-all hover:shadow-md mb-10">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-[18px] font-black text-[#1e293b] flex items-center gap-3">
                            Trust Branches
                        </h2>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-[#eff6ff] text-[#3b82f6] rounded-xl text-[12px] font-black tracking-wide hover:bg-[#dbeafe] transition-all"
                        >
                            + Add
                        </button>
                    </div>

                    <div className="space-y-6">
                        {branches.length > 0 ? (
                            branches.map((branch) => (
                                <div key={branch._id} className="group relative bg-[#f8fafc] border border-slate-100 rounded-[30px] p-8 transition-all hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex items-start gap-5">
                                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-slate-50 group-hover:scale-110 transition-transform">
                                                <Building2 size={22} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-[16px] font-black text-[#1e293b]">{branch.name}</h3>
                                                    {branch.isMainBranch && (
                                                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-lg uppercase tracking-wider border border-indigo-100/50">Main Branch</span>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap gap-y-2 gap-x-6">
                                                    <div className="flex items-center gap-2 text-[#64748b] text-[13px] font-bold">
                                                        <MapPin size={14} className="text-[#94a3b8]" />
                                                        {branch.address}, {branch.city}
                                                    </div>
                                                    {branch.phone && (
                                                        <div className="flex items-center gap-2 text-[#64748b] text-[13px] font-bold">
                                                            <Phone size={14} className="text-[#94a3b8]" />
                                                            {branch.phone}
                                                        </div>
                                                    )}
                                                    {branch.email && (
                                                        <div className="flex items-center gap-2 text-[#64748b] text-[13px] font-bold">
                                                            <Mail size={14} className="text-[#94a3b8]" />
                                                            {branch.email}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handleDeleteBranch(branch._id)}
                                            className="self-end md:self-center p-4 bg-white text-red-400 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all shadow-sm border border-slate-50 md:opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 bg-[#f8fafc] rounded-[30px] border border-dashed border-slate-200">
                                <p className="text-slate-400 font-bold text-sm">No branches added yet.</p>
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="mt-4 text-indigo-600 font-black text-xs uppercase tracking-widest hover:text-indigo-700"
                                >
                                    + Create First Branch
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Contact & Address Section */}
                <div className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-sm transition-all hover:shadow-md mb-10">
                    <h2 className="text-[18px] font-black text-[#1e293b] mb-10 flex items-center gap-3">
                        Contact & Address
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Email</label>
                            <input
                                type="email"
                                value={profile.email}
                                onChange={(e) => updateProfileField('email', e.target.value)}
                                placeholder="Email"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Phone</label>
                            <input
                                type="tel"
                                value={profile.phone}
                                onChange={(e) => updateProfileField('phone', e.target.value)}
                                placeholder="Phone"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>

                        {/* Street Address - Full Width */}
                        <div className="col-span-full">
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Street Address</label>
                            <input
                                type="text"
                                value={profile.address}
                                onChange={(e) => updateProfileField('address', e.target.value)}
                                placeholder="Street Address"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">City</label>
                            <input
                                type="text"
                                value={profile.city}
                                onChange={(e) => updateProfileField('city', e.target.value)}
                                placeholder="City"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">State</label>
                            <input
                                type="text"
                                value={profile.state}
                                onChange={(e) => updateProfileField('state', e.target.value)}
                                placeholder="State"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Zip Code</label>
                            <input
                                type="text"
                                value={profile.zipCode}
                                onChange={(e) => updateProfileField('zipCode', e.target.value)}
                                placeholder="Zip Code"
                                className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100"
                            />
                        </div>
                    </div>
                </div>


                {/* Financial Year Section */}
                <div className="bg-white rounded-[40px] p-12 border border-slate-100 shadow-sm transition-all hover:shadow-md mb-12">
                    <h2 className="text-[18px] font-black text-[#1e293b] mb-10 flex items-center gap-3">
                        Financial Year
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">Start Month</label>
                            <div className="relative">
                                <select
                                    className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100 appearance-none cursor-pointer"
                                    value={profile.financialYear.startMonth}
                                    onChange={(e) => updateFinancialYear('startMonth', e.target.value)}
                                >
                                    <option>January</option>
                                    <option>February</option>
                                    <option>March</option>
                                    <option>April</option>
                                    <option>May</option>
                                    <option>June</option>
                                    <option>July</option>
                                    <option>August</option>
                                    <option>September</option>
                                    <option>October</option>
                                    <option>November</option>
                                    <option>December</option>
                                </select>
                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-[#94a3b8] tracking-[0.15em] uppercase mb-3 block ml-1">End Month</label>
                            <div className="relative">
                                <select
                                    className="w-full bg-[#f8fafc] border border-slate-100 rounded-2xl px-6 py-4.5 text-[14px] font-bold text-[#334155] focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all border-transparent focus:border-indigo-100 appearance-none cursor-pointer"
                                    value={profile.financialYear.endMonth}
                                    onChange={(e) => updateFinancialYear('endMonth', e.target.value)}
                                >
                                    <option>January</option>
                                    <option>February</option>
                                    <option>March</option>
                                    <option>April</option>
                                    <option>May</option>
                                    <option>June</option>
                                    <option>July</option>
                                    <option>August</option>
                                    <option>September</option>
                                    <option>October</option>
                                    <option>November</option>
                                    <option>December</option>
                                </select>
                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end mb-20">
                    <button
                        onClick={handleSaveProfile}
                        className="flex items-center gap-3 px-10 py-5 bg-[#4f46e5] text-white rounded-[22px] text-[15px] font-black tracking-wide shadow-xl shadow-indigo-200 hover:bg-[#4338ca] hover:scale-105 transition-all"
                    >
                        <Save size={20} strokeWidth={2.5} />
                        Save Trust Profile
                    </button>
                </div>
            </div>
            <BranchModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAddBranch={handleAddBranch}
            />
        </>
    );
};

export default TrustProfile;
