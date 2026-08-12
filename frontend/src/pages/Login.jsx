import React, { useState, useEffect } from 'react';
import { Mail, Lock, ArrowRight, Eye, EyeOff, User, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [roles, setRoles] = useState([]);
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();



    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { email, password } = formData;
            
            if (!email || !password) {
                throw new Error('Email and password are required.');
            }

            const response = await axios.post(`${API_BASE_URL}/users/login`, {
                email,
                password
            });

            const user = response.data.user;
            
            // Store user info
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('userRole', user.role);
            localStorage.setItem('userPermissions', JSON.stringify(user.permissions || []));

            // Auto-redirection based on role
            if (user.role === 'Super Admin' || user.role === 'Admin') {
                navigate('/home');
            } else {
                navigate('/donations');
            }
            
        } catch (error) {
            setError(error.response?.data?.error || error.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#030712] relative overflow-hidden font-sans">
            {/* Background Decorative Glows */}
            <div className="absolute top-1/4 -left-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-1/4 -right-24 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>

            <div className="w-full max-w-md bg-[#0f172a]/30 backdrop-blur-xl border border-white/5 rounded-[24px] shadow-2xl p-10 relative z-10">
                {/* Logo and Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-[#1e293b]/50 border border-white/10 rounded-2xl shadow-inner mb-6">
                        <div className="relative flex items-center justify-center">
                            <div className="w-8 h-8 border-2 border-white/20 rounded-lg flex items-center justify-center">
                                <ArrowRight className="text-white w-4 h-4" />
                            </div>
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Smart Ledger</h1>
                    <p className="text-slate-400 mt-2 text-sm">Please enter your details to sign in</p>
                </div>

                {error && (
                    <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-medium text-center animate-in fade-in slide-in-from-top-1">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">


                    {/* Email Address */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 tracking-wide ml-1">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={16} />
                            </div>
                            <input
                                type="email"
                                name="email"
                                className="w-full bg-[#1e293b]/40 border border-white/5 text-white pl-11 pr-4 py-3.5 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 text-sm font-medium"
                                placeholder="name@company.com"
                                onChange={handleChange}
                                value={formData.email}
                            />
                        </div>
                    </div>



                    {/* Password */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 tracking-wide ml-1">Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={16} />
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                required
                                className="w-full bg-[#1e293b]/40 border border-white/5 text-white pl-11 pr-11 py-3.5 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 text-sm font-medium"
                                placeholder="••••••••"
                                onChange={handleChange}
                                value={formData.password}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 group active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed text-sm mt-4"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                        {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
