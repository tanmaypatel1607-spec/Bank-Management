import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import {
    Search,
    Plus,
    Filter,
    ChevronDown,
    User,
    Building2,
    Phone,
    Mail,
    X,
    Loader2,
    Edit,
    Trash2
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const Donors = () => {
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState('All Categories');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingDonor, setEditingDonor] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        pan: '',
        type: 'General',
        category: 'Individual',
        totalContribution: 0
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

    const canAddDonors = React.useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Donor Management');
        return userModulePerms?.add === true;
    }, [userPermissions, userRole]);

    const canEditDonors = React.useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Donor Management');
        return userModulePerms?.edit === true;
    }, [userPermissions, userRole]);

    const canDeleteDonors = React.useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Donor Management');
        return userModulePerms?.delete === true;
    }, [userPermissions, userRole]);

    useEffect(() => {
        fetchDonors();
    }, []);

    const fetchDonors = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/donors/read`);
            setDonors(response.data);
        } catch (error) {
            console.error('Error fetching donors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDonor = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingDonor) {
                await axios.put(`${API_BASE_URL}/donors/${editingDonor._id}`, formData);
            } else {
                await axios.post(`${API_BASE_URL}/donors/create`, formData);
            }
            await fetchDonors();
            setIsModalOpen(false);
            setEditingDonor(null);
            setFormData({ name: '', email: '', phone: '', pan: '', type: 'General', category: 'Individual', totalContribution: 0 });
        } catch (error) {
            console.error('Error saving donor:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const openEditModal = (donor) => {
        setEditingDonor(donor);
        setFormData({ ...donor });
        setIsModalOpen(true);
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'Member': return 'bg-blue-50 text-[#4f46e5] border-blue-100';
            case 'Sponsor': return 'bg-amber-50 text-amber-600 border-amber-100';
            case 'General': return 'bg-slate-50 text-slate-400 border-slate-100';
            default: return 'bg-blue-50 text-blue-600 border-blue-100';
        }
    };

    const handleDeleteDonor = async (donorId) => {
        if (window.confirm('Are you sure you want to delete this donor?')) {
            try {
                await axios.delete(`${API_BASE_URL}/donors/${donorId}`);
                await fetchDonors();
            } catch (error) {
                console.error('Error deleting donor:', error);
            }
        }
    };

    const filteredDonors = donors.filter(donor => {
        const matchesSearch = donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            donor.pan.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = selectedType === 'All Categories' || donor.type === selectedType;
        return matchesSearch && matchesType;
    });

    return (
        <>
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in duration-200">
                    <div className="bg-white rounded-[24px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 relative">
                        <div className="p-12">
                            <div className="flex items-center justify-between mb-10">
                                <h2 className="text-[20px] font-black text-slate-900">{editingDonor ? 'Edit Donor' : 'Add New Donor'}</h2>
                                <button 
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-slate-400 hover:text-slate-600 transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleCreateDonor} className="space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    {/* Donor Type (Maps to Category) */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Donor Type</label>
                                        <div className="relative">
                                            <select 
                                                value={formData.category}
                                                onChange={(e) => setFormData({...formData, category: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option>Individual</option>
                                                <option>Organization</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Category (Maps to Type) */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                                        <div className="relative">
                                            <select 
                                                value={formData.type}
                                                onChange={(e) => setFormData({...formData, type: e.target.value})}
                                                className="w-full bg-[#f8fafc] border-none rounded-xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none appearance-none cursor-pointer"
                                            >
                                                <option>General</option>
                                                <option>Member</option>
                                                <option>Sponsor</option>
                                            </select>
                                            <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Full Name */}
                                    <div className="col-span-full space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name / Organization Name</label>
                                        <input 
                                            type="text" 
                                            value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            className="w-full bg-[#f8fafc] border-none rounded-xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none"
                                        />
                                    </div>

                                    {/* PAN Number */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">PAN Number</label>
                                        <input 
                                            type="text" 
                                            value={formData.pan}
                                            onChange={(e) => setFormData({...formData, pan: e.target.value.toUpperCase()})}
                                            className="w-full bg-[#f8fafc] border-none rounded-xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none"
                                        />
                                    </div>

                                    {/* Contact Phone */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Phone</label>
                                        <input 
                                            type="text" 
                                            value={formData.phone}
                                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                            className="w-full bg-[#f8fafc] border-none rounded-xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none"
                                        />
                                    </div>

                                    {/* Email Address */}
                                    <div className="col-span-full space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                        <input 
                                            type="email" 
                                            value={formData.email}
                                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            className="w-full bg-[#f8fafc] border-none rounded-xl px-5 py-4 text-[13px] font-bold text-slate-700 outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-6 pt-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setIsModalOpen(false)}
                                        className="text-[13px] font-bold text-slate-400 hover:text-slate-600 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={submitting}
                                        className="flex items-center gap-2 px-10 py-4 bg-[#4f46e5] text-white rounded-[16px] text-[13px] font-black shadow-xl shadow-indigo-100 hover:bg-[#4338ca] hover:-translate-y-0.5 active:scale-95 transition-all"
                                    >
                                        {submitting && <Loader2 size={16} className="animate-spin" />}
                                        {editingDonor ? 'Save Changes' : 'Create Donor'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div className="p-10 max-w-[1440px] mx-auto min-h-screen bg-[#fcfdfe] transform scale-[0.98] origin-top">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <h1 className="text-[26px] font-black text-slate-900 leading-tight mb-1">Donor Management</h1>
                        <p className="text-[13px] font-bold text-slate-400">Manage organization donors and contribution history.</p>
                    </div>
                    {canAddDonors && (
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-[#4f46e5] text-white rounded-2xl text-[13px] font-black shadow-lg shadow-indigo-100 hover:scale-105 active:scale-95 transition-all">
                            <Plus size={18} /> Add Donor
                        </button>
                    )}
                </div>

                {/* Filter Bar */}
                <div className="bg-white rounded-[32px] p-5 border border-slate-100 shadow-sm mb-12 flex items-center gap-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by name or PAN..." 
                            className="w-full bg-slate-50 border-none rounded-2xl pl-14 pr-6 py-4 text-[14px] font-bold text-slate-600 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600">
                        <Filter size={20} />
                    </button>
                    <div className="relative w-48">
                        <select 
                            className="w-full bg-white border border-slate-100 rounded-2xl px-6 py-4 text-[13px] font-black text-slate-600 appearance-none outline-none cursor-pointer"
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            <option>All Categories</option>
                            <option>General</option>
                            <option>Member</option>
                            <option>Sponsor</option>
                        </select>
                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="flex items-center justify-center p-20"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredDonors.map((donor) => (
                            <div key={donor._id} className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden">
                                <div className="flex items-start justify-between mb-8">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${donor.category === 'Organization' ? 'bg-indigo-50 text-indigo-500' : 'bg-indigo-50 text-indigo-600 shadow-inner'}`}>
                                        {donor.category === 'Organization' ? <Building2 size={24} /> : <User size={24} />}
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {canEditDonors && (
                                            <button onClick={() => openEditModal(donor)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg"><Edit size={16}/></button>
                                        )}
                                        {canDeleteDonors && (
                                            <button onClick={() => handleDeleteDonor(donor._id)} className="p-2 text-rose-400 hover:bg-rose-50 rounded-lg"><Trash2 size={16}/></button>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <h3 className="text-[20px] font-black text-slate-900 mb-2 truncate">{donor.name}</h3>
                                    <div className="flex flex-wrap items-center gap-2 mb-4">
                                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider border ${getTypeColor(donor.type)}`}>
                                            {donor.type}
                                        </span>
                                        <span className="text-slate-400 text-[10px] font-black tracking-widest uppercase">
                                            PAN: {donor.pan}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4 mb-10">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <Phone size={14} className="flex-shrink-0" />
                                        <span className="text-[13px] font-bold">{donor.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <Mail size={14} className="flex-shrink-0" />
                                        <span className="text-[13px] font-bold truncate">{donor.email}</span>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-slate-50">
                                    <p className="text-[9px] font-black text-slate-400 tracking-[0.2em] uppercase mb-1">Total Contribution</p>
                                    <p className="text-[22px] font-black text-[#4f46e5]">₹{donor.totalContribution.toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default Donors;
