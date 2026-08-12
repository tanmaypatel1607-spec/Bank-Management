import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import { MoreVertical, UserPlus, Search, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import UserModal from '../components/UserModal';
import axios from 'axios';
import { useTrust } from '../context/TrustContext';

const API_BASE_URL = 'http://localhost:4000';

const Users = () => {
    const { selectedTrustId } = useTrust();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [activeMenuId, setActiveMenuId] = useState(null);
    const itemsPerPage = 5;

    const [allUsers, setAllUsers] = useState([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [loading, setLoading] = useState(false);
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
                    // Also update localStorage so it's fresh for other pages
                    localStorage.setItem('userPermissions', JSON.stringify(response.data.permissions));
                }
            } catch (err) {
                console.error('Failed to fetch latest permissions:', err);
            }
        };
        fetchLatestPermissions();
    }, [userRole]);

    const canAddUsers = useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Manage Users');
        return userModulePerms?.add === true;
    }, [userPermissions, userRole]);

    const canEditUsers = useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Manage Users');
        return userModulePerms?.edit === true;
    }, [userPermissions, userRole]);

    const canDeleteUsers = useMemo(() => {
        if (userRole === 'Super Admin') return true;
        const userModulePerms = userPermissions.find(p => p.module === 'Manage Users');
        return userModulePerms?.delete === true;
    }, [userPermissions, userRole]);

    const location = useLocation();
    const queryParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

    useEffect(() => {
        fetchUsers();
    }, [currentPage, searchTerm, sortConfig, selectedTrustId]);

    useEffect(() => {
        if (queryParams.get('action') === 'add' || queryParams.get('action') === 'edit') {
            openAddModal();
        }
    }, [queryParams]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/users/read`, {
                params: {
                    page: currentPage,
                    limit: itemsPerPage,
                    search: searchTerm,
                    sortBy: sortConfig.key,
                    order: sortConfig.direction,
                    trustId: selectedTrustId
                }
            });
            setAllUsers(response.data.users);
            setTotalUsers(response.data.total);
        } catch (error) {
            console.error('Error fetching users:', error);
            alert('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleAddUser = async (userData) => {
        try {
            const res = await axios.post(
                `${API_BASE_URL}/users/create`,
                userData
            );
            console.log("User Created:", res.data);
            alert("User added successfully");
            fetchUsers();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error adding user:', error);
            alert(error.response?.data?.error || 'Failed to add user');
        }
    };

    const handleUpdateUser = async (updatedUser) => {
        try {
            await axios.put(`${API_BASE_URL}/users/${updatedUser._id}`, updatedUser);
            fetchUsers();
            setEditingUser(null);
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error updating user:', error);
            alert(error.response?.data?.error || 'Failed to update user');
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`${API_BASE_URL}/users/${id}`);
                fetchUsers();
                setActiveMenuId(null);
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Failed to delete user');
            }
        }
    };

    const openAddModal = () => {
        setEditingUser(null);
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setIsModalOpen(true);
        setActiveMenuId(null);
    };

    const totalPages = Math.ceil(totalUsers / itemsPerPage);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
                    <p className="text-slate-500 font-medium mt-1">Manage and monitor all users in your system.</p>
                </div>
                <div className="flex gap-3">
                    {/* <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl font-bold transition-all hover:bg-slate-50 active:scale-95">
                        <Filter size={18} /> Filter
                    </button> */}
                    {canAddUsers && (
                        <button
                            onClick={openAddModal}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 active:scale-95"
                        >
                            <UserPlus size={20} /> Add User
                        </button>
                    )}
                </div>
            </div>

            {/* Modal */}
            <UserModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingUser(null);
                }}
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                user={editingUser}
            />

            {/* Search Bar */}
            <div className="mb-6 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-sm"
                />
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200/60 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-200/60">
                            <th
                                className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors"
                                onClick={() => handleSort('name')}
                            >
                                <div className="flex items-center gap-2">
                                    User <ArrowUpDown size={14} />
                                </div>
                            </th>
                            <th
                                className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors"
                                onClick={() => handleSort('role')}
                            >
                                <div className="flex items-center gap-2">
                                    Role <ArrowUpDown size={14} />
                                </div>
                            </th>
                            <th
                                className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors"
                                onClick={() => handleSort('status')}
                            >
                                <div className="flex items-center gap-2">
                                    Status <ArrowUpDown size={14} />
                                </div>
                            </th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Trust</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {allUsers.length > 0 ? (
                            allUsers.map((user) => (
                                <tr key={user._id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold border-2 border-white shadow-sm">
                                                {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">{user.name}</p>
                                                <p className="text-xs text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                                        {user.role}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${user.status === 'Active'
                                            ? 'bg-emerald-50 text-emerald-600'
                                            : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                            {user.trustId?.name || <span className="text-slate-400 italic">No Trust</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 relative">
                                        <button
                                            onClick={() => setActiveMenuId(activeMenuId === user._id ? null : user._id)}
                                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                                        >
                                            <MoreVertical size={18} />
                                        </button>

                                        {activeMenuId === user._id && (
                                            <>
                                                <div
                                                    className="fixed inset-0 z-10"
                                                    onClick={() => setActiveMenuId(null)}
                                                ></div>
                                                <div className="absolute right-6 top-12 w-32 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-20 animate-in fade-in zoom-in-95 duration-100">
                                                    {canEditUsers && (
                                                        <button
                                                            onClick={() => openEditModal(user)}
                                                            className="w-full text-left px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                                                        >
                                                            Edit
                                                        </button>
                                                    )}
                                                    {canDeleteUsers && (
                                                        <button
                                                            onClick={() => handleDeleteUser(user._id)}
                                                            className="w-full text-left px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-slate-400 font-medium">
                                    No users found matching your search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 bg-slate-50/30 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-sm text-slate-500 font-medium">
                            Showing <span className="text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-slate-900">{Math.min(currentPage * itemsPerPage, totalUsers)}</span> of <span className="text-slate-900">{totalUsers}</span> users
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${currentPage === i + 1
                                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                        : 'border border-slate-200 text-slate-600 hover:bg-white'
                                        }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2 border border-slate-200 rounded-lg hover:bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default Users;
