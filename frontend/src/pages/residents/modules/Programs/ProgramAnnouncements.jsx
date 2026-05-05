import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import axios from '../../../../utils/axiosConfig';
import Navbares from '../../../../components/Navbares';
import Sidebares from '../../../../components/Sidebares';
import { 
  StarIcon, 
  ArrowPathIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon, 
  CheckCircleIcon, 
  DocumentTextIcon, 
  ClockIcon, 
  BellIcon 
} from '@heroicons/react/24/outline';

const ProgramAnnouncements = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const programId = searchParams.get('program');
  const initialProgramName = location.state?.programName || 'Program Announcements';
  
  const [program, setProgram] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [applicationForms, setApplicationForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [programError, setProgramError] = useState('');
  const [selectedForm, setSelectedForm] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const isFirstLoad = useRef(true);

  const fetchData = useCallback(async (showLoading = true) => {
    if (!programId) {
      console.warn('ProgramAnnouncements: No program ID provided.');
      setLoading(false);
      setProgramError('No program selected. Redirecting...');
      setTimeout(() => navigate('/residents/dashboard'), 2000);
      return;
    }

    const cacheKey = `program_details_${programId}`;
    if (isFirstLoad.current) {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setProgram(parsed.program);
          setAnnouncements(parsed.announcements);
          setApplicationForms(parsed.forms);
          setLoading(false);
          isFirstLoad.current = false;
        } catch (e) {
          console.error('Cache error:', e);
        }
      }
    }

    if (showLoading) setLoading(true);

    try {
      const programRes = await axios.get(`/resident/programs/${programId}`);
      setProgram(programRes.data);

      const annRes = await axios.get(`/resident/program-announcements`);
      const allAnn = annRes.data.success ? annRes.data.data : annRes.data;
      setAnnouncements(Array.isArray(allAnn) ? allAnn.filter(a => String(a.program_id) === String(programId)) : []);

      const formRes = await axios.get(`/resident/program-application-forms/published`);
      const allForms = formRes.data.success ? formRes.data.data : formRes.data;
      setApplicationForms(Array.isArray(allForms) ? allForms.filter(f => String(f.program_id) === String(programId)) : []);

      sessionStorage.setItem(cacheKey, JSON.stringify({
        program: programRes.data,
        announcements: Array.isArray(allAnn) ? allAnn.filter(a => String(a.program_id) === String(programId)) : [],
        forms: Array.isArray(allForms) ? allForms.filter(f => String(f.program_id) === String(programId)) : []
      }));

    } catch (error) {
      console.error('Fetch error:', error);
      if (!program) setProgramError('Failed to load program data. Please try again.');
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  }, [programId, navigate, program]);

  useEffect(() => {
    fetchData();
  }, [programId, fetchData]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formDataToSend = new FormData();
      selectedForm.fields.forEach(field => {
        const value = formData[field.field_name];
        if (field.field_type === 'file' && value instanceof File) {
          formDataToSend.append(field.field_name, value);
        } else if (value !== undefined && value !== null) {
          formDataToSend.append(field.field_name, value);
        }
      });

      const response = await axios.post(`/resident/program-application-forms/${selectedForm.id}/submit`, formDataToSend);
      if (response.data.success) {
        alert('Application submitted successfully!');
        setShowApplicationModal(false);
        setSelectedForm(null);
        setFormData({});
      } else {
        alert(response.data.message || 'Submission failed');
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert(error.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const renderFormField = (field) => {
    const value = formData[field.field_name] || '';
    const baseClass = "w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all";
    
    switch (field.field_type) {
      case 'textarea':
        return <textarea className={baseClass} value={value} onChange={e => setFormData({...formData, [field.field_name]: e.target.value})} required={field.is_required} />;
      case 'file':
        return <input type="file" className={baseClass} onChange={e => setFormData({...formData, [field.field_name]: e.target.files[0]})} required={field.is_required} />;
      default:
        return <input type={field.field_type} className={baseClass} value={value} onChange={e => setFormData({...formData, [field.field_name]: e.target.value})} required={field.is_required} />;
    }
  };

  const openApplicationForm = (form) => {
    setSelectedForm(form);
    setFormData({});
    setShowApplicationModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <Navbares />
      <Sidebares />
      
      <main className="lg:ml-64 pt-24 px-6 pb-12 transition-all">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div>
              <button onClick={() => navigate('/residents/dashboard')} className="flex items-center gap-2 text-gray-500 hover:text-emerald-600 mb-4 transition-colors">
                <ArrowPathIcon className="w-4 h-4 rotate-180" /> Back to Dashboard
              </button>
              <h1 className="text-3xl font-bold text-gray-900">{program?.name || initialProgramName}</h1>
            </div>
          </div>

          {programError && (
            <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-100 flex items-center gap-4">
              <StarIcon className="w-6 h-6 shrink-0" />
              <p className="font-medium">{programError}</p>
            </div>
          )}

          {loading && !program ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="h-64 bg-gray-200 rounded-3xl animate-pulse"></div>
                <div className="h-96 bg-gray-200 rounded-3xl animate-pulse"></div>
              </div>
              <div className="h-96 bg-gray-200 rounded-3xl animate-pulse"></div>
            </div>
          ) : program && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <ChartBarIcon className="w-5 h-5 text-emerald-600" /> Program Overview
                  </h2>
                  <p className="text-gray-600 leading-relaxed text-lg">{program.description}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <div className="text-sm text-emerald-600 font-bold uppercase tracking-wider mb-1">Assistance</div>
                      <div className="text-lg font-bold text-emerald-900">{program.assistance_type || 'General Assistance'}</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                      <div className="text-sm text-blue-600 font-bold uppercase tracking-wider mb-1">Benefit Amount</div>
                      <div className="text-lg font-bold text-blue-900">₱{program.amount ? Number(program.amount).toLocaleString() : '---'}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <BellIcon className="w-5 h-5 text-emerald-600" /> Latest Announcements
                  </h2>
                  {announcements.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-gray-500">
                      No announcements for this program yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {announcements.map(ann => (
                        <div key={ann.id} className="p-6 rounded-2xl border border-gray-100 hover:border-emerald-200 transition-colors bg-gray-50/50">
                          <h3 className="font-bold text-gray-900 mb-2">{ann.title}</h3>
                          <p className="text-gray-600 text-sm line-clamp-2">{ann.content}</p>
                          <div className="mt-4 text-xs text-gray-400 flex items-center gap-2">
                            <ClockIcon className="w-3 h-3" /> {new Date(ann.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-8">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-8 rounded-3xl shadow-xl text-white">
                  <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <DocumentTextIcon className="w-5 h-5 text-emerald-200" /> Application Forms
                  </h2>
                  {applicationForms.length === 0 ? (
                    <p className="text-emerald-100 opacity-80">No application forms available at this time.</p>
                  ) : (
                    <div className="space-y-4">
                      {applicationForms.map(form => (
                        <button
                          key={form.id}
                          onClick={() => openApplicationForm(form)}
                          className="w-full p-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-left transition-all group"
                        >
                          <div className="font-bold mb-1 group-hover:text-emerald-100">{form.title}</div>
                          <div className="text-xs text-emerald-100/70 flex items-center gap-2">
                            <CheckCircleIcon className="w-3 h-3" /> Click to apply now
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 mb-4">Need Help?</h3>
                  <p className="text-sm text-gray-600 mb-6">If you have questions about this program, please contact your barangay office.</p>
                  <button className="w-full py-3 border-2 border-emerald-600 text-emerald-600 font-bold rounded-xl hover:bg-emerald-50 transition-colors">
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal Section - INSIDE the root div but outside main */}
      {showApplicationModal && selectedForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="p-8 bg-emerald-600 text-white shrink-0">
              <h3 className="text-2xl font-bold mb-1">{selectedForm.title}</h3>
              <p className="text-emerald-100 text-sm">Please fill out all required fields carefully.</p>
            </div>
            <div className="p-8 overflow-y-auto">
              <form onSubmit={handleFormSubmit} className="space-y-6">
                {selectedForm.fields?.map(field => (
                  <div key={field.id} className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">
                      {field.field_label} {field.is_required && <span className="text-red-500">*</span>}
                    </label>
                    {renderFormField(field)}
                  </div>
                ))}
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowApplicationModal(false)} className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl transition-colors">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-[2] py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg hover:bg-emerald-700 disabled:opacity-50 transition-all">
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgramAnnouncements;
