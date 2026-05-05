import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import Navbar from '../../../../components/Navbar';
import Sidebar from '../../../../components/Sidebar';
import ResidentsVerificationTable from './ResidentsVerificationTable';

const ResidentsVerificationPage = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/admin/residentsRecords');
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Sidebar />

      <main className="ml-0 lg:ml-64 pt-20 lg:pt-36 px-4 sm:px-6 lg:px-8 pb-16 min-h-screen">

        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            {/* Back Button */}
            <button
              onClick={handleBack}
              className="group inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50 text-slate-600 hover:text-blue-600 px-4 py-2 rounded-xl shadow-sm transition-all duration-200 mb-4 text-sm font-semibold"
            >
              <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
              Back to Residents Records
            </button>

            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Residents{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                Verification
              </span>
            </h1>
            <p className="text-slate-500 text-sm mt-1 max-w-xl">
              Review and manage resident verification requests to maintain community integrity.
            </p>
          </div>

          <div className="flex items-center gap-3 px-5 py-2.5 bg-white rounded-2xl shadow-sm border border-slate-100 self-start lg:self-auto">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
            <span className="text-slate-600 font-bold text-sm">Active Verification Center</span>
          </div>
        </div>

        {/* Main Card — Table takes over from here, no duplicate blue header */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <ResidentsVerificationTable
            showVerification={true}
            onRefresh={handleRefresh}
          />
        </div>

      </main>
    </div>
  );
};

export default ResidentsVerificationPage;
