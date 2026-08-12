import React, { useState, useMemo, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
    BookOpen,
    ClipboardList,
    FileEdit,
    ArrowLeftRight,
    Settings2,
    Lock,
    ChevronRight,
    Plus,
    ArrowLeft,
    Search,
    Download,
    ArrowUpRight,
    ArrowDownLeft,
    Wallet,
    CheckCircle2,
    X,
    FolderTree,
    AlertCircle,
    ArrowRightLeft,
    Layers,
    Activity,
    ShieldCheck,
    Trash2,
    Table,
    BarChart3,
    FileText,
    History,
    RefreshCw,
    TrendingUp,
    Calendar,
    PieChart
} from 'lucide-react';

// Import sub-components
import AccountingDashboard from '../components/accounting/AccountingDashboard';
import ChartOfAccounts from '../components/accounting/ChartOfAccounts';
import JournalEntries from '../components/accounting/JournalEntries';
import PeriodClosing from '../components/accounting/PeriodClosing';
import ReportSuite from '../components/accounting/ReportSuite';
import COAInitializationModal from '../components/accounting/COAInitializationModal';
import LedgerInitializationModal from '../components/accounting/LedgerInitializationModal';
import JournalInitializationModal from '../components/accounting/JournalInitializationModal';
import PeriodClosingInitializationModal from '../components/accounting/PeriodClosingInitializationModal';
import ReportsInitializationModal from '../components/accounting/ReportsInitializationModal';

