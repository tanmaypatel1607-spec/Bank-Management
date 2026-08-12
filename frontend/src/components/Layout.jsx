import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
    return (
        <div className="flex h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
