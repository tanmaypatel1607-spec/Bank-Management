import React from 'react';
import {
    Users,
    FileText,
    LogOut,
    PieChart as PieChartIcon,
    Shield,
    Heart,
    PlusCircle,
    Landmark,
    BarChart2,
    BookOpen,
    ShieldCheck,
    Folder,
    LayoutGrid,
    GitBranch
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        navigate('/login');
    };

    const navItems = [
        { label: 'Dashboard', icon: LayoutGrid, path: '/home' },
        { label: 'Users', icon: Users, path: '/users' },
        { label: 'Roles', icon: Shield, path: '/roles' },
        { label: 'Trust Profile\nManagement', icon: Shield, path: '/trust' },
        { label: 'Branches', icon: GitBranch, path: '/branches' },
        { label: 'Bank & Cash\nManagement', icon: Landmark, path: '/bank-dashboard' },
        { label: 'Donor\nManagement', icon: Heart, path: '/donors' },
        { label: 'Donation\nManagement', icon: PlusCircle, path: '/donations' },
        { label: 'Tax', icon: ShieldCheck, path: '/tax' },
        { label: 'Income\nManagement', icon: FileText, path: '/income' },
        { label: 'Expense\nManagement', icon: BarChart2, path: '/expenses' },
        { label: 'Accounting & Ledger', icon: Landmark, path: '/accounting' },
        { label: 'Reports\nDashboard', icon: PieChartIcon, path: '/reports' },
        { label: 'Financial\nReports', icon: BarChart2, path: '/financial-reports' },
        { label: 'Document\nManagement', icon: Folder, path: '/documents' },
    ];

    return (
        <aside className="w-[300px] bg-[#0b0e14] text-slate-400 flex flex-col hidden lg:flex border-r border-white/5 h-screen overflow-hidden">
            {/* Branding Header */}
            <div className="p-8 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
                    <PieChartIcon className="text-white w-7 h-7" />
                </div>
                <span className="text-white font-black text-[22px] tracking-tight leading-none uppercase italic">Smart<br />Ledger</span>
            </div>

            {/* Navigation Content with Scrollbar */}
            <nav className="flex-1 px-4 space-y-2 mt-2 overflow-y-auto custom-sidebar-scroll pb-10">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`w-full flex items-center gap-4 px-6 py-4 rounded-[20px] transition-all duration-300 transform ${isActive
                                ? 'bg-indigo-600 text-white shadow-[0_10px_30px_rgba(79,70,229,0.4)] scale-[1.02]'
                                : 'hover:bg-white/5 text-slate-500 hover:text-white hover:pl-8'
                                }`}
                        >
                            <item.icon size={20} className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
                            <span className="text-[13px] font-black uppercase tracking-widest text-left leading-tight break-words whitespace-pre-line">
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </nav>

            {/* Logout Footer */}
            <div className="p-6 mt-auto">
                <div className="h-px bg-white/5 mb-6 mx-4"></div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 px-8 py-5 rounded-2xl text-slate-500 font-black text-[13px] uppercase tracking-widest hover:bg-rose-500/10 hover:text-rose-500 transition-all group"
                >
                    <LogOut size={20} className="shrink-0 text-slate-500 group-hover:text-rose-500" /> 
                    <span>Logout</span>
                </button>
            </div>

            {/* Premium Custom Scrollbar "Slider" Styling */}
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-sidebar-scroll::-webkit-scrollbar {
                    width: 10px;
                }
                .custom-sidebar-scroll::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                }
                .custom-sidebar-scroll::-webkit-scrollbar-thumb {
                    background: #4b5563; /* Darker slate/gray thumb */
                    border-radius: 10px;
                    border: 2px solid transparent;
                    background-clip: padding-box;
                    transition: all 0.3s ease;
                }
                .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
                    background: #6b7280;
                    border: 1px solid transparent;
                    background-clip: padding-box;
                }
                
                /* Up/Down Arrow Buttons as seen in the user's image */
                .custom-sidebar-scroll::-webkit-scrollbar-button:single-button {
                    background-color: transparent;
                    display: block;
                    background-size: 8px;
                    background-repeat: no-repeat;
                    height: 12px;
                    width: 10px;
                    background-position: center;
                }

                .custom-sidebar-scroll::-webkit-scrollbar-button:single-button:vertical:decrement {
                    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' fill='rgba(148, 163, 184, 0.8)'><polygon points='50,20 10,80 90,80'/></svg>");
                }

                .custom-sidebar-scroll::-webkit-scrollbar-button:single-button:vertical:increment {
                    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' fill='rgba(148, 163, 184, 0.8)'><polygon points='50,80 10,20 90,20'/></svg>");
                }
                
                .custom-sidebar-scroll::-webkit-scrollbar-button:hover {
                    background-color: rgba(255, 255, 255, 0.1);
                    border-radius: 4px;
                }
            `}} />
        </aside>
    );
};

export default Sidebar;
