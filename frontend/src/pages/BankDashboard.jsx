import React, { useState, useEffect } from 'react';
import {
    Wallet,
    TrendingUp,
    Briefcase,
    Building,
    Plus,
    Trash2,
    Save,
    Loader2
} from 'lucide-react';
import axios from 'axios';
import { useTrust } from '../context/TrustContext';

const API_BASE_URL = 'http://localhost:4000';

const BankDashboard = () => {
    const { selectedTrustId } = useTrust();
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [trustInfo, setTrustInfo] = useState({ name: 'Pratham Education Foundation', connectedTrusts: 7 });

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            // We'll fetch from /accounts/read
            const url = selectedTrustId && selectedTrustId !== 'all'
                ? `${API_BASE_URL}/accounts/read?trustId=${selectedTrustId}`
                : `${API_BASE_URL}/accounts/read`;
            const response = await axios.get(url);
            setAccounts(response.data);
            
            // Fetch Trust Count for Stats
            const trustsResponse = await axios.get(`${API_BASE_URL}/trusts/read`);
            setTrustInfo(prev => ({ 
                ...prev, 
                connectedTrusts: trustsResponse.data.trusts?.length || 7,
                name: trustsResponse.data.trusts?.find(t => t._id === selectedTrustId)?.name || 'Pratham Education Foundation'
            }));
        } catch (error) {
            console.error('Error fetching accounts:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, [selectedTrustId]);

    const addAccount = (type) => {
        const newAcc = {
            _id: `temp-${Date.now()}`,
            name: '',
            type,
            accountNumber: '',
            ifsc: type === 'Bank' ? '' : '',
            description: type === 'Cash' ? '' : '',
            balance: 0,
            trustId: selectedTrustId !== 'all' ? selectedTrustId : null
        };
        setAccounts([...accounts, newAcc]);
    };

    const handleAccountChange = (id, field, value) => {
        setAccounts(accounts.map(acc => 
            acc._id === id ? { ...acc, [field]: value } : acc
        ));
    };

    const deleteAccount = async (id) => {
        if (id.startsWith('temp-')) {
            setAccounts(accounts.filter(acc => acc._id !== id));
            return;
        }
        
        if (window.confirm('Are you sure you want to delete this account?')) {
            try {
                await axios.delete(`${API_BASE_URL}/accounts/delete/${id}`);
                setAccounts(accounts.filter(acc => acc._id !== id));
            } catch (err) {
                console.error('Delete failed:', err);
            }
        }
    };

    const saveAllAccounts = async () => {
        if (selectedTrustId === 'all') {
            alert('Please select a specific trust to save accounts.');
            return;
        }

        setIsSaving(true);
        try {
            // Separate new and existing accounts
            for (let acc of accounts) {
                if (acc._id.toString().startsWith('temp-')) {
                    const { _id, ...cleanData } = acc;
                    await axios.post(`${API_BASE_URL}/accounts/create`, {
                        ...cleanData,
                        trustId: selectedTrustId
                    });
                } else {
                    await axios.put(`${API_BASE_URL}/accounts/update/${acc._id}`, acc);
                }
            }
            alert('Accounts saved successfully!');
            fetchAccounts();
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save accounts.');
        } finally {
            setIsSaving(false);
        }
    };

    const bankAccounts = accounts.filter(acc => acc.type === 'Bank');
    const cashAccounts = accounts.filter(acc => acc.type === 'Cash');

    return (
        <div className="p-8 max-w-[1440px] mx-auto min-h-screen space-y-12 bg-[#fcfdfe]">
                {/* Header Section */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-indigo-600 rounded-[18px] flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
                            <Wallet className="w-7 h-7" />
                        </div>
                        <div>
                            <h1 className="text-[28px] font-black text-slate-900 tracking-tight">Bank & <span className="text-indigo-600">Cash Management</span></h1>
                            <p className="text-[13px] font-bold text-slate-400 mt-0.5">Manage accounts for {trustInfo.name}</p>
                        </div>
                    </div>
                    <button className="flex items-center gap-2.5 px-6 py-3 bg-white border border-slate-100 rounded-2xl text-[13px] font-black text-slate-600 hover:shadow-md transition-all group">
                         <Building className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                         Trust Profile
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Stat Card - Bank */}
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-500 min-h-[180px] flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-indigo-50 rounded-[18px] flex items-center justify-center text-indigo-600 shadow-inner group-hover:rotate-6 transition-transform">
                                <TrendingUp className="w-5 h-5" />
                            </div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-5 mb-2">Total Bank Accounts</h3>
                            <div className="text-[42px] font-black text-slate-900 tracking-tighter leading-none">{bankAccounts.length}</div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/20 rounded-bl-[80px] -mr-8 -mt-8"></div>
                    </div>

                    {/* Stat Card - Cash */}
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-500 min-h-[180px] flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-blue-50 rounded-[18px] flex items-center justify-center text-blue-600 shadow-inner group-hover:rotate-6 transition-transform">
                                <Briefcase className="w-5 h-5" />
                            </div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-5 mb-2">Total Cash Accounts</h3>
                            <div className="text-[42px] font-black text-slate-900 tracking-tighter leading-none">{cashAccounts.length}</div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/20 rounded-bl-[80px] -mr-8 -mt-8"></div>
                    </div>

                    {/* Stat Card - Trusts */}
                    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-500 min-h-[180px] flex flex-col justify-between">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-amber-50 rounded-[18px] flex items-center justify-center text-amber-600 shadow-inner group-hover:rotate-6 transition-transform">
                                <Building className="w-5 h-5" />
                            </div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-5 mb-2">Connected Trusts</h3>
                            <div className="text-[42px] font-black text-slate-900 tracking-tighter leading-none">{trustInfo.connectedTrusts}</div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50/20 rounded-bl-[80px] -mr-8 -mt-8"></div>
                    </div>
                </div>

                {/* Bank Accounts Section */}
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-10 space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                                <Building className="w-5 h-5" />
                            </div>
                            <h2 className="text-[19px] font-black text-slate-900 tracking-tight">Bank Accounts</h2>
                        </div>
                        <button 
                            onClick={() => addAccount('Bank')}
                            className="px-5 py-2.5 bg-indigo-50 text-indigo-600 text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-600 hover:text-white transition-all transform active:scale-95 shadow-sm shadow-indigo-100"
                        >
                            + Add Bank Account
                        </button>
                    </div>

                    <div className="space-y-4">
                        {bankAccounts.length === 0 && (
                             <div className="py-12 text-center text-slate-400 font-bold border-2 border-dashed border-slate-100 rounded-[30px]">No bank accounts found for this trust.</div>
                        )}
                        {bankAccounts.map((acc, i) => (
                            <div key={acc._id} className="flex flex-wrap items-center gap-6 p-4 bg-slate-50 border border-slate-100 rounded-[28px] animate-in slide-in-from-left-4 fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="flex-1 min-w-[200px]">
                                    <input 
                                        type="text" 
                                        value={acc.name}
                                        onChange={(e) => handleAccountChange(acc._id, 'name', e.target.value)}
                                        placeholder="Account Name (e.g., SBI Main)"
                                        className="w-full bg-white border border-slate-100 rounded-2xl px-5 py-3 text-[13px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all shadow-sm"
                                    />
                                </div>
                                <div className="flex-1 min-w-[180px]">
                                    <input 
                                        type="text" 
                                        value={acc.accountNumber}
                                        onChange={(e) => handleAccountChange(acc._id, 'accountNumber', e.target.value)}
                                        placeholder="Account Number"
                                        className="w-full bg-white border border-slate-100 rounded-2xl px-5 py-3 text-[13px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all shadow-sm"
                                    />
                                </div>
                                <div className="flex-1 min-w-[150px]">
                                    <input 
                                        type="text" 
                                        value={acc.ifsc}
                                        onChange={(e) => handleAccountChange(acc._id, 'ifsc', e.target.value)}
                                        placeholder="IFSC Code"
                                        className="w-full bg-white border border-slate-100 rounded-2xl px-5 py-3 text-[13px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-100 transition-all shadow-sm"
                                    />
                                </div>
                                <button 
                                    onClick={() => deleteAccount(acc._id)}
                                    className="w-11 h-11 bg-white border border-slate-100 text-rose-400 hover:bg-rose-50 hover:text-rose-600 rounded-2xl flex items-center justify-center transition-all shadow-sm active:scale-90"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cash Accounts Section */}
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden p-10 space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                                <Wallet className="w-5 h-5" />
                            </div>
                            <h2 className="text-[19px] font-black text-slate-900 tracking-tight">Cash Accounts</h2>
                        </div>
                        <button 
                            onClick={() => addAccount('Cash')}
                            className="px-5 py-2.5 bg-amber-50 text-amber-600 text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-600 hover:text-white transition-all transform active:scale-95 shadow-sm shadow-amber-100"
                        >
                            + Add Cash Account
                        </button>
                    </div>

                    <div className="space-y-4">
                         {cashAccounts.length === 0 && (
                             <div className="py-12 text-center text-slate-400 font-bold border-2 border-dashed border-slate-100 rounded-[30px]">No cash accounts found for this trust.</div>
                        )}
                        {cashAccounts.map((acc, i) => (
                            <div key={acc._id} className="flex flex-wrap items-center gap-6 p-4 bg-slate-50 border border-slate-100 rounded-[28px] animate-in slide-in-from-left-4 fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="flex-1 min-w-[200px]">
                                    <input 
                                        type="text" 
                                        value={acc.name}
                                        onChange={(e) => handleAccountChange(acc._id, 'name', e.target.value)}
                                        placeholder="Account Name (e.g., Petty Cash)"
                                        className="w-full bg-white border border-slate-100 rounded-2xl px-5 py-3 text-[13px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-100 transition-all shadow-sm"
                                    />
                                </div>
                                <div className="flex-1 min-w-[180px]">
                                    <input 
                                        type="text" 
                                        value={acc.accountNumber}
                                        onChange={(e) => handleAccountChange(acc._id, 'accountNumber', e.target.value)}
                                        placeholder="Reference / ID"
                                        className="w-full bg-white border border-slate-100 rounded-2xl px-5 py-3 text-[13px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-100 transition-all shadow-sm"
                                    />
                                </div>
                                <div className="flex-[1.5] min-w-[250px]">
                                    <input 
                                        type="text" 
                                        value={acc.description}
                                        onChange={(e) => handleAccountChange(acc._id, 'description', e.target.value)}
                                        placeholder="Detailed operational cash transactions"
                                        className="w-full bg-white border border-slate-100 rounded-2xl px-5 py-3 text-[13px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-amber-100 transition-all shadow-sm"
                                    />
                                </div>
                                <button 
                                    onClick={() => deleteAccount(acc._id)}
                                    className="w-11 h-11 bg-white border border-slate-100 text-rose-400 hover:bg-rose-50 hover:text-rose-600 rounded-2xl flex items-center justify-center transition-all shadow-sm active:scale-90"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-end pt-4 pb-10">
                    <button 
                        onClick={saveAllAccounts}
                        disabled={isSaving || (selectedTrustId === 'all')}
                        className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-5 rounded-[22px] font-black text-sm shadow-xl shadow-indigo-200 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover:translate-y-0.5 transition-transform" />}
                        Save Accounts
                    </button>
                </div>
        </div>
    );
};

export default BankDashboard;
