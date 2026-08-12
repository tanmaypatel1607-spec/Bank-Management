import React, { useEffect, useMemo, useState } from 'react';
import {
    FileText,
    Upload,
    Search,
    Filter,
    Shield,
    FileImage,
    Download,
    Trash2,
    CheckCircle2,
    ShieldCheck,
    ChevronDown
} from 'lucide-react';
import NewDocumentModal from '../components/accounting/NewDocumentModal';

const projectDocuments = [
    {
        id: 1,
        name: "Parth Trust Utilities Bill - March 2026",
        subtitle: "Expense Management - Utilities",
        category: "Bill",
        categoryTheme: "text-amber-600 bg-amber-50",
        date: "3/26/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 2,
        name: "Prachi Trust Office Supplies Bill",
        subtitle: "Expense Management - Office Supplies",
        category: "Bill",
        categoryTheme: "text-amber-600 bg-amber-50",
        date: "3/25/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 3,
        name: "Donation Receipt REC-061463",
        subtitle: "Tanmay patel - 80G Eligible",
        category: "Receipt",
        categoryTheme: "text-emerald-600 bg-emerald-50",
        date: "5/04/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 4,
        name: "Donation Receipt REC-098845",
        subtitle: "Tanmay patel - 80G Eligible",
        category: "Receipt",
        categoryTheme: "text-emerald-600 bg-emerald-50",
        date: "5/04/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 5,
        name: "Pratham Education Foundation Trust Deed",
        subtitle: "Trust Profile - Active",
        category: "Trust Deed",
        categoryTheme: "text-purple-600 bg-purple-50",
        date: "3/20/2026",
        icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 6,
        name: "Trust Registration Certificate REG123456",
        subtitle: "Pratham Education Foundation",
        category: "Registration",
        categoryTheme: "text-blue-600 bg-blue-50",
        date: "3/20/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 7,
        name: "Income & Expenditure Statement FY 2025-26",
        subtitle: "Financial Reports - Income INR 1,742,000",
        category: "Financial Statement",
        categoryTheme: "text-cyan-600 bg-cyan-50",
        date: "3/31/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 8,
        name: "Trial Balance Report FY 2025-26",
        subtitle: "Accounting & Ledger - Generated",
        category: "Financial Statement",
        categoryTheme: "text-cyan-600 bg-cyan-50",
        date: "3/31/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 9,
        name: "Super Admin Role Permission Approval",
        subtitle: "Manage Roles - Full Access",
        category: "Approval",
        categoryTheme: "text-rose-600 bg-rose-50",
        date: "3/18/2026",
        icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 10,
        name: "Committee Member Access Approval",
        subtitle: "Reports, Donor, Donation View",
        category: "Approval",
        categoryTheme: "text-rose-600 bg-rose-50",
        date: "3/18/2026",
        icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 11,
        name: "State Bank of India Account Record",
        subtitle: "Bank Management - 321456987123",
        category: "Other",
        categoryTheme: "text-slate-600 bg-slate-100",
        date: "3/20/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    },
    {
        id: 12,
        name: "Main Cash Account Record",
        subtitle: "Bank Management - Daily operational cash",
        category: "Other",
        categoryTheme: "text-slate-600 bg-slate-100",
        date: "3/20/2026",
        icon: <FileText className="w-5 h-5 text-indigo-500" />
    }
];

const categories = [
    "Bill", "Receipt", "Trust Deed", "Registration", "Financial Statement", "Approval", "Other"
];

const categoryOptions = ["All", ...categories];

const DocumentManagement = () => {
    const [documents, setDocuments] = useState(projectDocuments);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    useEffect(() => {
        const syncTimer = window.setTimeout(() => setDocuments(projectDocuments), 0);

        return () => window.clearTimeout(syncTimer);
    }, []);

    const filteredDocuments = useMemo(() => {
        const searchLower = searchQuery.trim().toLowerCase();

        return documents.filter((doc) => {
            const matchesSearch = !searchLower ||
                doc.name.toLowerCase().includes(searchLower) ||
                doc.subtitle.toLowerCase().includes(searchLower) ||
                doc.category.toLowerCase().includes(searchLower);

            const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [documents, searchQuery, selectedCategory]);

    const getDocumentFileName = (doc) => {
        const safeName = doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        return `${safeName || 'document'}.txt`;
    };

    const handleDownload = (doc) => {
        const fileContent = [
            `Document Name: ${doc.name}`,
            `Category: ${doc.category}`,
            `Uploaded Date: ${doc.date}`,
            `Status: ${doc.subtitle}`,
            '',
            'This is a generated document record export.'
        ].join('\n');

        const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = getDocumentFileName(doc);
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    const handleDelete = (doc) => {
        if (!window.confirm(`Delete "${doc.name}"?`)) return;

        setDocuments((currentDocuments) => currentDocuments.filter((item) => item.id !== doc.id));
    };

    const handleUploadDocument = (newDocument) => {
        const categoryThemes = {
            Bill: "text-amber-600 bg-amber-50",
            Receipt: "text-emerald-600 bg-emerald-50",
            "Trust Deed": "text-purple-600 bg-purple-50",
            Registration: "text-blue-600 bg-blue-50",
            "Financial Statement": "text-cyan-600 bg-cyan-50",
            Approval: "text-rose-600 bg-rose-50",
            Other: "text-slate-600 bg-slate-100"
        };

        setDocuments((currentDocuments) => [
            {
                id: Date.now(),
                name: newDocument.name,
                subtitle: newDocument.fileName ? `${newDocument.fileName} - Uploaded` : "External File - Uploaded",
                category: newDocument.category,
                categoryTheme: categoryThemes[newDocument.category] || categoryThemes.Other,
                date: new Date().toLocaleDateString(),
                icon: newDocument.category === "Trust Deed"
                    ? <ShieldCheck className="w-5 h-5 text-indigo-500" />
                    : <FileText className="w-5 h-5 text-indigo-500" />
            },
            ...currentDocuments
        ]);
        setSelectedCategory(newDocument.category);
        setIsUploadModalOpen(false);
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            {/* Header Section */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
                        <FileText className="text-indigo-600 w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-[22px] font-bold text-slate-900 tracking-tight leading-none mb-1.5">Document Management</h1>
                        <p className="text-[13px] text-slate-400 font-medium">Secure repository for all trust-related documents</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 px-4 py-2 border border-slate-200 rounded-xl bg-white shadow-sm">
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                            <Shield className="w-4 h-4 text-indigo-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase leading-none mb-0.5">Security</p>
                            <p className="text-[13px] font-bold text-slate-700 leading-none">Bank-grade Encryption</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsUploadModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#2563eb] text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20"
                    >
                        <Upload className="w-4 h-4" />
                        Upload Document
                    </button>
                </div>
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-[24px] shadow-sm border border-slate-100 overflow-hidden">
                {/* Search and Filters Bar */}
                <div className="p-6 border-b border-slate-100 flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search documents by name or keyword..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:font-normal placeholder:text-slate-400"
                        />
                    </div>

                    <div className="w-48 relative">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full appearance-none pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        >
                            <option value="All">All</option>
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 w-4 h-4" />
                    </div>

                    <button
                        type="button"
                        className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                        <Filter className="w-4 h-4" />
                        Advanced Filters
                    </button>
                </div>

                {/* Category Pills */}
                <div className="px-6 py-4 flex items-center gap-3 overflow-x-auto border-b border-slate-100">
                    {categoryOptions.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-1.5 rounded-full border text-[13px] font-semibold transition-colors whitespace-nowrap ${
                                selectedCategory === cat
                                    ? 'border-slate-900 bg-white text-slate-900 shadow-sm'
                                    : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="py-4 px-6 text-[12px] font-bold text-slate-500 tracking-wide w-16 text-center">Icon</th>
                                <th className="py-4 px-6 text-[12px] font-bold text-slate-500 tracking-wide">Document Name</th>
                                <th className="py-4 px-6 text-[12px] font-bold text-slate-500 tracking-wide text-center">Category</th>
                                <th className="py-4 px-6 text-[12px] font-bold text-slate-500 tracking-wide text-center">Uploaded Date</th>
                                <th className="py-4 px-6 text-[12px] font-bold text-slate-500 tracking-wide text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDocuments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-16 px-6">
                                        <div className="flex flex-col items-center justify-center text-center">
                                            <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                                                <FileImage className="w-7 h-7" />
                                            </div>
                                            <h3 className="text-[15px] font-bold text-slate-800 mb-1">No Documents Found</h3>
                                            <p className="text-[13px] text-slate-400 font-medium">Try changing the search text or selected category.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredDocuments.map((doc) => (
                                    <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                                        <td className="py-5 px-6 text-center">
                                            <div className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all border border-transparent group-hover:border-slate-100">
                                                {doc.icon}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="font-bold text-slate-800 text-[14px]">{doc.name}</div>
                                            <div className="text-[12px] text-slate-400 mt-0.5 font-medium">{doc.subtitle}</div>
                                        </td>
                                        <td className="py-5 px-6 text-center">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-bold ${doc.categoryTheme}`}>
                                                {doc.category}
                                            </span>
                                        </td>
                                        <td className="py-5 px-6 text-center text-slate-500 text-[13px] font-medium">
                                            {doc.date}
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex justify-center items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDownload(doc)}
                                                    title={`Download ${doc.name}`}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(doc)}
                                                    title={`Delete ${doc.name}`}
                                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Archiving Banner */}
            <div className="bg-gradient-to-r from-[#1e3a8a] to-[#1e40af] rounded-2xl p-6 flex items-center justify-between shadow-lg shadow-blue-900/10 border border-blue-800/50 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-[400px] h-full bg-gradient-to-l from-white/10 to-transparent pointer-events-none"></div>

                <div className="flex items-center gap-5 relative z-10">
                    <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20">
                        <CheckCircle2 className="text-white w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-[15px] tracking-wide mb-0.5">Document Archiving Active</h3>
                        <p className="text-blue-100 text-[13px] font-medium">Automatically archiving financial statements every month</p>
                    </div>
                </div>

                <div className="w-80 relative z-10">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-white text-[12px] font-bold tracking-wide">32.4 GB / 100 GB</span>
                        <span className="text-blue-200 text-[10px] uppercase font-bold tracking-wider">Secure Backup Syncing in Progress...</span>
                    </div>
                    <div className="h-1.5 w-full bg-blue-900/50 rounded-full overflow-hidden border border-blue-800/30">
                        <div className="h-full bg-white rounded-full relative" style={{ width: '32.4%' }}>
                            <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </div>

            <NewDocumentModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onConfirm={handleUploadDocument}
                categories={categories}
            />
        </div>
    );
};

export default DocumentManagement;
