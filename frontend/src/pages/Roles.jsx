import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import {
    Shield, Users, UserCheck, UserX, Plus, Edit,
    Trash2, Search, MoreVertical, Eye
} from 'lucide-react';
import RoleModal from '../components/RoleModal';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:4000';

const Roles = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalRoles: 0,
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        roles: []
    });
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState(null);

    // Color mapping for roles
    const roleColors = {
        'Super Admin': 'purple',
        'Admin': 'blue',
        'Auditor': 'emerald',
        'Committee Member': 'orange',
        'default': 'slate'
    };

    const getColor = (roleName) => {
        return roleColors[roleName] || roleColors['default'];
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/roles/read`);
            const { stats: dashboardStats, roles } = response.data;

            // Define custom sort order: Super Admin -> Admin -> Others
            const roleOrder = {
                'Super Admin': 1,
                'Admin': 2,
                'Auditor': 3,
                'Committee Member': 4
            };

            const sortedRoles = roles.sort((a, b) => {
                return (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99);
            });

            setStats({
                totalRoles: dashboardStats.totalRoles,
                totalUsers: dashboardStats.totalUsers,
                activeUsers: dashboardStats.activeUsers,
                inactiveUsers: dashboardStats.inactiveUsers,
                roles: sortedRoles
            });
        } catch (error) {
            console.error('Error fetching role stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddRole = async (roleData) => {
        try {
            await axios.post(`${API_BASE_URL}/roles/create`, roleData);
            alert("Role added successfully");
            fetchStats();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error adding role:', error);
            alert(error.response?.data?.error || 'Failed to add role');
        }
    };

    const handleUpdateRole = async (updatedRole) => {
        try {
            await axios.put(`${API_BASE_URL}/roles/${updatedRole._id}`, updatedRole);
            fetchStats();
            setEditingRole(null);
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error updating role:', error);
            alert(error.response?.data?.error || 'Failed to update role');
        }
    };

    const handleDeleteRole = async (id) => {
        if (window.confirm('Are you sure you want to delete this role?')) {
            try {
                await axios.delete(`${API_BASE_URL}/roles/${id}`);
                fetchStats();
            } catch (error) {
                console.error('Error deleting role:', error);
                alert('Failed to delete role');
            }
        }
    };

    const openAddModal = () => {
        setEditingRole(null);
        setIsModalOpen(true);
    };

    const openEditModal = (role) => {
        setEditingRole(role);
        setIsModalOpen(true);
    };
    const navigateToPermissions = (id) => {
        navigate(`/roles/edit/${id}`);
    };

    return (
        <>
            <div className="p-4 max-w-[1600px] mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-2xl font-bold text-[#1e293b]">Roles Dashboard</h2>
                        <p className="text-[#64748b] text-[13px] mt-0.5">Manage and monitor all system roles and permissions.</p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 bg-[#4f46e5] hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md active:scale-95"
                    >
                        <Plus size={18} /> Add Role
                    </button>
                </div>

                {/* Top Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    <StatCard
                        icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><path d="m19 9-5 5-4-4-3 3" /><path d="M3 3v18h18" /></svg>}
                        label="TOTAL ROLES"
                        value={stats.totalRoles}
                        bgColor="bg-indigo-50"
                    />
                    <StatCard
                        icon={<Users size={22} className="text-blue-500" />}
                        label="TOTAL USERS"
                        value={stats.totalUsers}
                        bgColor="bg-blue-50"
                    />
                    <StatCard
                        icon={<UserCheck size={22} className="text-emerald-500" />}
                        label="ACTIVE USERS"
                        value={stats.activeUsers}
                        bgColor="bg-emerald-50"
                    />
                    <StatCard
                        icon={<Shield size={22} className="text-slate-500" />}
                        label="INACTIVE USERS"
                        value={stats.inactiveUsers}
                        bgColor="bg-slate-50"
                    />
                </div>

                {/* Role Analytics Section */}
                <div className="mb-6">
                    <h3 className="text-lg font-bold text-[#1e293b] mb-6 flex items-center gap-2">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m19 9-5 5-4-4-3 3" />
                            <path d="M3 3v18h18" />
                        </svg>
                        Role Analytics
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.roles.map((role) => (
                            <RoleCard
                                key={role.id}
                                role={role}
                                color={getColor(role.role)}
                                onEdit={() => openEditModal(role)}
                                onVisitPermissions={() => navigateToPermissions(role.id)}
                                onDelete={() => handleDeleteRole(role._id)}
                            />
                        ))}
                    </div>
                </div>

                {/* Role Modal */}
                <RoleModal
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setEditingRole(null);
                    }}
                    onAddRole={handleAddRole}
                    onUpdateRole={handleUpdateRole}
                    role={editingRole}
                />
            </div>
        </>
    );
};

const StatCard = ({ icon, label, value, bgColor }) => (
    <div className="bg-white p-5 rounded-2xl border border-[#e2e8f0] flex items-center gap-4 transition-all hover:shadow-sm">
        <div className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center shrink-0`}>
            {icon}
        </div>
        <div>
            <p className="text-[10px] font-bold text-[#94a3b8] tracking-widest mb-0.5 uppercase">{label}</p>
            <h4 className="text-xl font-black text-[#1e293b]">{value}</h4>
        </div>
    </div>
);

