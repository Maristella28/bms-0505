import React, { useState, useEffect, useMemo, memo } from 'react';
import { 
  UserIcon, 
  CheckIcon, 
  XMarkIcon, 
  EyeIcon, 
  DocumentTextIcon, 
  ClockIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import axiosInstance from '../../../../utils/axiosConfig';
import { toast } from 'react-toastify';

// Avatar component - matching ResidentsRecords.jsx design
const AvatarImg = ({ avatarPath }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (avatarPath && typeof avatarPath === 'string' && avatarPath.trim() !== '' && 
        !['avatar', 'avatars/', 'default'].includes(avatarPath.trim().toLowerCase())) {
      const baseUrl = 'http://localhost:8000';
      const cleanPath = avatarPath.startsWith('storage/') ? avatarPath : `storage/${avatarPath}`;
      setImgSrc(`${baseUrl}/${cleanPath}`);
      setError(false);
    } else {
      setImgSrc(null);
    }
  }, [avatarPath]);

  if (!imgSrc || error) {
    return (
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg border-2 border-white text-white">
        <UserIcon className="w-6 h-6" />
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt="Resident Profile"
      className="w-12 h-12 rounded-2xl object-cover shadow-lg border-2 border-white transition-transform duration-300 hover:scale-110"
      onError={() => setError(true)}
    />
  );
};

