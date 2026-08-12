
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ChevronLeft, Save, Shield, Check,
    Eye, Edit, Plus, Trash2, Globe
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const EditRole = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState(null);
    const [saving, setSaving] = useState(false);

    const moduleConfig = [
        { name: 'Trust Profile', path: '/trust' },
        { name: 'Branch Management', path: '/branches' },
        { name: 'Bank Management', path: '/bank-dashboard' },
        { name: 'Manage Roles', path: '/roles' },
        { name: 'Manage Users', path: '/users' },
        { name: 'Donor Management', path: '/donors' },
        { name: 'Donation Management', path: '/donations' },
        { name: 'Income Management', path: '/income' },
        { name: 'Expense Management', path: '/expenses' },
        { name: 'Reports Access', path: '/reports' },
        { name: 'Organization Settings', path: '/trust' }
    ];

    const [permissions, setPermissions] = useState(() =>
        moduleConfig.map(mod => ({
            module: mod.name,
            path: mod.path,
            view: false,
            edit: false,
            add: false,
            delete: false
        }))
    );

    useEffect(() => {
        fetchRoleDetails();
    }, [id]);

    const fetchRoleDetails = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/roles/${id}`);
            setRole(response.data);

            const existingPerms = response.data.permissions || [];
            const initialPerms = moduleConfig.map(mod => {
                const found = existingPerms.find(p => p.module === mod.name);
                return {
                    module: mod.name,
                    path: mod.path,
                    view: found?.view || false,
                    edit: found?.edit || false,
                    add: found?.add || false,
                    delete: found?.delete || false
                };
            });
            setPermissions(initialPerms);
        } catch (error) {
            console.error('Error fetching role:', error);
        } finally {
            setLoading(false);
        }
    };

    const togglePermission = (moduleIndex, field) => {
        const newPermissions = [...permissions];
        newPermissions[moduleIndex] = { ...newPermissions[moduleIndex] };
        newPermissions[moduleIndex][field] = !newPermissions[moduleIndex][field];
        setPermissions(newPermissions);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await axios.put(`${API_BASE_URL}/roles/${id}`, {
                ...role,
                permissions: permissions.map(({ path, ...rest }) => rest) // Don't save path in DB
            });
            alert('Settings saved successfully');
            navigate('/roles');
        } catch (error) {
            console.error('Error saving:', error);
            alert('Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50/30">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4f46e5]"></div>
            </div>
        );
    }

    const activeCount = permissions.reduce((acc, p) => {
        return acc + [p.view, p.edit, p.add, p.delete].filter(Boolean).length;
    }, 0);

    return (
        <div className="p-1 max-w-7xl mx-auto bg-slate-50/30 min-h-full">
            {/* Header Section */}
            <div className="flex items-center gap-6 mb-16">
                <button
                    onClick={() => navigate('/roles')}
                    className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center bg-white text-slate-400 hover:text-[#4f46e5] hover:border-[#4f46e5] transition-all shadow-sm"
                >
                    <ChevronLeft size={24} />
                </button>
                <div>
                    <h1 className="text-[30px] font-black text-[#1e293b] leading-none mb-1">{role ? role.role : 'System'} Authority</h1>
                    <p className="text-[#94a3b8] font-black text-[11px] tracking-[0.1em] uppercase">Manage permissions and access levels</p>
                </div>
            </div>

            {/* Status Bar */}
            <div className="bg-white rounded-[40px] shadow-2xl shadow-indigo-100/20 p-10 mb-16 border border-slate-100/50 flex items-center justify-between">
                <div className="flex items-center gap-8 pl-4">
                    <div className="w-16 h-16 bg-[#eef2ff] rounded-[24px] flex items-center justify-center text-[#4f46e5]">
                        <Shield size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-[#94a3b8] tracking-[0.2em] uppercase mb-2">Role Status</p>
                        <div className="flex items-center gap-2.5">
                            <div className={`w-3 h-3 rounded-full ${role?.status === 'Active' ? 'bg-[#10b981] shadow-[0_0_12px_rgba(16,185,129,0.8)]' : 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]'}`}></div>
                            <span className="text-[13px] font-black text-[#1e293b] tracking-wide uppercase">SYSTEM AUTHORITY ({role?.status || 'UNKNOWN'})</span>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-[#4f46e5] hover:bg-[#4338ca] text-white px-12 py-5 rounded-[24px] font-black text-[13px] tracking-[0.15em] uppercase flex items-center gap-4 transition-all shadow-2xl shadow-indigo-200 active:scale-95 disabled:opacity-50"
                >
                    <Save size={20} />
                    {saving ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
            </div>

            {/* Permissions Section Header */}
            <div className="flex items-center justify-between mb-12 px-6">
                <div className="flex items-center gap-4">
                    <div className="w-1.5 h-8 bg-[#4f46e5] rounded-full"></div>
                    <h2 className="text-[13px] font-black text-[#1e293b] tracking-[0.2em] uppercase">Permissions</h2>
                </div>
                <div className="text-[11px] font-black text-[#94a3b8] tracking-[0.2em] uppercase">
                    Modules: {permissions.length}
                </div>
            </div>

            {/* Modules Grid */}
            <div className="space-y-4">
                {permissions.map((perm, idx) => (
                    <ModuleCard
                        key={perm.module}
                        perm={perm}
                        onToggle={(field) => togglePermission(idx, field)}
                        onVisit={(action) => {
                            const path = action ? `${perm.path}?action=${action}` : perm.path;
                            navigate(path);
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

const ModuleCard = ({ perm, onToggle, onVisit }) => {
    const activePermsCount = [perm.view, perm.edit, perm.add, perm.delete].filter(Boolean).length;

    return (
        <div className="bg-white rounded-[45px] p-8 border border-slate-100 shadow-sm flex items-center justify-between transition-all hover:shadow-xl hover:border-indigo-100 group mb-8">
            <div className="flex items-center gap-10 pl-4">
                <div
                    onClick={onVisit}
                    className="w-24 h-24 bg-[#f8fafc] rounded-full flex items-center justify-center text-[#e2e8f0] font-black text-4xl shadow-inner transition-colors group-hover:bg-[#eef2ff] group-hover:text-[#4f46e5]/20 cursor-pointer"
                >
                    {perm.module.charAt(0)}
                </div>
                <div>
                    <h3
                        onClick={onVisit}
                        className="text-[22px] font-black text-[#1e293b] mb-2 cursor-pointer hover:text-[#4f46e5] transition-colors"
                    >
                        {perm.module}
                    </h3>
                    <div className="flex flex-col gap-2">
                        <button
                            onClick={onVisit}
                            className="text-[#cbd5e1] hover:text-[#4f46e5] transition-colors self-start"
                        >
                            <span className="p-1 px-2 rounded-lg border border-slate-100 bg-slate-50 flex items-center gap-2">
                                <Globe size={14} />
                            </span>
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#10b981]"></div>
                            <span className="text-[12px] font-black tracking-[0.15em] text-[#10b981] uppercase">{activePermsCount} Permissions Active</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-5 pr-4">
                <PermissionButton
                    active={perm.view}
                    onClick={() => onToggle('view')}
                    onVisit={() => onVisit('view')}
                    label="VIEW"
                    icon={<Eye size={20} />}
                    activeClass="bg-[#4f46e5] shadow-lg shadow-indigo-500/50"
                    colorHex="#4f46e5"
                    hasSubIcon={true}
                />
                <PermissionButton
                    active={perm.edit}
                    onClick={() => onToggle('edit')}
                    onVisit={() => onVisit('edit')}
                    label="EDIT"
                    icon={<Edit size={18} />}
                    activeClass="bg-[#f97316] shadow-lg shadow-orange-500/50"
                    colorHex="#f97316"
                    hasSubIcon={true}
                />
                <PermissionButton
                    active={perm.add}
                    onClick={() => onToggle('add')}
                    onVisit={() => onVisit('add')}
                    label="ADD"
                    icon={<Plus size={22} />}
                    activeClass="bg-[#10b981] shadow-lg shadow-emerald-500/50"
                    colorHex="#10b981"
                    hasSubIcon={true}
                />
                <PermissionButton
                    active={perm.delete}
                    onClick={() => onToggle('delete')}
                    onVisit={() => onVisit('delete')}
                    label="DELETE"
                    icon={<Trash2 size={18} />}
                    activeClass="bg-[#ef4444] shadow-lg shadow-red-500/50"
                    colorHex="#ef4444"
                    hasSubIcon={true}
                />
            </div>
        </div>
    );
};

const PermissionButton = ({ active, onClick, label, icon, activeClass, hasSubIcon, onVisit, colorHex }) => {
    const handleMainClick = (e) => {
        onClick(); // Toggle ON or OFF
    };

    const handleToggleClick = (e) => {
        e.stopPropagation();
        onClick(); // Toggle OFF specifically
    };

    return (
        <div
            onClick={handleMainClick}
            className={`flex items-center justify-between min-w-[135px] px-6 py-4 rounded-[24px] text-[11px] font-black tracking-[0.08em] transition-all duration-300 cursor-pointer group/btn ${active
                ? `${activeClass} text-white shadow-2xl scale-[1.02] border-transparent`
                : 'bg-white text-[#cbd5e1] border border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                }`}
        >
            <div className="flex items-center gap-3 flex-1 pointer-events-none">
                <span className={active ? 'text-white' : 'text-[#cbd5e1]'}>{React.cloneElement(icon, { size: 16, strokeWidth: 3 })}</span>
                <span className="mt-0.5">{label}</span>
            </div>
            {active && (
                <div
                    onClick={handleToggleClick}
                    className="ml-4 flex items-center justify-center"
                >
                    {hasSubIcon ? (
                        <div
                            className="w-5.5 h-5.5 rounded-full bg-white flex items-center justify-center transition-transform hover:scale-110 shadow-sm"
                            title="Click to Untoggle"
                        >
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colorHex }}></div>
                        </div>
                    ) : (
                        <div className="w-5.5 h-5.5 rounded-full bg-white/20 flex items-center justify-center">
                            <Check size={13} strokeWidth={4} className="text-white" />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default EditRole;