const AccountingLedger = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Determine current view from URL
    const viewFromPath = location.pathname.split('/').pop();
    const currentView = viewFromPath === 'accounting' ? 'dashboard' : viewFromPath;
    
    const [activeReport, setActiveReport] = useState('trial_balance'); // trial_balance, pnl, balance_sheet
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCOAModalOpen, setIsCOAModalOpen] = useState(false);
    const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
    const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
    const [isClosingModalOpen, setIsClosingModalOpen] = useState(false);
    const [isReportsModalOpen, setIsReportsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [auditTrail, setAuditTrail] = useState([]);

    // --- FINANCIAL YEAR CONFIG ---
    const getFiscalYear = () => {
        const today = new Date();
        const year = today.getMonth() + 1 < 4 ? today.getFullYear() - 1 : today.getFullYear();
        return `${year}-${(year + 1).toString().slice(-2)}`;
    };
    const [fiscalYear, setFiscalYear] = useState(getFiscalYear());
    const [isYearLocked, setIsYearLocked] = useState(false);

    // --- MOCK DATA: HIERARCHICAL ACCOUNTS ---
    const [accounts, setAccounts] = useState([
        { id: 100, code: '1000', name: 'Fixed Assets', type: 'Asset', parentId: null, openingBalance: 400000, color: 'indigo' },
        { id: 101, code: '1010', name: 'Computers & Equipment', type: 'Asset', parentId: 100, openingBalance: 50000, color: 'indigo' },
        { id: 200, code: '2000', name: 'Current Assets', type: 'Asset', parentId: null, openingBalance: 100000, color: 'emerald' },
        { id: 201, code: '2010', name: 'HDFC Bank Account', type: 'Asset', parentId: 200, openingBalance: 80000, color: 'emerald' },
        { id: 202, code: '2020', name: 'Cash on Hand', type: 'Asset', parentId: 200, openingBalance: 20000, color: 'emerald' },
        { id: 300, code: '3000', name: 'Capital / Corpus Fund', type: 'Equity', parentId: null, openingBalance: 650000, color: 'purple' },
        { id: 400, code: '4000', name: 'Direct Income', type: 'Income', parentId: null, openingBalance: 0, color: 'blue' },
        { id: 500, code: '5000', name: 'Direct Expenses', type: 'Expense', parentId: null, openingBalance: 0, color: 'amber' },
    ]);

    // --- MOCK DATA: TRANSACTIONS ---
    const [transactions, setTransactions] = useState([
        {
            id: 1,
            ref: 'JV-001',
            date: '2024-03-20',
            description: 'Founding Member Donation',
            status: 'posted',
            lines: [
                { accountId: 201, debit: 50000, credit: 0 },
                { accountId: 400, debit: 0, credit: 50000 },
            ]
        },
        {
            id: 2,
            ref: 'JV-002',
            date: '2024-03-21',
            description: 'Office Furniture Purchase',
            status: 'posted',
            lines: [
                { accountId: 100, debit: 12000, credit: 0 },
                { accountId: 201, debit: 0, credit: 12000 },
            ]
        }
    ]);

    // --- FORM STATES ---
    const [journalLines, setJournalLines] = useState([
        { accountId: '', debit: '', credit: '' },
        { accountId: '', debit: '', credit: '' }
    ]);
    const [journalMeta, setJournalMeta] = useState({ date: new Date().toISOString().split('T')[0], description: '', ref: '' });

    // --- ACCOUNTING CALCULATIONS ---
    const getAccountBalance = (accountId) => {
        const acc = accounts.find(a => a.id === accountId);
        if (!acc) return 0;
        
        let total = acc.openingBalance;
        transactions.forEach(tx => {
            tx.lines.forEach(line => {
                if (line.accountId === accountId) {
                    if (acc.type === 'Asset' || acc.type === 'Expense') {
                        total += (line.debit - line.credit);
                    } else {
                        total += (line.credit - line.debit);
                    }
                }
            });
        });
        return total;
    };

    const reportingData = useMemo(() => {
        const accBalances = accounts.map(a => ({ ...a, balance: getAccountBalance(a.id) }));
        const income = accBalances.filter(a => a.type === 'Income').reduce((sum, a) => sum + a.balance, 0);
        const expenses = accBalances.filter(a => a.type === 'Expense').reduce((sum, a) => sum + a.balance, 0);
        const assets = accBalances.filter(a => a.type === 'Asset').reduce((sum, a) => sum + a.balance, 0);
        
        return { accBalances, income, expenses, assets, netProfit: income - expenses };
    }, [accounts, transactions]);

    // --- ACTIONS ---
    const addJournalLine = () => setJournalLines([...journalLines, { accountId: '', debit: '', credit: '' }]);
    const removeJournalLine = (index) => setJournalLines(journalLines.filter((_, i) => i !== index));

    const handleSaveJournal = (e) => {
        e.preventDefault();
        const totalDebit = journalLines.reduce((sum, l) => sum + (parseFloat(l.debit) || 0), 0);
        const totalCredit = journalLines.reduce((sum, l) => sum + (parseFloat(l.credit) || 0), 0);

        if (totalDebit !== totalCredit) {
            alert("Double-entry validation failed: Total Debit must equal Total Credit.");
            return;
        }

        const newTx = {
            id: Date.now(),
            ref: journalMeta.ref || `JV-${transactions.length + 1}`,
            date: journalMeta.date,
            description: journalMeta.description,
            status: 'posted',
            lines: journalLines.map(l => ({
                accountId: parseInt(l.accountId),
                debit: parseFloat(l.debit) || 0,
                credit: parseFloat(l.credit) || 0
            }))
        };

        setTransactions([newTx, ...transactions]);
        setAuditTrail([...auditTrail, { time: new Date().toLocaleTimeString(), action: `Created Entry ${newTx.ref}` }]);
        setIsModalOpen(false);
        setJournalLines([{ accountId: '', debit: '', credit: '' }, { accountId: '', debit: '', credit: '' }]);
    };

    const handleClosing = () => {
        if (isYearLocked) return;
        setIsYearLocked(true);
        alert("Financial year closed successfully.");
    };

    const featureCards = [
        { id: 'chart', title: 'Chart of Accounts', icon: FolderTree, iconColor: 'bg-indigo-600', bgColor: 'bg-indigo-50' },
        { id: 'ledger', title: 'Ledger Accounts', icon: History, iconColor: 'bg-emerald-600', bgColor: 'bg-emerald-50' },
        { id: 'journal', title: 'Journal Entries', icon: FileEdit, iconColor: 'bg-amber-600', bgColor: 'bg-amber-50' },
        { id: 'closing', title: 'Period Closing', icon: Lock, iconColor: 'bg-rose-600', bgColor: 'bg-rose-50' },
        { id: 'reports', title: 'Report Suite', icon: FileText, iconColor: 'bg-blue-600', bgColor: 'bg-blue-50' }
    ];

    // --- UI HELPERS ---
    const MasterHeader = ({ title, subtitle, onBack, actionLabel, onAction }) => (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="flex items-center gap-6">
                {onBack && (
                    <button onClick={onBack} className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:shadow-lg transition-all active:scale-90 shadow-sm">
                        <ArrowLeft size={22}/>
                    </button>
                )}
                <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-100/50">
                    <BookOpen className="text-white w-8 h-8" />
                </div>
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{fiscalYear} Period</span>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none">{title}</h1>
                    <p className="text-slate-500 font-medium tracking-wide mt-1 text-sm">{subtitle}</p>
                </div>
            </div>
            {actionLabel && (
                <button onClick={onAction} className="bg-[#0b0e14] text-white px-10 py-4 rounded-[28px] font-black hover:bg-slate-800 transition-all shadow-2xl active:scale-95 flex items-center gap-3 text-sm">
                    <Plus size={20} /> {actionLabel}
                </button>
            )}
        </div>
    );

    const renderView = () => {
        switch(currentView) {
            case 'chart': return <ChartOfAccounts accounts={accounts} getAccountBalance={getAccountBalance} />;
            case 'journal': 
            case 'ledger': return <JournalEntries transactions={transactions} accounts={accounts} />;
            case 'reports': return <ReportSuite activeReport={activeReport} setActiveReport={setActiveReport} fiscalYear={fiscalYear} accounts={accounts} getAccountBalance={getAccountBalance} reportingData={reportingData} />;
            case 'closing': return <PeriodClosing handleClosing={handleClosing} isYearLocked={isYearLocked} fiscalYear={fiscalYear} />;
            case 'dashboard':
            default: return (
                <AccountingDashboard 
                    reportingData={reportingData} 
                    featureCards={featureCards} 
                    navigate={navigate} 
                    onInitialize={(id) => {
                        if (id === 'chart') setIsCOAModalOpen(true);
                        if (id === 'ledger') setIsLedgerModalOpen(true);
                        if (id === 'journal') setIsJournalModalOpen(true);
                        if (id === 'closing') setIsClosingModalOpen(true);
                        if (id === 'reports') setIsReportsModalOpen(true);
                    }}
                />
            );
        }
    };

    return (
        <div className="p-10 max-w-[1600px] mx-auto min-h-screen selection:bg-indigo-100">
                <MasterHeader 
                    title={currentView === 'dashboard' ? 'Accounting OS' : featureCards.find(c=>c.id === currentView)?.title} 
                    subtitle={currentView === 'dashboard' ? 'Enterprise-grade ledger and financial reporting system.' : ''}
                    onBack={currentView !== 'dashboard' ? () => navigate('/accounting/dashboard') : null}
                    actionLabel={currentView === 'journal' ? 'Add Journal Entry' : null}
                    onAction={() => setIsModalOpen(true)}
                />
                
                {renderView()}

                {isModalOpen && currentView === 'journal' && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-3xl animate-in fade-in">
                        <div className="bg-white w-full max-w-4xl rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500">
                            <div className="p-10 bg-slate-50 border-b border-white flex items-center justify-between">
                                <div><h3 className="text-2xl font-black text-slate-900 uppercase">New Journal Voucher</h3><p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">System Posting Protocol</p></div>
                                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 bg-white rounded-2xl shadow-sm text-slate-300 hover:text-rose-500 transition-all flex items-center justify-center"><X size={24}/></button>
                            </div>
                            
                            <form onSubmit={handleSaveJournal} className="p-12 space-y-8 max-h-[70vh] overflow-y-auto">
                                <div className="grid grid-cols-2 gap-8 mb-4">
                                    <div className="space-y-3"><label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-3">Posting Date</label><input type="date" required className="w-full p-6 bg-slate-50 rounded-[32px] border-none outline-none font-bold" value={journalMeta.date} onChange={(e)=>setJournalMeta({...journalMeta, date: e.target.value})}/></div>
                                    <div className="space-y-3"><label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-3">Description</label><input type="text" placeholder="Entry narrative..." required className="w-full p-6 bg-slate-50 rounded-[32px] border-none outline-none font-bold" value={journalMeta.description} onChange={(e)=>setJournalMeta({...journalMeta, description: e.target.value})}/></div>
                                </div>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-12 gap-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <div className="col-span-6">Account Particulars</div>
                                        <div className="col-span-2 text-right">Debit (₹)</div>
                                        <div className="col-span-2 text-right">Credit (₹)</div>
                                        <div className="col-span-2"></div>
                                    </div>
                                    {journalLines.map((line, i) => (
                                        <div key={i} className="grid grid-cols-12 gap-4 items-center animate-in slide-in-from-left-4 duration-300">
                                            <div className="col-span-6"><select required className="w-full p-5 bg-slate-50 rounded-[24px] outline-none font-bold text-sm" value={line.accountId} onChange={(e)=>{const nl = [...journalLines]; nl[i].accountId = e.target.value; setJournalLines(nl)}}><option value="">Select Account</option>{accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                                            <div className="col-span-2"><input type="number" placeholder="0" className="w-full p-5 bg-slate-50 rounded-[24px] outline-none text-right font-black text-sm" value={line.debit} onChange={(e)=>{const nl = [...journalLines]; nl[i].debit = e.target.value; nl[i].credit = ''; setJournalLines(nl)}}/></div>
                                            <div className="col-span-2"><input type="number" placeholder="0" className="w-full p-5 bg-slate-50 rounded-[24px] outline-none text-right font-black text-sm" value={line.credit} onChange={(e)=>{const nl = [...journalLines]; nl[i].credit = e.target.value; nl[i].debit = ''; setJournalLines(nl)}}/></div>
                                            <div className="col-span-2 flex justify-center"><button type="button" onClick={()=>removeJournalLine(i)} className="p-3 text-rose-300 hover:text-rose-500 transition-colors"><Trash2 size={20}/></button></div>
                                        </div>
                                    ))}
                                    <button type="button" onClick={addJournalLine} className="w-full py-4 border-2 border-dashed border-slate-100 rounded-[24px] text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center justify-center gap-2"><Plus size={16}/> Add Line Item</button>
                                </div>

                                <div className="pt-8 border-t border-slate-100 flex items-center justify-between font-black">
                                    <div className="space-y-1"><p className="text-[10px] text-slate-400 uppercase tracking-widest">Total Debit</p><p className="text-xl">₹{journalLines.reduce((s, l) => s + (parseFloat(l.debit) || 0), 0).toLocaleString()}</p></div>
                                    <div className="space-y-1 text-right"><p className="text-[10px] text-slate-400 uppercase tracking-widest">Total Credit</p><p className="text-xl">₹{journalLines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0).toLocaleString()}</p></div>
                                </div>

                                <button type="submit" className="w-full py-6 bg-[#0b0e14] text-white rounded-[32px] font-black text-xl shadow-2xl hover:bg-slate-800 transition-all active:scale-95 uppercase">Post Transaction</button>
                            </form>
                        </div>
                    </div>
                )}

                <COAInitializationModal 
                    isOpen={isCOAModalOpen} 
                    onClose={() => setIsCOAModalOpen(false)} 
                />

                <LedgerInitializationModal 
                    isOpen={isLedgerModalOpen} 
                    onClose={() => setIsLedgerModalOpen(false)} 
                />

                <JournalInitializationModal 
                    isOpen={isJournalModalOpen} 
                    onClose={() => setIsJournalModalOpen(false)} 
                />

                <PeriodClosingInitializationModal 
                    isOpen={isClosingModalOpen} 
                    onClose={() => setIsClosingModalOpen(false)} 
                />

                <ReportsInitializationModal 
                    isOpen={isReportsModalOpen} 
                    onClose={() => setIsReportsModalOpen(false)} 
                    onSelectReport={(reportId) => {
                        setActiveReport(reportId);
                        setIsReportsModalOpen(false);
                        navigate('/accounting/reports');
                    }}
                />
        </div>
    );
};

export default AccountingLedger;