// Badge component
const Badge = ({ text, color, icon: IconComponent }) => (
  <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 shadow-sm ${color}`}>
    {IconComponent && <IconComponent className="w-3.5 h-3.5 stroke-[3]" />}
    {text}
  </span>
);

// Utility functions
const getVerificationStatusColor = (status) => {
  const colors = {
    'approved': 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    'denied': 'bg-rose-50 text-rose-600 border border-rose-100',
    'pending': 'bg-amber-50 text-amber-600 border border-amber-100'
  };
  return colors[status] || 'bg-slate-50 text-slate-600 border border-slate-100';
};

const getVerificationStatusIcon = (status) => {
  const icons = {
    'approved': CheckIcon,
    'denied': XMarkIcon,
    'pending': ClockIcon
  };
  return icons[status] || null;
};

const formatResidentName = (resident) => {
  const parts = [resident.first_name, resident.middle_name, resident.last_name, resident.name_suffix]
    .filter(part => part && part.trim() !== '');
  return parts.join(' ');
};

const ResidentsVerificationTable = memo(({ showVerification, onRefresh }) => {
  const [residentsUsers, setResidentsUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentResidentId, setCurrentResidentId] = useState(null);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [comment, setComment] = useState('');
  
  // Image modal state - matching ResidentsRecords.jsx
  const [selectedImage, setSelectedImage] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageTitle, setSelectedImageTitle] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Helper function to construct proper image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    // Check if it's already a full URL
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // Construct the proper URL based on environment
    const isDevelopment = import.meta.env.DEV;
    const baseUrl = isDevelopment ? 'http://localhost:8000' : '';
    
    // Ensure the path starts with storage/
    const cleanPath = imagePath.startsWith('storage/') ? imagePath : `storage/${imagePath}`;
    
    return `${baseUrl}/${cleanPath}`;
  };

  const fetchResidentsUsers = async (retryCount = 0) => {
    setLoading(true);
    const maxRetries = 2;
    
    try {
      // Add timeout and pagination parameters
      const response = await axiosInstance.get('/api/admin/residents-users', {
        timeout: 30000, // 30 second timeout
        params: {
          per_page: 100, // Request more records per page
          page: 1
        }
      });
      
      // Handle both old and new API response formats
      const users = response.data?.users || response.data || [];
      const pagination = response.data?.pagination;
      
      setResidentsUsers(Array.isArray(users) ? users : []);
      
      // Log success for debugging
      console.log(`Successfully fetched ${users.length} residents users`);
      
    } catch (error) {
      console.error('Error fetching residents users:', error);
      
      // Handle timeout errors with retry logic
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        if (retryCount < maxRetries) {
          console.log(`Retrying request (attempt ${retryCount + 1}/${maxRetries + 1})`);
          setTimeout(() => {
            fetchResidentsUsers(retryCount + 1);
          }, 2000 * (retryCount + 1)); // Exponential backoff
          return;
        } else {
          toast.error('Request timed out after multiple attempts. Please check your connection and try again.');
        }
      } else {
        toast.error('Failed to fetch residents users: ' + (error.response?.data?.message || error.message));
      }
      
      setResidentsUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const getVerificationStatus = (user) => {
    return user.profile?.verification_status || user.resident?.verification_status || 'pending';
  };

  const handleApprove = async (residentId) => {
    if (!residentId) {
      toast.error('Invalid resident ID');
      return;
    }

    try {
      setLoading(true);
      
      // Step 1: Call approval endpoint
      const response = await axiosInstance.post(`/api/admin/residents/${residentId}/approve-verification`);
      
      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Failed to approve verification');
      }

      // Step 2: Update local state immediately
      setResidentsUsers(prevUsers => 
        prevUsers.map(user => {
          const isMatchingUser = 
            user.profile?.id === residentId || 
            user.resident?.id === residentId ||
            user.resident?.profile_id === residentId;
            
          if (isMatchingUser) {
            return {
              ...user,
              profile: {
                ...user.profile,
                verification_status: 'approved',
                denial_reason: null
              },
              resident: {
                ...user.resident,
                verification_status: 'approved',
                denial_reason: null
              }
            };
          }
          return user;
        })
      );
      
      toast.success('Verification approved successfully. Resident can now complete their profile.');
      
      // Step 3: Refresh data
      await fetchResidentsUsers();
      if (onRefresh) onRefresh();
      
      // Step 4: Close modal if open
      setShowImageModal(false);
      setSelectedImage(null);
      setSelectedImageTitle('');
      setSelectedUser(null);
      
    } catch (err) {
      console.error('Failed to approve:', err);
      toast.error(err.message || 'Failed to approve verification');
    } finally {
      setLoading(false);
    }
  };

  const handleDeny = (residentId) => {
    setCurrentResidentId(residentId);
    setComment("");
    // Close image modal when opening comment modal
    setShowImageModal(false);
    setSelectedImage(null);
    setSelectedImageTitle('');
    setSelectedUser(null);
    setShowCommentModal(true);
  };

  const handleDenySubmit = async () => {
    if (!comment.trim()) {
      toast.error("Please provide a reason for denial.");
      return;
    }

    try {
      const response = await axiosInstance.post(`/api/admin/residents/${currentResidentId}/deny-verification`, {
        comment: comment
      });
      
      toast.success('Verification denied successfully.');
      setShowCommentModal(false);
      setComment('');
      await fetchResidentsUsers();
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Failed to deny residency verification:", err);
      toast.error("Failed to deny residency verification.");
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (items) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  const filteredResidents = useMemo(() => {
    if (!Array.isArray(residentsUsers)) {
      return [];
    }

    return residentsUsers.filter(user => {
      const name = user.profile ? formatResidentName(user.profile) : user.name || '';
      const email = user.email || '';
      const status = getVerificationStatus(user);

      const matchesSearch = 
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || status === statusFilter;

      return matchesSearch && matchesStatus;
    }).sort((a, b) => {
      const dateA = new Date(a.created_at || a.profile?.created_at || 0);
      const dateB = new Date(b.created_at || b.profile?.created_at || 0);
      return dateB - dateA;
    });
  }, [residentsUsers, searchTerm, statusFilter]);

  const getPaginatedResidents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredResidents.slice(startIndex, endIndex);
  }, [filteredResidents, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => {
    const total = Math.ceil(filteredResidents.length / itemsPerPage);
    
    if (currentPage > total && total > 0) {
      setCurrentPage(total);
    }
    
    return total;
  }, [filteredResidents, itemsPerPage, currentPage]);

  useEffect(() => {
    // Reduced logging to prevent console spam
    // console.log('ResidentsVerificationTable useEffect triggered, showVerification:', showVerification);
    if (showVerification) {
      // console.log('Fetching residents users...');
      fetchResidentsUsers();
    }
  }, [showVerification]);

  // Image modal escape key handler - matching ResidentsRecords.jsx
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && showImageModal) {
        setShowImageModal(false);
        setSelectedImage(null);
        setSelectedImageTitle('');
        setSelectedUser(null);
        setImageLoading(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showImageModal]);

  if (!showVerification) {
    // Reduced logging to prevent console spam
    // console.log('ResidentsVerificationTable: showVerification is false, not rendering');
    return null;
  }
  
  // Reduced logging to prevent console spam
  // console.log('ResidentsVerificationTable: Rendering with showVerification =', showVerification);

  return (
    <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden transition-all duration-500 hover:shadow-[0_20px_50px_rgba(8,112,184,0.07)]">
      {/* Table Header Section - Blue Gradient Matching other pages */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 px-6 py-4 relative">
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <circle cx="0" cy="0" r="50" fill="white" />
            <circle cx="100" cy="100" r="50" fill="white" />
          </svg>
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-center gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md border border-white/20 shadow-lg">
              <UserIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">Residents List</h3>
              <p className="text-blue-100 text-sm font-medium">Total Requests: {filteredResidents.length}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64 group">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-200 group-focus-within:text-white transition-colors" />
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white/10 border border-white/20 rounded-2xl py-3 pl-12 pr-4 text-white placeholder:text-blue-200 focus:outline-none focus:ring-4 focus:ring-white/10 focus:bg-white/20 transition-all text-sm font-medium backdrop-blur-sm shadow-inner"
              />
            </div>

            {/* Status Filter */}
            <div className="relative w-full sm:w-48 group">
              <FunnelIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-200 group-focus-within:text-white transition-colors" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white/10 border border-white/20 rounded-2xl py-3 pl-12 pr-4 text-white appearance-none focus:outline-none focus:ring-4 focus:ring-white/10 focus:bg-white/20 transition-all text-sm font-bold backdrop-blur-sm shadow-inner cursor-pointer"
              >
                <option value="all" className="text-slate-900 bg-white">All Statuses</option>
                <option value="pending" className="text-slate-900 bg-white">Pending Only</option>
                <option value="approved" className="text-slate-900 bg-white">Approved Only</option>
                <option value="denied" className="text-slate-900 bg-white">Denied Only</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <ChevronDownIcon className="w-4 h-4 text-blue-200" />
              </div>
            </div>

            {/* Refresh Button */}
            <button 
              onClick={() => onRefresh ? onRefresh() : fetchResidentsUsers()}
              disabled={loading}
              className="p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white transition-all shadow-lg hover:scale-105 active:scale-95 group backdrop-blur-sm disabled:opacity-50"
              title="Refresh Data"
            >
              <ArrowPathIcon className={`w-6 h-6 ${loading ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-700`} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Table Body */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-6 py-4 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Resident Profile</th>
              <th className="px-4 py-4 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Account Details</th>
              <th className="px-4 py-4 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">App Status</th>
              <th className="px-4 py-4 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">Verification</th>
              <th className="px-6 py-4 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Document Action</th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-8 py-24">
                  <div className="flex flex-col items-center justify-center gap-4">
                    <div className="relative w-12 h-12">
                      <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <div className="text-center">
                      <p className="text-slate-900 font-bold">Fetching Data</p>
                      <p className="text-slate-500 text-sm">Please wait while we sync the records...</p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : filteredResidents.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-8 py-24">
                  <div className="flex flex-col items-center justify-center gap-4 max-w-xs mx-auto text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                      <MagnifyingGlassIcon className="w-10 h-10 text-slate-300" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-slate-900 font-bold text-lg">No Results Found</p>
                      <p className="text-slate-500 text-sm leading-relaxed">
                        We couldn\'t find any residents matching your current search or filter criteria.
                      </p>
                    </div>
                    <button 
                      onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}
                      className="mt-2 text-blue-600 font-bold text-sm hover:underline"
                    >
                      Reset all filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              getPaginatedResidents.map((user, index) => {
                const verificationImage = user.profile?.residency_verification_image || user.resident?.residency_verification_image;
                const hasVerificationImage = verificationImage && verificationImage.trim() !== '';
                const name = user.profile ? formatResidentName(user.profile) : user.name || 'N/A';
                
                return (
                  <tr key={`verification-${user.id}-${index}`} className="group hover:bg-slate-50/50 transition-colors duration-300">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <AvatarImg avatarPath={user.profile?.current_photo || user.resident?.current_photo} />
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                            getVerificationStatus(user) === 'approved' ? 'bg-green-500' : 
                            getVerificationStatus(user) === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
                          }`}></div>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{name}</div>
                          <div className="text-xs text-slate-500 font-medium mt-0.5">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="text-slate-900 font-semibold truncate max-w-[200px]">{user.email || "No email provided"}</div>
                        <div className="flex items-center gap-1.5">
                          <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs text-slate-500">Joined {new Date(user.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge 
                        text={user.profile?.verification_status || 'pending'} 
                        color={getVerificationStatusColor(user.profile?.verification_status || 'pending')} 
                        icon={getVerificationStatusIcon(user.profile?.verification_status || 'pending')} 
                      />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge 
                        text={getVerificationStatus(user)} 
                        color={getVerificationStatusColor(getVerificationStatus(user))} 
                        icon={getVerificationStatusIcon(getVerificationStatus(user))} 
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {hasVerificationImage ? (
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => {
                              setSelectedImage(getImageUrl(verificationImage));
                              setSelectedImageTitle(`${name} - Residency Verification`);
                              setSelectedUser(user);
                              setImageLoading(true);
                              setShowImageModal(true);
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all duration-300 shadow-md shadow-blue-100 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                          >
                            <EyeIcon className="w-4 h-4" />
                            Review File
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-bold italic">
                          <XMarkIcon className="w-4 h-4" />
                          No Document
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modern Pagination Section */}
      {totalPages > 1 && (
        <div className="px-6 py-6 bg-slate-50/30 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-sm font-semibold text-slate-500">
              Showing <span className="text-slate-900">{getPaginatedResidents.length}</span> of <span className="text-slate-900">{filteredResidents.length}</span> results
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-40 disabled:hover:bg-white shadow-sm"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 px-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  if (pageNum > totalPages) return null;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-2xl text-sm font-bold transition-all duration-300 ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110'
                          : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-400 hover:text-blue-600'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-40 disabled:hover:bg-white shadow-sm rotate-180"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals remain the same but could use slight styling tweaks if needed, 
          but current ones are functional. I've updated the table area for maximum aesthetics. */}
      
      {/* Deny Comment Modal */}
      {showCommentModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-[70] animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md mx-4 transform animate-scale-in">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 mb-6">
              <XMarkIcon className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Deny Verification</h3>
            <p className="text-slate-500 mb-6 font-medium">Please specify the reason for denial. The resident will be notified.</p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl resize-none focus:outline-none focus:ring-4 focus:ring-red-500/10 focus:border-red-500 transition-all placeholder-slate-400 text-slate-900 font-medium"
              rows={4}
              placeholder="e.g. Identity document is unclear or expired..."
            />
            <div className="grid grid-cols-2 gap-4 mt-8">
              <button
                onClick={() => {
                  setShowCommentModal(false);
                  setComment('');
                }}
                className="px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleDenySubmit}
                className="px-6 py-3 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-100 active:scale-95"
              >
                Deny Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal - Enhanced */}
      {showImageModal && selectedImage && selectedUser && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-4 transition-all duration-500 animate-fade-in"
          onClick={() => {
            setShowImageModal(false);
            setSelectedImage(null);
            setSelectedImageTitle('');
            setSelectedUser(null);
            setImageLoading(false);
          }}
        >
          <div
            className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden relative animate-scale-in flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-10 py-8 border-b border-slate-100">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{selectedImageTitle}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-sm font-semibold text-slate-500">{selectedUser.email}</span>
                  <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                  <Badge 
                    text={getVerificationStatus(selectedUser)} 
                    color={getVerificationStatusColor(getVerificationStatus(selectedUser))} 
                    icon={getVerificationStatusIcon(getVerificationStatus(selectedUser))} 
                  />
                </div>
              </div>
              <button
                onClick={() => {
                  setShowImageModal(false);
                  setSelectedImage(null);
                  setSelectedImageTitle('');
                  setSelectedUser(null);
                  setImageLoading(false);
                }}
                className="w-12 h-12 rounded-2xl bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content - Scrollable area */}
            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50">
              <div className="max-w-3xl mx-auto space-y-10">
                {/* Image Display */}
                <div className="relative group">
                  {imageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                  <div className="bg-white p-4 rounded-3xl shadow-xl border border-slate-100">
                    <img
                      src={selectedImage}
                      alt={selectedImageTitle}
                      className={`w-full h-auto max-h-[70vh] object-contain rounded-2xl transition-all duration-700 ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
                      onLoad={() => setImageLoading(false)}
                    />
                  </div>
                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => window.open(selectedImage, '_blank')}
                      className="p-3 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl text-slate-900 hover:scale-110 transition-all"
                    >
                      <EyeIcon className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Verification Actions */}
                {getVerificationStatus(selectedUser) === 'pending' && (
                  <div className="bg-white p-8 rounded-[2rem] border border-blue-100 shadow-sm">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="text-center md:text-left">
                        <h4 className="text-lg font-bold text-slate-900">Decision Required</h4>
                        <p className="text-slate-500 text-sm font-medium mt-1">Carefully review the provided document before proceeding.</p>
                      </div>
                      <div className="flex items-center gap-4 w-full md:w-auto">
                        <button
                          onClick={() => {
                            const residentId = selectedUser.profile?.id || selectedUser.resident?.id;
                            if (residentId) handleApprove(residentId);
                          }}
                          className="flex-1 md:flex-none px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-green-100 active:scale-95 flex items-center justify-center gap-2"
                        >
                          <CheckIcon className="w-5 h-5" />
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            const residentId = selectedUser.resident?.id || selectedUser.profile?.id;
                            if (residentId) handleDeny(residentId);
                          }}
                          className="flex-1 md:flex-none px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-100 active:scale-95 flex items-center justify-center gap-2"
                        >
                          <XMarkIcon className="w-5 h-5" />
                          Deny
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ResidentsVerificationTable;