const RoleCard = ({ role, color, onEdit, onDelete, onVisitPermissions }) => {
    // Dynamic color classes
    const bgColors = {
        purple: 'bg-[#9333ea]',
        blue: 'bg-[#0ea5e9]',
        emerald: 'bg-[#10b981]',
        orange: 'bg-[#f97316]',
        slate: 'bg-[#64748b]',
    };

    // Semi-transparent bg for pills
    const pillColors = {
        purple: 'bg-white/20 text-white',
        blue: 'bg-white/20 text-white',
        emerald: 'bg-white/20 text-white',
        orange: 'bg-white/20 text-white',
        slate: 'bg-white/20 text-white',
    };

    const baseColor = bgColors[color] || bgColors.slate;
    const pillColor = pillColors[color] || pillColors.slate;

    const showDelete = role.role === 'Auditor' || role.role === 'Committee Member';

    return (
        <div className={`${baseColor} rounded-[40px] p-8 text-white relative shadow-lg transition-transform hover:-translate-y-1`}>
            <div className="flex justify-between items-start mb-8">
                <div className="bg-white p-4 rounded-3xl text-[#1e293b] shadow-sm">
                    {getRoleIcon(role.role, 28)}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onVisitPermissions}
                        className="bg-white p-2 rounded-full text-slate-400 hover:text-indigo-600 shadow-sm transition-colors"
                        title="Manage Permissions"
                    >
                        <Eye size={18} />
                    </button>
                    <button
                        onClick={onEdit}
                        className="bg-[#4f46e5] p-2 rounded-full text-white shadow-md transition-colors hover:bg-indigo-700"
                        title="Edit Role Details"
                    >
                        <Edit size={18} />
                    </button>
                    {showDelete && (
                        <button onClick={onDelete} className="bg-white p-2 rounded-full text-red-500 hover:text-red-700 shadow-sm transition-colors">
                            <Trash2 size={18} />
                        </button>
                    )}
                    <div className="bg-white w-8 h-8 rounded-full text-slate-400 flex items-center justify-center font-bold text-sm shadow-sm ml-1">
                        {role.userCount}
                    </div>
                </div>
            </div>

            <div className="mb-4">
                <h3 className="text-xl font-bold mb-3">{role.role}</h3>
                <div className="inline-flex items-center gap-1.5 bg-[#fef9c3] text-[#a16207] px-3 py-1 rounded-full text-[10px] font-bold">
                    <Edit size={10} /> EDITABLE
                </div>
            </div>


        </div>
    );
};

const getRoleIcon = (roleName, size = 24) => {
    switch (roleName) {
        case 'Super Admin': return <Shield size={size} />;
        case 'Admin': return <UserCheck size={size} />;
        case 'Auditor': return <Shield size={size} className="rotate-180" />;
        case 'Committee Member': return <Users size={size} />;
        default: return <Users size={size} />;
    }
};

export default Roles;
