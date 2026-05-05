import React, { useState, useEffect } from 'react';
import axiosInstance from '../../../../utils/axiosConfig';
import { toast } from 'react-toastify';
import { 
  EyeIcon, 
  EyeSlashIcon, 
  CheckIcon, 
  XMarkIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  ArrowPathIcon,
  ArrowLeftIcon,
  ExclamationCircleIcon,
  BookOpenIcon,
  PlayIcon,
  QuestionMarkCircleIcon,
  ShieldCheckIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import Navbar from '../../../../components/Navbar';
import Sidebar from '../../../../components/Sidebar';
import { useAdminResponsiveLayout } from '../../../../hooks/useAdminResponsiveLayout';
import EmailVerification from '../../../../components/EmailVerification';
import { usePermissions } from '../../../../hooks/usePermissions';

const RoleCard = ({ role, count, activeCount, icon: Icon, baseColor, gradient, onClick, loading }) => {
  const colorMap = {
    red: {
      bg: 'bg-gradient-to-br from-white to-red-50/80',
      border: 'border-red-100',
      iconBg: 'bg-red-100/80',
      iconBorder: 'border-red-200',
      iconColor: 'text-red-600',
      titleColor: 'text-red-900/70',
      labelColor: 'text-red-400',
      divider: 'border-red-100/50',
      footerText: 'text-red-500/70',
      footerHover: 'group-hover:text-red-600'
    },
    blue: {
      bg: 'bg-gradient-to-br from-white to-blue-50/80',
      border: 'border-blue-100',
      iconBg: 'bg-blue-100/80',
      iconBorder: 'border-blue-200',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900/70',
      labelColor: 'text-blue-400',
      divider: 'border-blue-100/50',
      footerText: 'text-blue-500/70',
      footerHover: 'group-hover:text-blue-600'
    },
    green: {
      bg: 'bg-gradient-to-br from-white to-green-50/80',
      border: 'border-green-100',
      iconBg: 'bg-green-100/80',
      iconBorder: 'border-green-200',
      iconColor: 'text-green-600',
      titleColor: 'text-green-900/70',
      labelColor: 'text-green-500',
      divider: 'border-green-100/50',
      footerText: 'text-green-500/70',
      footerHover: 'group-hover:text-green-600'
    }
  };

  const theme = colorMap[baseColor] || colorMap.blue;

  return (
    <div 
      onClick={onClick}
      className={`relative overflow-hidden ${theme.bg} rounded-2xl p-6 border ${theme.border} shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group`}
    >
      <div className={`absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-10 transition-opacity duration-300 transform group-hover:scale-110 ${theme.iconColor}`}>
        <Icon className="w-40 h-40" />
      </div>
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 ${theme.iconBg} rounded-xl shadow-sm border ${theme.iconBorder}`}>
              <Icon className={`w-6 h-6 ${theme.iconColor}`} />
            </div>
            <h4 className={`text-sm font-bold ${theme.titleColor} uppercase tracking-widest`}>{role}</h4>
          </div>
        </div>
        <div className="flex items-baseline gap-3 mb-6 mt-2">
          <span className={`text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r ${gradient} tracking-tight`}>
            {loading ? '...' : count}
          </span>
          <span className={`text-sm font-semibold ${theme.labelColor}`}>Total Users</span>
        </div>
        <div className={`mt-auto pt-4 border-t ${theme.divider} flex items-center justify-between`}>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-green-700 bg-green-100/80 px-3 py-1.5 rounded-full border border-green-200 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            {loading ? '...' : activeCount} Active Online
          </span>
          
          <span className={`text-xs font-semibold ${theme.footerText} ${theme.footerHover} flex items-center gap-1 transition-colors`}>
            Click to manage
            <ArrowPathIcon className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
};

const UserManagement = () => {
  const { mainClasses } = useAdminResponsiveLayout();
  const { canPerformAction, hasModuleAccess, isAdmin } = usePermissions();
  const [selectedRole, setSelectedRole] = useState(null);
  const [users, setUsers] = useState({
    admin: [],
    staff: [],
    resident: []
  });
  const [counts, setCounts] = useState({
    admin: { total: 0, active: 0 },
    staff: { total: 0, active: 0 },
    resident: { total: 0, active: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState({
    admin: false,
    staff: false,
    resident: false
  });

  // Staff Management State
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successStaffName, setSuccessStaffName] = useState('');
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationData, setVerificationData] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeout = React.useRef(null);
  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [toastMessage, setToastMessage] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [showViewPassword, setShowViewPassword] = useState(false);
  const [staffCredentials, setStaffCredentials] = useState({ email: null, password: null, loading: false });
  const [passwordViewRequest, setPasswordViewRequest] = useState({ status: null, loading: false });
  const [residentPasswordViewRequest, setResidentPasswordViewRequest] = useState({ status: null, loading: false });
  const [adminPasswordViewRequest, setAdminPasswordViewRequest] = useState({ status: null, loading: false });
  const [showResidentViewModal, setShowResidentViewModal] = useState(false);
  const [viewingResident, setViewingResident] = useState(null);
  const [showResidentPassword, setShowResidentPassword] = useState(false);
  const [residentCredentials, setResidentCredentials] = useState({ email: null, password: null, loading: false });
  const [showDeactivated, setShowDeactivated] = useState(false);
  const [deactivatedStaff, setDeactivatedStaff] = useState([]);
  const [loadingDeactivated, setLoadingDeactivated] = useState(false);

  // Check permissions for staff management actions
  const canEditStaff = isAdmin() || canPerformAction('edit', 'staff') || hasModuleAccess('staff');
  const canViewStaff = isAdmin() || canPerformAction('view', 'staff') || hasModuleAccess('staff');
  const canDisableStaff = isAdmin() || canPerformAction('disable', 'staff') || hasModuleAccess('staff');

  // Enhanced permissions structure with sub-permissions
  const defaultPermissions = {
    dashboard: { access: false },
    residents: { 
      access: false, 
      sub_permissions: {
        main_records: {
          access: false,
          sub_permissions: {
            edit: false,
            disable: false,
            view: false
          }
        },
        verification: false,
        disabled_residents: false
      }
    },
    documents: { 
      access: false, 
      sub_permissions: {
        document_requests: false,
        document_records: false
      }
    },
    household: { access: false },
    blotter: { access: false },
    treasurer: { access: false },
    officials: { access: false },
    staff: { access: false },
    communication: { access: false },
    social_services: { 
      access: false, 
      sub_permissions: {
        programs: false,
        beneficiaries: false
      }
    },
    command_center: { access: false },
    projects: { access: false },
    inventory: { 
      access: false, 
      sub_permissions: {
        asset_management: false,
        asset_posts_management: false,
        asset_tracking: false
      }
    },
    logs: { access: false }
  };
  
  // Staff Groups Management State
  const [staffGroups, setStaffGroups] = useState([]);
  const [showGroupsModal, setShowGroupsModal] = useState(false);
  const [showGroupPermissionsModal, setShowGroupPermissionsModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [showAssignStaffModal, setShowAssignStaffModal] = useState(false);
  const [selectedGroupForAssign, setSelectedGroupForAssign] = useState(null);
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [createGroupStaffSearch, setCreateGroupStaffSearch] = useState('');
  const [selectedStaffForGroup, setSelectedStaffForGroup] = useState([]);
  const [groupFormData, setGroupFormData] = useState({
    name: '',
    description: '',
    permissions: { ...defaultPermissions }
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    selectedResident: '',
    searchQuery: '',
    department: '',
    contactNumber: '',
    address: '',
    birthdate: '',
    gender: '',
    civilStatus: '',
    position: '',
    permissions: { ...defaultPermissions }
  });

  // Map between UI keys and backend keys
  const uiToApiMap = {
    dashboard: 'dashboard',
    documents: 'documentsRecords',
    residents: 'residentsRecords',
    household: 'householdRecords',
    blotter: 'blotterRecords',
    treasurer: 'financialTracking',
    officials: 'barangayOfficials',
    staff: 'staffManagement',
    communication: 'communicationAnnouncement',
    projects: 'projectManagement',
    social_services: 'socialServices',
    command_center: 'disasterEmergency',
    inventory: 'inventoryAssets',
    logs: 'activityLogs'
  };

  const apiToUiMap = Object.entries(uiToApiMap).reduce((acc, [ui, api]) => {
    acc[api] = ui; return acc;
  }, {});

  // Convert backend permissions object to UI permission keys
  const mapApiToUiPermissions = (apiPerms) => {
    const base = JSON.parse(JSON.stringify(defaultPermissions));
    const source = typeof apiPerms === 'string' ? (()=>{try{return JSON.parse(apiPerms);}catch{return {};}})() : (apiPerms || {});
    
    const mainModuleKeys = [];
    const twoPartKeys = [];
    const threePartKeys = [];
    const fourPlusPartKeys = [];
    
    Object.entries(source).forEach(([apiKey, value]) => {
      if (apiKey === 'dashboard' || !apiKey.includes('_')) {
        mainModuleKeys.push([apiKey, value]);
      } else {
        const parts = apiKey.split('_');
        if (parts.length === 2) {
          twoPartKeys.push([apiKey, value]);
        } else if (parts.length === 3) {
          threePartKeys.push([apiKey, value]);
        } else if (parts.length >= 4) {
          fourPlusPartKeys.push([apiKey, value]);
        }
      }
    });
    
    const orderedKeys = [...mainModuleKeys, ...fourPlusPartKeys, ...threePartKeys, ...twoPartKeys];
    
    orderedKeys.forEach(([apiKey, value]) => {
      const normalizedValue = value === true || value === 1 || value === '1' || value === 'true';
      
      if (apiKey === 'dashboard') {
        base.dashboard.access = normalizedValue;
        return;
      }
      
      if (!apiKey.includes('_')) {
        const uiKey = apiToUiMap[apiKey];
        if (uiKey && base[uiKey]) {
          base[uiKey].access = normalizedValue;
        }
        return;
      }
      
      const parts = apiKey.split('_');
      const mainApiKey = parts[0];
      const uiKey = apiToUiMap[mainApiKey];
      
      if (!uiKey || !base[uiKey] || !base[uiKey].sub_permissions) {
        return;
      }
      
      if (parts.length === 2) {
        const [_, subKey] = parts;
        const subPermission = base[uiKey].sub_permissions[subKey];
        
        if (typeof subPermission === 'object' && subPermission !== null && subPermission.sub_permissions) {
          subPermission.access = normalizedValue;
          if (normalizedValue) {
            base[uiKey].access = true;
          }
        } else {
          base[uiKey].sub_permissions[subKey] = normalizedValue;
          if (normalizedValue) {
            base[uiKey].access = true;
          }
        }
      } else if (parts.length >= 3) {
        const availableSubKeys = Object.keys(base[uiKey].sub_permissions || {});
        let found = false;
        
        if (parts.length === 3) {
          const possibleSubKey = parts.slice(1).join('_');
          if (availableSubKeys.includes(possibleSubKey)) {
            const subPerm = base[uiKey].sub_permissions[possibleSubKey];
            if (typeof subPerm === 'object' && subPerm !== null && subPerm.sub_permissions) {
              subPerm.access = normalizedValue;
              if (normalizedValue) {
                base[uiKey].access = true;
              }
              found = true;
            }
          }
        }
        
        if (!found && parts.length >= 4) {
          for (let i = parts.length - 2; i >= 1; i--) {
            const possibleSubKey = parts.slice(1, i + 1).join('_');
            const possibleNestedKey = parts.slice(i + 1).join('_');
            
            if (availableSubKeys.includes(possibleSubKey)) {
              const subPerm = base[uiKey].sub_permissions[possibleSubKey];
              
              if (typeof subPerm === 'object' && subPerm !== null && subPerm.sub_permissions) {
                const defaultNestedKeys = Object.keys(subPerm.sub_permissions);
                if (defaultNestedKeys.includes(possibleNestedKey)) {
                  subPerm.sub_permissions[possibleNestedKey] = normalizedValue;
                  
                  if (normalizedValue) {
                    subPerm.access = true;
                    base[uiKey].access = true;
                  }
                  
                  found = true;
                  break;
                }
              }
            }
          }
        }
        
        if (!found) {
          const possibleSimpleSubKey = parts.slice(1).join('_');
          if (availableSubKeys.includes(possibleSimpleSubKey)) {
            const subPerm = base[uiKey].sub_permissions[possibleSimpleSubKey];
            if (typeof subPerm !== 'object' || subPerm === null || !subPerm.sub_permissions) {
              base[uiKey].sub_permissions[possibleSimpleSubKey] = normalizedValue;
              if (normalizedValue) {
                base[uiKey].access = true;
              }
              found = true;
            }
          }
        }
      }
    });
    
    return base;
  };

  // Convert UI permission keys back to backend keys
  const mapUiToApiPermissions = (uiPerms) => {
    const out = {};
    
    Object.entries(uiPerms || {}).forEach(([uiKey, val]) => {
      if (typeof val === 'object' && val !== null) {
        const apiKey = uiToApiMap[uiKey] || uiKey;
        
        if (val.sub_permissions) {
          out[apiKey] = Boolean(val.access);
          
          Object.entries(val.sub_permissions).forEach(([subKey, subVal]) => {
            const defaultSubPerm = defaultPermissions[uiKey]?.sub_permissions?.[subKey];
            const hasNestedInDefault = typeof defaultSubPerm === 'object' && defaultSubPerm !== null && defaultSubPerm.sub_permissions;
            
            if (hasNestedInDefault || (typeof subVal === 'object' && subVal !== null && subVal.sub_permissions)) {
              const subModuleKey = `${apiKey}_${subKey}`;
              const subAccess = typeof subVal === 'object' && subVal !== null ? Boolean(subVal.access) : Boolean(subVal);
              out[subModuleKey] = subAccess;
              
              const allNestedKeys = defaultSubPerm?.sub_permissions 
                ? Object.keys(defaultSubPerm.sub_permissions)
                : (subVal && typeof subVal === 'object' && subVal.sub_permissions ? Object.keys(subVal.sub_permissions) : []);
              
              allNestedKeys.forEach((nestedKey) => {
                const nestedKeyFull = `${apiKey}_${subKey}_${nestedKey}`;
                const nestedVal = subVal && typeof subVal === 'object' && subVal.sub_permissions 
                  ? subVal.sub_permissions[nestedKey] 
                  : undefined;
                const nestedValue = nestedVal !== undefined ? Boolean(nestedVal) : false;
                out[nestedKeyFull] = nestedValue;
                
                if (nestedValue) {
                  out[subModuleKey] = true;
                  out[apiKey] = true;
                }
              });
            } else {
              const subModuleKey = `${apiKey}_${subKey}`;
              out[subModuleKey] = Boolean(subVal);
            }
          });
        } else {
          out[apiKey] = Boolean(val.access);
        }
      } else {
        const normalizedValue = !!val;
        if (uiKey === 'dashboard') {
          out.dashboard = normalizedValue;
        } else {
          const apiKey = uiToApiMap[uiKey];
          if (apiKey) {
            out[apiKey] = normalizedValue;
          }
        }
      }
    });
    
    Object.keys(out).forEach(key => {
      if (typeof out[key] !== 'boolean') {
        out[key] = Boolean(out[key]);
      }
    });
    
    return out;
  };

  useEffect(() => {
    fetchAllUsers();
    if (selectedRole === 'staff') {
      fetchStaffGroups();
      if (showDeactivated) {
        fetchDeactivatedStaff();
      }
    }
  }, [selectedRole, showDeactivated]);

  const fetchAllUsers = async () => {
    setLoading(true);
    try {
      // First, get the current user to check if they're an admin (fallback)
      let currentUser = null;
      try {
        const userRes = await axiosInstance.get('/api/user');
        currentUser = userRes.data;
        console.log('Current User:', currentUser);
      } catch (userErr) {
        console.warn('Could not fetch current user:', userErr);
      }

      // Fetch all user types in parallel
      const [adminsRes, staffRes, residentsRes] = await Promise.all([
        axiosInstance.get('/api/admin/admins').catch((err) => {
          console.error('Error fetching admins:', err);
          console.error('Admin API Error Details:', {
            status: err.response?.status,
            data: err.response?.data,
            message: err.message
          });
          return { data: { users: [] }, status: err.response?.status || 500 };
        }),
        axiosInstance.get('/api/admin/staff').catch(() => ({ data: [] })),
        axiosInstance.get('/api/admin/residents-users').catch(() => ({ data: { users: [] } }))
      ]);

      // Debug: Log admin response
      console.log('Admin API Response:', {
        status: adminsRes.status,
        data: adminsRes.data,
        hasUsers: !!adminsRes.data?.users,
        usersLength: Array.isArray(adminsRes.data?.users) ? adminsRes.data.users.length : 'not array'
      });

      // Get admin data - handle multiple possible response formats
      let adminsData = [];
      
      if (adminsRes.status && adminsRes.status >= 200 && adminsRes.status < 300) {
        // Successful response
        if (adminsRes.data) {
          if (Array.isArray(adminsRes.data)) {
            adminsData = adminsRes.data;
          } else if (Array.isArray(adminsRes.data.users)) {
            adminsData = adminsRes.data.users;
          } else if (Array.isArray(adminsRes.data.data)) {
            adminsData = adminsRes.data.data;
          }
        }
      }

      // Fallback: If no admins found but current user is an admin, include them
      // Also check if current user is already in the list to avoid duplicates
      if (currentUser && currentUser.role === 'admin') {
        const currentUserInList = adminsData.some(admin => admin.id === currentUser.id);
        
        if (!currentUserInList) {
          console.log('Current user is admin but not in API response. Adding current user to admin list.');
          adminsData.push({
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            role: 'admin',
            active: currentUser.active !== false,
            status: currentUser.status || 'active',
            created_at: currentUser.created_at
          });
        } else {
          console.log('Current user is already in admin list from API.');
        }
      }

      console.log('Processed Admin Data:', {
        count: adminsData.length,
        admins: adminsData.map(a => ({ id: a.id, name: a.name, email: a.email }))
      });

      // Get staff data and map permissions
      let staffData = Array.isArray(staffRes.data) ? staffRes.data : staffRes.data?.staff || [];
      staffData = staffData.map(s => ({
        ...s,
        module_permissions: mapApiToUiPermissions(s.module_permissions)
      }));
      
      // Get residents data
      const residentsData = Array.isArray(residentsRes.data?.users) 
        ? residentsRes.data.users 
        : residentsRes.data?.users || [];

      console.log('Final User Counts:', {
        admins: adminsData.length,
        staff: staffData.length,
        residents: residentsData.length
      });

      setUsers({
        admin: adminsData,
        staff: staffData,
        resident: residentsData
      });

      setCounts({
        admin: {
          total: adminsData.length,
          active: adminsData.filter(u => u.active !== false && u.status !== 'disabled').length
        },
        staff: {
          total: staffData.length,
          active: staffData.filter(u => u.active !== false && u.status !== 'disabled').length
        },
        resident: {
          total: residentsData.length,
          active: residentsData.filter(u => u.active !== false && u.status !== 'disabled').length
        }
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  // Staff Management Functions
  const handleSearch = async (searchValue) => {
    if (!searchValue || searchValue.length < 1) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    try {
      setIsSearching(true);
      const response = await axiosInstance.get(`/api/admin/residents/search?search=${searchValue}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching residents:', error);
      toast.error(
        error.response?.data?.message ||
        'Failed to search residents. Please try again.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, password }));
    setPasswordStrength(calculatePasswordStrength(password));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'searchQuery') {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      searchTimeout.current = setTimeout(() => {
        handleSearch(value);
      }, 300);
    }
    
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    if (name === 'contactNumber') {
      const onlyNums = value.replace(/\D/g, '');
      if (onlyNums.length <= 10) {
        setFormData(prev => ({
          ...prev,
          [name]: onlyNums
        }));
      }
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name]) {
      setFormErrors(prevErrors => ({
        ...prevErrors,
        [name]: ''
      }));
    }
  };

  const handleDeactivate = async (staffId) => {
    try {
      await axiosInstance.put(`/api/admin/staff/${staffId}/deactivate`);
      toast.success('Staff member deactivated successfully');
      fetchAllUsers();
      if (showDeactivated) {
        fetchDeactivatedStaff();
      }
    } catch (error) {
      console.error('Error deactivating staff:', error);
      toast.error(error.response?.data?.message || 'Failed to deactivate staff member');
    }
  };

  const handleReactivate = async (staffId) => {
    try {
      await axiosInstance.put(`/api/admin/staff/${staffId}/reactivate`);
      toast.success('Staff member reactivated successfully');
      fetchAllUsers();
      if (showDeactivated) {
        fetchDeactivatedStaff();
      }
    } catch (error) {
      console.error('Error reactivating staff:', error);
      toast.error(error.response?.data?.message || 'Failed to reactivate staff member');
    }
  };

  const fetchDeactivatedStaff = async () => {
    setLoadingDeactivated(true);
    try {
      const response = await axiosInstance.get('/api/admin/staff/deactivated');
      console.log('Deactivated staff response:', response.data);
      // Backend returns { staff: [...] }
      let staffData = response.data?.staff || [];
      if (Array.isArray(response.data) && !response.data.staff) {
        staffData = response.data;
      }
      staffData = staffData.map(s => ({
        ...s,
        module_permissions: mapApiToUiPermissions(s.module_permissions)
      }));
      console.log('Processed deactivated staff:', staffData);
      setDeactivatedStaff(staffData);
    } catch (error) {
      console.error('Error fetching deactivated staff:', error);
      toast.error(error.response?.data?.message || 'Failed to load deactivated staff');
      setDeactivatedStaff([]);
    } finally {
      setLoadingDeactivated(false);
    }
  };

  const fetchStaffCredentials = async (staffId) => {
    setStaffCredentials({ email: null, password: null, loading: true });
    try {
      const response = await axiosInstance.get(`/api/admin/staff/${staffId}/credentials`);
      
      // Check if permission is required
      if (response.data.requires_permission) {
        setStaffCredentials({
          email: response.data.email,
          password: null,
          loading: false,
          passwordEncrypted: true,
          requiresPermission: true,
          hasPendingRequest: response.data.has_pending_request,
          requestId: response.data.request_id,
          error: response.data.message
        });
        // Also check request status
        checkPasswordViewStatus(staffId);
      } else {
        setStaffCredentials({
          email: response.data.email,
          password: response.data.password,
          loading: false,
          passwordEncrypted: response.data.password_encrypted
        });
      }
    } catch (error) {
      console.error('Error fetching staff credentials:', error);
      if (error.response?.status === 403 && error.response?.data?.requires_permission) {
        setStaffCredentials({
          email: error.response.data.email,
          password: null,
          loading: false,
          passwordEncrypted: true,
          requiresPermission: true,
          hasPendingRequest: error.response.data.has_pending_request,
          requestId: error.response.data.request_id,
          error: error.response.data.message
        });
        checkPasswordViewStatus(staffId);
      } else {
        setStaffCredentials({
          email: null,
          password: null,
          loading: false,
          passwordEncrypted: true,
          error: error.response?.data?.message || 'Failed to fetch credentials'
        });
      }
    }
  };

  const checkPasswordViewStatus = async (staffId) => {
    try {
      const response = await axiosInstance.get(`/api/admin/staff/${staffId}/password-view-status`);
      setPasswordViewRequest({
        status: response.data.status,
        hasRequest: response.data.has_request,
        requestId: response.data.request_id,
        requestedAt: response.data.requested_at,
        respondedAt: response.data.responded_at,
        reason: response.data.reason,
        staffResponse: response.data.staff_response,
        loading: false
      });
    } catch (error) {
      console.error('Error checking password view status:', error);
      setPasswordViewRequest({ status: null, loading: false });
    }
  };

  const requestPasswordView = async (staffId, reason = null) => {
    setPasswordViewRequest({ ...passwordViewRequest, loading: true });
    try {
      const response = await axiosInstance.post(`/api/admin/staff/${staffId}/request-password-view`, {
        reason: reason
      });
      
      toast.success(response.data.message || 'Permission request sent successfully!');
      setPasswordViewRequest({
        status: 'pending',
        hasRequest: true,
        requestId: response.data.request_id,
        loading: false
      });
      
      // Update credentials state
      setStaffCredentials(prev => ({
        ...prev,
        requiresPermission: true,
        hasPendingRequest: true,
        requestId: response.data.request_id,
        error: 'Permission request is pending staff approval. Please wait for the staff member to respond.'
      }));
    } catch (error) {
      console.error('Error requesting password view:', error);
      if (error.response?.data?.approved) {
        // Already approved, fetch credentials
        fetchStaffCredentials(staffId);
        toast.info('You already have permission to view this password.');
      } else {
        toast.error(error.response?.data?.message || 'Failed to send permission request');
      }
      setPasswordViewRequest({ ...passwordViewRequest, loading: false });
    }
  };

  const fetchResidentCredentials = async (residentId) => {
    setResidentCredentials({ email: null, password: null, loading: true });
    try {
      const response = await axiosInstance.get(`/api/admin/residents/${residentId}/credentials`);
      
      // Check if permission is required
      if (response.data.requires_permission) {
        setResidentCredentials({
          email: response.data.email,
          password: null,
          loading: false,
          passwordEncrypted: true,
          requiresPermission: true,
          hasPendingRequest: response.data.has_pending_request,
          requestId: response.data.request_id,
          error: response.data.message
        });
        // Also check request status
        checkResidentPasswordViewStatus(residentId);
      } else {
        setResidentCredentials({
          email: response.data.email,
          password: response.data.password,
          loading: false,
          passwordEncrypted: response.data.password_encrypted
        });
      }
    } catch (error) {
      console.error('Error fetching resident credentials:', error);
      if (error.response?.status === 403 && error.response?.data?.requires_permission) {
        setResidentCredentials({
          email: error.response.data.email,
          password: null,
          loading: false,
          passwordEncrypted: true,
          requiresPermission: true,
          hasPendingRequest: error.response.data.has_pending_request,
          requestId: error.response.data.request_id,
          error: error.response.data.message
        });
        checkResidentPasswordViewStatus(residentId);
      } else {
        setResidentCredentials({
          email: null,
          password: null,
          loading: false,
          passwordEncrypted: true,
          error: error.response?.data?.message || 'Failed to fetch credentials'
        });
      }
    }
  };

  const checkResidentPasswordViewStatus = async (residentId) => {
    try {
      const response = await axiosInstance.get(`/api/admin/residents/${residentId}/password-view-status`);
      setResidentPasswordViewRequest({
        status: response.data.status,
        hasRequest: response.data.has_request,
        requestId: response.data.request_id,
        requestedAt: response.data.requested_at,
        respondedAt: response.data.responded_at,
        reason: response.data.reason,
        accountResponse: response.data.account_response,
        loading: false
      });
    } catch (error) {
      console.error('Error checking resident password view status:', error);
      setResidentPasswordViewRequest({ status: null, loading: false });
    }
  };

  const requestResidentPasswordView = async (residentId, reason = null) => {
    setResidentPasswordViewRequest({ ...residentPasswordViewRequest, loading: true });
    try {
      const response = await axiosInstance.post(`/api/admin/residents/${residentId}/request-password-view`, {
        reason: reason
      });
      
      toast.success(response.data.message || 'Permission request sent successfully!');
      setResidentPasswordViewRequest({
        status: 'pending',
        hasRequest: true,
        requestId: response.data.request_id,
        loading: false
      });
      
      // Update credentials state
      setResidentCredentials(prev => ({
        ...prev,
        requiresPermission: true,
        hasPendingRequest: true,
        requestId: response.data.request_id,
        error: 'Permission request is pending resident approval. Please wait for the resident to respond.'
      }));
    } catch (error) {
      console.error('Error requesting resident password view:', error);
      if (error.response?.data?.approved) {
        // Already approved, fetch credentials
        fetchResidentCredentials(residentId);
        toast.info('You already have permission to view this password.');
      } else {
        toast.error(error.response?.data?.message || 'Failed to send permission request');
      }
      setResidentPasswordViewRequest({ ...residentPasswordViewRequest, loading: false });
    }
  };

  // Staff Groups Management Functions
  const fetchStaffGroups = async () => {
    try {
      const response = await axiosInstance.get('/api/admin/staff-groups');
      setStaffGroups(response.data.groups || []);
    } catch (error) {
      console.error('Error fetching staff groups:', error);
      toast.error('Failed to load staff groups');
    }
  };

  const handleCreateGroup = async () => {
    if (!groupFormData.name.trim()) {
      toast.error('Group name is required');
      return;
    }

    try {
      // Create group first (permissions will be set in the permissions modal)
      const response = await axiosInstance.post('/api/admin/staff-groups', {
        name: groupFormData.name.trim(),
        description: groupFormData.description.trim() || null,
        module_permissions: {}, // Empty initially, will be set in permissions modal
        active: true
      });

      const groupId = response.data.group.id;

      // If permissions were set, update them
      const formattedPermissions = mapUiToApiPermissions(groupFormData.permissions);
      if (Object.keys(formattedPermissions).length > 0) {
        await axiosInstance.put(`/api/admin/staff-groups/${groupId}`, {
          module_permissions: formattedPermissions
        });
      }

      // If staff members were selected, assign them to the group
      // The backend will automatically sync their permissions with the group permissions
      if (selectedStaffForGroup.length > 0) {
        await axiosInstance.post(`/api/admin/staff-groups/${groupId}/assign-staff`, {
          staff_ids: selectedStaffForGroup
        });
        toast.success(`Staff group created! ${selectedStaffForGroup.length} staff member(s) assigned and permissions synced.`);
      } else {
        toast.success('Staff group created successfully!');
      }

      setShowGroupsModal(false);
      setShowGroupPermissionsModal(false);
      setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
      setSelectedStaffForGroup([]);
      setCreateGroupStaffSearch('');
      fetchStaffGroups();
      fetchAllUsers();
    } catch (error) {
      console.error('Error creating staff group:', error);
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to create staff group');
    }
  };

  const handleUpdateGroupPermissions = async () => {
    if (!editingGroup) return;

    try {
      const formattedPermissions = mapUiToApiPermissions(groupFormData.permissions);
      const response = await axiosInstance.put(`/api/admin/staff-groups/${editingGroup.id}`, {
        module_permissions: formattedPermissions
      });

      toast.success('Group permissions updated successfully! All staff in this group have been updated.');
      setShowGroupPermissionsModal(false);
      setEditingGroup(null);
      setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
      fetchStaffGroups();
      fetchAllUsers(); // Refresh staff list to show updated permissions
    } catch (error) {
      console.error('Error updating group permissions:', error);
      toast.error(error.response?.data?.message || 'Failed to update group permissions');
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm('Are you sure you want to delete this group? Staff members will be removed from the group.')) {
      return;
    }

    try {
      await axiosInstance.delete(`/api/admin/staff-groups/${groupId}`);
      toast.success('Staff group deleted successfully!');
      fetchStaffGroups();
      fetchAllUsers();
    } catch (error) {
      console.error('Error deleting staff group:', error);
      toast.error(error.response?.data?.message || 'Failed to delete staff group');
    }
  };

  const handleAssignStaffToGroup = async (staffIds) => {
    if (!selectedGroupForAssign) return;

    try {
      await axiosInstance.post(`/api/admin/staff-groups/${selectedGroupForAssign.id}/assign-staff`, {
        staff_ids: staffIds
      });

      toast.success(`Staff assigned to group "${selectedGroupForAssign.name}" successfully!`);
      setShowAssignStaffModal(false);
      setSelectedGroupForAssign(null);
      fetchStaffGroups();
      fetchAllUsers();
    } catch (error) {
      console.error('Error assigning staff to group:', error);
      toast.error(error.response?.data?.message || 'Failed to assign staff to group');
    }
  };

  const handleUpdatePermissions = async () => {
    if (!editingStaff) return;

    try {
      const currentPermissions = editingStaff.module_permissions || {};
      const formattedPermissions = mapUiToApiPermissions(currentPermissions);

      const response = await axiosInstance.put(`/api/admin/staff/${editingStaff.id}/permissions`, {
        module_permissions: formattedPermissions,
        staff_id: editingStaff.id
      });

      const staffName = editingStaff?.name || 'the staff member';
      setShowPermissionsModal(false);
      setEditingStaff(null);
      setSuccessStaffName(staffName);
      setShowSuccessModal(true);
      await fetchAllUsers();
    } catch (error) {
      console.error('Error updating permissions:', error);
      let errorMessage = 'An error occurred while updating permissions';
      
      if (error.response) {
        if (error.response.status === 422) {
          const errors = error.response.data.errors || error.response.data.error || [];
          errorMessage = Array.isArray(errors) && errors.length > 0 ? errors[0] : 
                        typeof errors === 'string' ? errors : 
                        error.response.data.message || errorMessage;
        } else if (error.response.status === 403) {
          errorMessage = error.response.data.error === 'INSUFFICIENT_PERMISSIONS'
            ? `Access denied: You need admin privileges to update staff permissions. Your role: ${error.response.data.user_role || 'unknown'}`
            : 'Access denied: You do not have permission to perform this action';
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }
      
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 5000,
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      errors.email = 'Invalid email format';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }
    
    if (!formData.department.trim()) errors.department = 'Department is required';
    if (!formData.position.trim()) errors.position = 'Position is required';
    if (!formData.contactNumber) {
      errors.contactNumber = 'Contact number is required';
    } else if (formData.contactNumber.length !== 10) {
      errors.contactNumber = 'Contact number must be exactly 10 digits';
    } else if (!/^\d+$/.test(formData.contactNumber)) {
      errors.contactNumber = 'Contact number must contain only digits';
    }
    if (!formData.birthdate) errors.birthdate = 'Birth date is required';
    if (!formData.gender) errors.gender = 'Gender is required';
    if (!formData.civilStatus) errors.civilStatus = 'Civil status is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) {
      e.preventDefault();
    }
    
    if (!validateForm()) {
      return;
    }

    try {
      await fetch('/sanctum/csrf-cookie', { credentials: 'include' });
      
      const modulePermissions = mapUiToApiPermissions(formData.permissions);

      const result = await axiosInstance.post('/api/admin/staff', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: 'staff',
        department: formData.department.trim(),
        position: formData.position,
        contactNumber: formData.contactNumber ? formData.contactNumber.replace(/\D/g, '') : '',
        birthdate: formData.birthdate,
        gender: formData.gender,
        civilStatus: formData.civilStatus,
        address: formData.address ? formData.address.trim() : '',
        selectedResident: formData.selectedResident || null,
        modulePermissions
      });

      if (result.data?.requires_verification) {
        setShowVerificationModal(true);
        setVerificationData({
          userId: result.data.user_id,
          email: result.data.email,
          staffName: formData.name
        });
      } else {
        toast.success(result.data?.message || 'Staff account created successfully', {
          position: "top-right",
          autoClose: 3000,
        });
      }

      setShowStaffModal(false);
      setShowConfirmModal(false);
      await fetchAllUsers();

      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'staff',
        selectedResident: '',
        searchQuery: '',
        department: '',
        contactNumber: '',
        position: '',
        birthdate: '',
        gender: '',
        civilStatus: '',
        address: '',
        permissions: { ...defaultPermissions }
      });
      
      setPasswordStrength(0);
      setShowPassword(false);
    } catch (error) {
      console.error('Error creating staff account:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create staff account';
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 5000
      });
    }
  };

  const handleConfirmSubmit = async () => {
    await handleSubmit();
    setShowConfirmModal(false);
  };

  const handleVerificationSuccess = (data) => {
    setShowVerificationModal(false);
    setVerificationData(null);
    toast.success(`Staff account for ${verificationData?.staffName} has been verified successfully!`, {
      position: "top-right",
      autoClose: 5000,
    });
  };

  const handleVerificationClose = () => {
    setShowVerificationModal(false);
    setVerificationData(null);
  };

  React.useEffect(() => {
    if (toastMessage && toastMessage.duration > 0) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, toastMessage.duration);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleRoleClick = (role) => {
    setSelectedRole(role);
  };

  const handleBackToOverview = () => {
    setSelectedRole(null);
  };

  const currentUsers = selectedRole ? users[selectedRole] : [];
  const currentCounts = selectedRole ? counts[selectedRole] : { total: 0, active: 0 };

  return (
    <>
      <Navbar />
      <Sidebar />
      <main className="bg-gradient-to-br from-green-50 to-emerald-50 min-h-screen ml-0 lg:ml-64 pt-20 lg:pt-36 px-4 pb-16 font-sans">
        <div className="w-full max-w-[98%] mx-auto space-y-8 px-2 lg:px-4">
          {!selectedRole ? (
            <>
              {/* Enhanced Header */}
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full shadow-xl mb-4">
                  <UserGroupIcon className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent tracking-tight">
                  User Management System
                </h1>
                <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
                  Comprehensive management system for all user accounts, roles, permissions, and access control with real-time monitoring.
                </p>
                
                {/* Help System Buttons */}
                <div className="flex flex-wrap justify-center gap-4 mt-8">
                  <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-600 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 hover:text-green-700 transition-colors duration-200 shadow-md hover:shadow-lg transform hover:scale-105">
                    <BookOpenIcon className="w-4 h-4" />
                    Help Guide
                  </button>
                  <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:text-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg transform hover:scale-105">
                    <PlayIcon className="w-4 h-4" />
                    Quick Start
                  </button>
                  <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-600 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 hover:text-purple-700 transition-colors duration-200 shadow-md hover:shadow-lg transform hover:scale-105">
                    <QuestionMarkCircleIcon className="w-4 h-4" />
                    FAQ
                  </button>
                </div>
              </div>

              {/* Role Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <RoleCard
                  role="Administrators"
                  count={counts.admin.total}
                  activeCount={counts.admin.active}
                  icon={ShieldCheckIcon}
                  baseColor="red"
                  gradient="from-red-600 to-red-400"
                  onClick={() => handleRoleClick('admin')}
                  loading={loading || roleLoading.admin}
                />
                <RoleCard
                  role="Staff Members"
                  count={counts.staff.total}
                  activeCount={counts.staff.active}
                  icon={UserGroupIcon}
                  baseColor="blue"
                  gradient="from-blue-600 to-cyan-500"
                  onClick={() => handleRoleClick('staff')}
                  loading={loading || roleLoading.staff}
                />
                <RoleCard
                  role="Residents"
                  count={counts.resident.total}
                  activeCount={counts.resident.active}
                  icon={UserIcon}
                  baseColor="green"
                  gradient="from-green-600 to-emerald-500"
                  onClick={() => handleRoleClick('resident')}
                  loading={loading || roleLoading.resident}
                />
              </div>


            </>
          ) : (
            <>
              {/* Role Detail View */}
              <div className="mb-6">
                <button
                  onClick={handleBackToOverview}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 shadow-sm hover:shadow-md"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  Back to Overview
                </button>
              </div>

              {selectedRole === 'staff' ? (
                <>
                {/* Staff Groups Management Section */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden w-full mb-6">
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                        <UserGroupIcon className="w-5 h-5" />
                        Staff Groups ({staffGroups.length})
                      </h3>
                      <button
                        onClick={() => {
                          setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
                          setEditingGroup(null);
                          setSelectedStaffForGroup([]);
                          setCreateGroupStaffSearch('');
                          setShowGroupsModal(true);
                        }}
                        className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm border border-white/30"
                      >
                        <PlusIcon className="w-4 h-4" />
                        Create Group
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    {staffGroups.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500">No staff groups created yet. Create a group to assign shared permissions to staff members.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {staffGroups.map((group) => (
                          <div key={group.id} className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-5 border border-purple-200 hover:shadow-lg transition-all">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="text-lg font-bold text-gray-900">{group.name}</h4>
                                {group.description && (
                                  <p className="text-sm text-gray-600 mt-1">{group.description}</p>
                                )}
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                group.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                              }`}>
                                {group.active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <div className="mb-4">
                              <p className="text-sm text-gray-600">
                                <span className="font-semibold text-gray-900">{group.staff_count || 0}</span> staff members
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const uiPermissions = mapApiToUiPermissions(group.module_permissions || {});
                                  setGroupFormData({
                                    name: group.name,
                                    description: group.description || '',
                                    permissions: uiPermissions
                                  });
                                  setEditingGroup(group);
                                  setShowGroupPermissionsModal(true);
                                }}
                                className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                              >
                                Edit Permissions
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedGroupForAssign(group);
                                  setShowAssignStaffModal(true);
                                }}
                                className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                              >
                                Assign Staff
                              </button>
                              <button
                                onClick={() => handleDeleteGroup(group.id)}
                                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                              >
                                <XMarkIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Full Staff Management View */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden w-full">
                  <div className={`px-6 py-4 ${showDeactivated ? 'bg-gradient-to-r from-red-600 to-rose-600' : 'bg-gradient-to-r from-green-600 to-emerald-600'}`}>
                    <div className="flex justify-between items-center">
                      <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                        <UserGroupIcon className="w-5 h-5" />
                        {showDeactivated ? 'Deactivated Staff Members' : 'Staff Members'} ({showDeactivated ? deactivatedStaff.length : currentCounts.total})
                      </h3>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            const newValue = !showDeactivated;
                            setShowDeactivated(newValue);
                            if (newValue) {
                              // When switching to deactivated view, fetch deactivated staff
                              await fetchDeactivatedStaff();
                            } else {
                              // When switching back to active view, refresh active staff
                              await fetchAllUsers();
                            }
                          }}
                          disabled={loading || loadingDeactivated}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm border ${
                            showDeactivated
                              ? 'bg-red-500/20 hover:bg-red-500/30 text-white border-red-500/30'
                              : 'bg-white/20 hover:bg-white/30 text-white border-white/30'
                          }`}
                        >
                          {showDeactivated ? (
                            <>
                              <CheckIcon className="w-4 h-4" />
                              Show Active
                            </>
                          ) : (
                            <>
                              <XMarkIcon className="w-4 h-4" />
                              Show Deactivated
                            </>
                          )}
                        </button>
                        <button
                          onClick={showDeactivated ? fetchDeactivatedStaff : fetchAllUsers}
                          className="bg-blue-500/20 hover:bg-blue-500/30 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm border border-blue-500/30"
                          disabled={loading || loadingDeactivated}
                        >
                          <ArrowPathIcon className={`w-4 h-4 ${(loading || loadingDeactivated) ? 'animate-spin' : ''}`} />
                          Refresh
                        </button>
                        {!showDeactivated && (
                          <button
                            onClick={() => setShowStaffModal(true)}
                            className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm border border-white/30"
                          >
                            <PlusIcon className="w-4 h-4" />
                            Create Staff Account
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-sm min-w-full">
                      <thead className="bg-gradient-to-r from-slate-50 via-blue-50 to-indigo-50 border-b-2 border-slate-200">
                        <tr>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[200px]">
                            <div className="flex items-center gap-2">
                              <UserGroupIcon className="w-4 h-4 text-slate-500" />
                              Name
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[220px]">
                            <div className="flex items-center gap-2">
                              <PencilIcon className="w-4 h-4 text-slate-500" />
                              Email
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[180px]">
                            <div className="flex items-center gap-2">
                              <UserGroupIcon className="w-4 h-4 text-slate-500" />
                              Department
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[150px]">
                            <div className="flex items-center gap-2">
                              <PencilIcon className="w-4 h-4 text-slate-500" />
                              Position
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[150px]">
                            <div className="flex items-center gap-2">
                              <UserGroupIcon className="w-4 h-4 text-slate-500" />
                              Group
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[120px]">
                            <div className="flex items-center gap-2">
                              <CheckIcon className="w-4 h-4 text-slate-500" />
                              Status
                            </div>
                          </th>
                          <th className="px-6 py-4 text-left font-bold text-slate-700 text-sm uppercase tracking-wider min-w-[180px]">
                            <div className="flex items-center gap-2">
                              <PencilIcon className="w-4 h-4 text-slate-500" />
                              Actions
                            </div>
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200">
                        {(loading || (showDeactivated && loadingDeactivated)) ? (
                          <tr>
                            <td colSpan="7" className="px-6 py-16 text-center">
                              <div className="flex flex-col items-center gap-4">
                                <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                                  <UserGroupIcon className="w-10 h-10 text-slate-400" />
                                </div>
                                <div className="text-center">
                                  <h3 className="text-lg font-semibold text-slate-600 mb-2">
                                    {showDeactivated ? 'Loading Deactivated Staff Data' : 'Loading Staff Data'}
                                  </h3>
                                  <p className="text-slate-500 text-sm">Please wait while we fetch the staff information...</p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ) : (showDeactivated ? deactivatedStaff : currentUsers).length === 0 ? (
                          <tr>
                            <td colSpan="7" className="px-6 py-16 text-center">
                              <div className="flex flex-col items-center gap-4">
                                <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
                                  <UserGroupIcon className="w-10 h-10 text-slate-400" />
                                </div>
                                <div className="text-center">
                                  <h3 className="text-lg font-semibold text-slate-600 mb-2">
                                    {showDeactivated ? 'No Deactivated Staff Members Found' : 'No Staff Members Found'}
                                  </h3>
                                  <p className="text-slate-500 text-sm max-w-md">
                                    {showDeactivated 
                                      ? 'There are no deactivated staff accounts at this time.'
                                      : 'No staff members have been added yet. Create the first staff account to get started.'}
                                  </p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          (showDeactivated ? deactivatedStaff : currentUsers).map((member) => (
                            <tr 
                              key={member.id} 
                              className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 group border-b border-slate-100"
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center">
                                    <span className="text-lg font-semibold text-green-800">
                                      {member.name[0].toUpperCase()}
                                    </span>
                                  </div>
                                  <div>
                                    <div className="font-semibold text-slate-900 text-sm">{member.name}</div>
                                    <div className="text-xs text-slate-500">{member.role}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-slate-700 text-sm font-medium">{member.email}</div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-blue-200">
                                  {member.department}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-purple-200">
                                  {member.position}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {member.group ? (
                                  <span className="bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-indigo-200">
                                    {member.group.name}
                                  </span>
                                ) : (
                                  <span className="text-xs text-gray-400 italic">No group</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                                  member.active 
                                    ? 'bg-green-100 text-green-800 border-green-200' 
                                    : 'bg-red-100 text-red-800 border-red-200'
                                }`}>
                                  {member.active ? (
                                    <>
                                      <CheckIcon className="w-4 h-4" />
                                      Active
                                    </>
                                  ) : (
                                    <>
                                      <XMarkIcon className="w-4 h-4" />
                                      Inactive
                                    </>
                                  )}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-2">
                                  {canEditStaff && (
                                    <button
                                      onClick={() => {
                                        const initialPermissions = member.module_permissions || {};
                                        const hasApiFormatKeys = Object.keys(initialPermissions).some(key => 
                                          key.includes('_') && (key.includes('Records') || key.includes('Management') || key === 'dashboard')
                                        );
                                        
                                        let uiPermissions;
                                        if (hasApiFormatKeys) {
                                          uiPermissions = mapApiToUiPermissions(initialPermissions);
                                        } else {
                                          uiPermissions = initialPermissions;
                                        }
                                        
                                        const normalizedPermissions = JSON.parse(JSON.stringify(defaultPermissions));
                                        
                                        Object.keys(defaultPermissions).forEach(uiKey => {
                                          const defaultPerm = defaultPermissions[uiKey];
                                          const existingPerm = uiPermissions[uiKey];
                                          
                                          if (defaultPerm.sub_permissions) {
                                            normalizedPermissions[uiKey] = {
                                              access: existingPerm?.access ?? false,
                                              sub_permissions: {}
                                            };
                                            
                                            Object.keys(defaultPerm.sub_permissions).forEach(subKey => {
                                              const defaultSubPerm = defaultPerm.sub_permissions[subKey];
                                              const existingSubPerm = existingPerm?.sub_permissions?.[subKey];
                                              
                                              if (typeof defaultSubPerm === 'object' && defaultSubPerm.sub_permissions) {
                                                normalizedPermissions[uiKey].sub_permissions[subKey] = {
                                                  access: existingSubPerm?.access ?? false,
                                                  sub_permissions: {}
                                                };
                                                
                                                Object.keys(defaultSubPerm.sub_permissions).forEach(nestedKey => {
                                                  const existingNestedValue = existingSubPerm?.sub_permissions?.[nestedKey];
                                                  const finalValue = existingNestedValue !== undefined ? Boolean(existingNestedValue) : false;
                                                  normalizedPermissions[uiKey].sub_permissions[subKey].sub_permissions[nestedKey] = finalValue;
                                                });
                                              } else {
                                                const finalSubValue = existingSubPerm !== undefined 
                                                  ? Boolean(existingSubPerm) 
                                                  : false;
                                                normalizedPermissions[uiKey].sub_permissions[subKey] = finalSubValue;
                                              }
                                            });
                                          } else {
                                            normalizedPermissions[uiKey] = {
                                              access: existingPerm?.access ?? false
                                            };
                                          }
                                        });
                                        
                                        setEditingStaff({
                                          ...member,
                                          permissions: normalizedPermissions,
                                          module_permissions: normalizedPermissions
                                        });
                                        setShowPermissionsModal(true);
                                      }}
                                      className="text-green-600 hover:text-green-800 cursor-pointer p-2 rounded-lg hover:bg-green-50 transition-all duration-300 transform hover:scale-110"
                                      title="Edit Permissions"
                                    >
                                      <PencilIcon className="w-5 h-5" />
                                    </button>
                                  )}
                                  
                                  {canViewStaff && (
                                    <button
                                      onClick={() => {
                                        setViewingStaff(member);
                                        setShowViewModal(true);
                                        setShowViewPassword(false);
                                        setPasswordViewRequest({ status: null, loading: false });
                                        fetchStaffCredentials(member.id);
                                      }}
                                      className="text-blue-600 hover:text-blue-800 cursor-pointer p-2 rounded-lg hover:bg-blue-50 transition-all duration-300 transform hover:scale-110"
                                      title="View Details"
                                    >
                                      <EyeIcon className="w-5 h-5" />
                                    </button>
                                  )}
                                  
                                  {canDisableStaff && (
                                    <>
                                      {showDeactivated ? (
                                        <button
                                          onClick={() => handleReactivate(member.id)}
                                          className="text-green-600 hover:text-green-800 cursor-pointer p-2 rounded-lg hover:bg-green-50 transition-all duration-300 transform hover:scale-110"
                                          title="Reactivate Staff"
                                        >
                                          <CheckIcon className="w-5 h-5" />
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => handleDeactivate(member.id)}
                                          className="text-red-600 hover:text-red-800 cursor-pointer p-2 rounded-lg hover:bg-red-50 transition-all duration-300 transform hover:scale-110"
                                          title="Deactivate Staff"
                                        >
                                          <XMarkIcon className="w-5 h-5" />
                                        </button>
                                      )}
                                    </>
                                  )}
                                  
                                  {!canEditStaff && !canViewStaff && !canDisableStaff && (
                                    <span className="text-xs text-gray-400 italic">No actions available</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                </>
              ) : (
                // Simple table for Admin and Resident roles
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                        <UserGroupIcon className="w-5 h-5" />
                        {selectedRole === 'admin' ? 'Administrators' : 'Residents'} ({currentCounts.total})
                      </h3>
                      <div className="flex gap-2">
                        <button
                          onClick={fetchAllUsers}
                          className="bg-blue-500/20 hover:bg-blue-500/30 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm border border-blue-500/30"
                        >
                          <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                          Refresh
                        </button>
                        <button
                          className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm border border-white/30"
                        >
                          <PlusIcon className="w-4 h-4" />
                          Create {selectedRole === 'admin' ? 'Admin' : 'Resident'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left font-bold text-gray-700 text-sm uppercase tracking-wider">Name</th>
                          <th className="px-6 py-4 text-left font-bold text-gray-700 text-sm uppercase tracking-wider">Email</th>
                          <th className="px-6 py-4 text-left font-bold text-gray-700 text-sm uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-left font-bold text-gray-700 text-sm uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {loading ? (
                          <tr>
                            <td colSpan="4" className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center gap-4">
                                <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-gray-600">Loading users...</p>
                              </div>
                            </td>
                          </tr>
                        ) : currentUsers.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center gap-4">
                                <UserGroupIcon className="w-16 h-16 text-gray-300" />
                                <p className="text-gray-600 font-semibold">No {selectedRole === 'admin' ? 'administrators' : 'residents'} found</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          currentUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold">
                                    {user.name?.charAt(0).toUpperCase() || 'U'}
                                  </div>
                                  <span className="font-medium text-gray-900">{user.name || user.full_name || 'N/A'}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-gray-700">{user.email || 'N/A'}</td>
                              <td className="px-6 py-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  user.active !== false && user.status !== 'disabled'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {user.active !== false && user.status !== 'disabled' ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2">
                                  {selectedRole === 'resident' && (
                                    <button 
                                      onClick={() => {
                                        setViewingResident(user);
                                        setShowResidentViewModal(true);
                                        setShowResidentPassword(false);
                                        // Use user.id - the endpoint will find resident by user_id if needed
                                        fetchResidentCredentials(user.id);
                                      }}
                                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                                      title="View Credentials"
                                    >
                                      <EyeIcon className="w-5 h-5" />
                                    </button>
                                  )}
                                  <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors" title="Edit">
                                    <PencilIcon className="w-5 h-5" />
                                  </button>
                                  <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                                    <XMarkIcon className="w-5 h-5" />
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
              )}
            </>
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-24 right-6 z-50 max-w-md rounded-xl shadow-2xl border-2 p-4 transition-all duration-500 transform ${
          toastMessage ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        } ${
          toastMessage.type === 'success'
            ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 text-green-800'
            : toastMessage.type === 'loading'
            ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 text-blue-800'
            : 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {toastMessage.type === 'success' && <CheckIcon className="w-5 h-5 text-green-600" />}
              {toastMessage.type === 'loading' && <ArrowPathIcon className="w-5 h-5 text-blue-600 animate-spin" />}
              {toastMessage.type === 'error' && <ExclamationCircleIcon className="w-5 h-5 text-red-600" />}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm">{toastMessage.message}</div>
            </div>
            {toastMessage.type !== 'loading' && (
              <button
                onClick={() => setToastMessage(null)}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Edit Permissions Modal */}
      {showPermissionsModal && editingStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl transform transition-all max-h-[90vh] overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Edit Module Permissions</h2>
                    <p className="mt-1 text-sm text-gray-500">Editing permissions for {editingStaff.name}</p>
                  </div>
                  <button
                    onClick={() => setShowPermissionsModal(false)}
                    className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 rounded-full p-1"
                  >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 max-h-[calc(90vh-120px)] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(defaultPermissions).map(([moduleKey, moduleConfig]) => {
                  const hasSubPermissions = moduleConfig.sub_permissions;
                  const currentPermission = editingStaff.module_permissions?.[moduleKey] || { access: false };
                  
                  return (
                    <div key={moduleKey} className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-green-300 transition-all duration-200 shadow-sm hover:shadow-md">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {moduleKey.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 capitalize">
                              {moduleKey.replace(/_/g, ' ')}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {hasSubPermissions ? 'Multiple sections' : 'Single module'}
                            </p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(currentPermission.access)}
                            onChange={(e) => {
                              const newAccess = e.target.checked;
                              setEditingStaff(prev => ({
                                ...prev,
                                module_permissions: {
                                  ...(prev.module_permissions || {}),
                                  [moduleKey]: {
                                    ...currentPermission,
                                    access: newAccess,
                                    sub_permissions: hasSubPermissions ? 
                                      Object.keys(moduleConfig.sub_permissions).reduce((acc, subKey) => {
                                        const subDefault = moduleConfig.sub_permissions[subKey];
                                        if (typeof subDefault === 'object' && subDefault !== null && subDefault.sub_permissions) {
                                          acc[subKey] = {
                                            access: newAccess,
                                            sub_permissions: Object.keys(subDefault.sub_permissions).reduce((nestedAcc, nestedKey) => {
                                              nestedAcc[nestedKey] = newAccess;
                                              return nestedAcc;
                                            }, {})
                                          };
                                        } else {
                                          acc[subKey] = newAccess;
                                        }
                                        return acc;
                                      }, {}) : undefined
                                  }
                                }
                              }));
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                      </div>

                      {hasSubPermissions && currentPermission.access && (
                        <div className="space-y-3 mt-4 pt-4 border-t border-gray-100">
                          <h4 className="text-sm font-medium text-gray-700 mb-3">Sub-sections:</h4>
                          {Object.entries(moduleConfig.sub_permissions).map(([subKey, subDefault]) => {
                            const currentModulePerm = editingStaff.module_permissions?.[moduleKey];
                            const subPermission = currentModulePerm?.sub_permissions?.[subKey];
                            const subLabel = subKey.replace(/_/g, ' ');
                            const hasNestedSubPermissions = typeof subDefault === 'object' && subDefault !== null && subDefault.sub_permissions;
                            const checkedValue = hasNestedSubPermissions 
                              ? Boolean(currentModulePerm?.sub_permissions?.[subKey]?.access) 
                              : Boolean(currentModulePerm?.sub_permissions?.[subKey]);
                            
                            return (
                              <div key={subKey} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-gray-700 capitalize">{subLabel}</span>
                                  </div>
                                  <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={checkedValue}
                                      onChange={(e) => {
                                        const newValue = e.target.checked;
                                        setEditingStaff(prev => {
                                          const prevModulePerm = prev.module_permissions?.[moduleKey] || { access: false, sub_permissions: {} };
                                          
                                          if (hasNestedSubPermissions) {
                                            const updatedNested = Object.keys(subDefault.sub_permissions).reduce((acc, nestedKey) => {
                                              acc[nestedKey] = newValue;
                                              return acc;
                                            }, {});
                                            
                                            return {
                                              ...prev,
                                              module_permissions: {
                                                ...(prev.module_permissions || {}),
                                                [moduleKey]: {
                                                  ...prevModulePerm,
                                                  access: newValue ? true : prevModulePerm.access,
                                                  sub_permissions: {
                                                    ...(prevModulePerm.sub_permissions || {}),
                                                    [subKey]: {
                                                      access: newValue,
                                                      sub_permissions: updatedNested
                                                    }
                                                  }
                                                }
                                              }
                                            };
                                          } else {
                                            const updatedModuleAccess = newValue ? true : prevModulePerm.access;
                                            
                                            return {
                                              ...prev,
                                              module_permissions: {
                                                ...(prev.module_permissions || {}),
                                                [moduleKey]: {
                                                  ...prevModulePerm,
                                                  access: updatedModuleAccess,
                                                  sub_permissions: {
                                                    ...(prevModulePerm.sub_permissions || {}),
                                                    [subKey]: newValue
                                                  }
                                                }
                                              }
                                            };
                                          }
                                        });
                                      }}
                                      className="sr-only peer"
                                    />
                                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                                  </label>
                                </div>
                                
                                {hasNestedSubPermissions && (
                                  <div className="ml-6 mt-3 space-y-2 pt-3 border-t border-gray-200">
                                    {Object.entries(subDefault.sub_permissions).map(([nestedKey, nestedDefault]) => {
                                      const currentModulePerm = editingStaff.module_permissions?.[moduleKey];
                                      const currentSubPerm = currentModulePerm?.sub_permissions?.[subKey];
                                      const nestedPermission = currentSubPerm?.sub_permissions?.[nestedKey] ?? false;
                                      const nestedLabel = nestedKey.replace(/_/g, ' ');
                                      
                                      return (
                                        <div key={nestedKey} className="flex items-center justify-between p-2 bg-white rounded-md">
                                          <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                                            <span className="text-xs text-gray-600 capitalize">{nestedLabel}</span>
                                          </div>
                                          <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                              type="checkbox"
                                              checked={Boolean(nestedPermission)}
                                              onChange={(e) => {
                                                const newValue = e.target.checked;
                                                setEditingStaff(prev => {
                                                  const prevModulePerm = prev.module_permissions?.[moduleKey] || { access: false, sub_permissions: {} };
                                                  const prevSubPerm = prevModulePerm.sub_permissions?.[subKey] || {};
                                                  const prevNested = (typeof prevSubPerm === 'object' && prevSubPerm !== null && prevSubPerm.sub_permissions) 
                                                    ? prevSubPerm.sub_permissions 
                                                    : {};
                                                  
                                                  const updatedNested = {};
                                                  Object.keys(subDefault.sub_permissions).forEach(key => {
                                                    if (key === nestedKey) {
                                                      updatedNested[key] = newValue;
                                                    } else {
                                                      updatedNested[key] = prevNested[key] !== undefined ? prevNested[key] : false;
                                                    }
                                                  });
                                                  
                                                  const hasAnyNestedTrue = Object.values(updatedNested).some(v => v === true);
                                                  const subAccess = newValue ? true : (hasAnyNestedTrue ? (prevSubPerm.access ?? false) : false);
                                                  
                                                  const updatedPermission = {
                                                    ...prevModulePerm,
                                                    sub_permissions: {
                                                      ...(prevModulePerm.sub_permissions || {}),
                                                      [subKey]: {
                                                        ...(typeof prevSubPerm === 'object' && prevSubPerm !== null ? prevSubPerm : {}),
                                                        access: subAccess,
                                                        sub_permissions: updatedNested
                                                      }
                                                    }
                                                  };
                                                  
                                                  if (newValue) {
                                                    updatedPermission.access = true;
                                                  }
                                                  
                                                  return {
                                                    ...prev,
                                                    module_permissions: {
                                                      ...(prev.module_permissions || {}),
                                                      [moduleKey]: updatedPermission
                                                    }
                                                  };
                                                });
                                              }}
                                              className="sr-only peer"
                                            />
                                            <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-green-500"></div>
                                          </label>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowPermissionsModal(false)}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdatePermissions}
                  className="px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Staff Modal - This is a large modal, I'll add a simplified version */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-green-600 to-green-700 px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-white">Create Staff Account</h2>
                  <p className="mt-2 text-green-100">Add a new staff member to the system</p>
                </div>
                <button
                  onClick={() => setShowStaffModal(false)}
                  className="text-green-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-green-300 focus:ring-offset-2 rounded-full p-2 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6">
              <form onSubmit={(e) => { e.preventDefault(); setShowConfirmModal(true); }} className="space-y-6">
                {/* Search Resident Section */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <MagnifyingGlassIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">Search Resident</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Search for an existing resident to auto-fill their information</p>
                  <div className="relative">
                    <input
                      type="text"
                      name="searchQuery"
                      value={formData.searchQuery}
                      onChange={handleInputChange}
                      placeholder="Search resident by name or ID..."
                      className="w-full rounded-xl border-gray-300 pl-4 pr-12 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 shadow-sm"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                      {isSearching ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500" />
                      ) : (
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Search Results */}
                  {searchResults.length > 0 && (
                    <div className="mt-4">
                      <div className="bg-white shadow-lg rounded-xl divide-y divide-gray-100 max-h-48 overflow-y-auto">
                        {searchResults.map((resident) => (
                          <button
                            key={resident.id}
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                selectedResident: resident.id,
                                name: resident.name,
                                address: resident.address || '',
                                contactNumber: resident.contact_number ? `+63${resident.contact_number}` : '',
                                gender: resident.gender || '',
                                birthdate: resident.birthdate || '',
                                civilStatus: resident.civil_status || ''
                              }));
                              setSearchResults([]);
                              toast.success('Resident information auto-filled!');
                            }}
                            className="w-full px-6 py-4 flex items-center hover:bg-green-50 transition-colors text-left group"
                          >
                            <div className="flex-shrink-0">
                              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center group-hover:from-green-200 group-hover:to-green-300 transition-colors">
                                <span className="text-lg font-semibold text-green-800">
                                  {resident.name[0].toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4 flex-1">
                              <p className="text-base font-medium text-gray-900">{resident.name}</p>
                              <p className="text-sm text-gray-500">ID: {resident.resident_id}</p>
                            </div>
                            <div className="flex-shrink-0">
                              <CheckIcon className="h-5 w-5 text-green-500" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Enter full name"
                    />
                    {formErrors.name && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Enter email address"
                    />
                    {formErrors.email && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`w-full rounded-xl border px-4 py-3 pr-12 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                          ${formErrors.password ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                        placeholder="Enter password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-4"
                      >
                        {showPassword ? (
                          <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    {formData.password && (
                      <div className="mt-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <div
                              key={level}
                              className={`h-2 flex-1 rounded-full transition-colors ${
                                level <= passwordStrength
                                  ? passwordStrength <= 2
                                    ? 'bg-red-400'
                                    : passwordStrength <= 3
                                    ? 'bg-yellow-400'
                                    : 'bg-green-400'
                                  : 'bg-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={generateRandomPassword}
                      className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Generate random password
                    </button>
                    {formErrors.password && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.department ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Enter department"
                    />
                    {formErrors.department && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.department}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Position</label>
                    <select
                      name="position"
                      value={formData.position}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.position ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                    >
                      <option value="">Select Position</option>
                      <option value="treasurer">Treasurer</option>
                      <option value="command_center">Command Center</option>
                      <option value="social_service">Social Service</option>
                      <option value="staff">General Staff</option>
                    </select>
                    {formErrors.position && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.position}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Number</label>
                    <input
                      type="text"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      placeholder="Enter your 10-digit number"
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.contactNumber ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                    />
                    {formErrors.contactNumber && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.contactNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Birth Date</label>
                    <input
                      type="date"
                      name="birthdate"
                      value={formData.birthdate}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.birthdate ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                    />
                    {formErrors.birthdate && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.birthdate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.gender ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {formErrors.gender && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.gender}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Civil Status</label>
                    <select
                      name="civilStatus"
                      value={formData.civilStatus}
                      onChange={handleInputChange}
                      className={`w-full rounded-xl border px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors
                        ${formErrors.civilStatus ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                    >
                      <option value="">Select Civil Status</option>
                      <option value="single">Single</option>
                      <option value="married">Married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                    </select>
                    {formErrors.civilStatus && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <XMarkIcon className="h-4 w-4" />
                        {formErrors.civilStatus}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 shadow-sm transition-colors resize-none"
                      placeholder="Enter complete address"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowStaffModal(false)}
                    className="px-6 py-3 text-sm font-semibold text-gray-700 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-green-700 rounded-xl hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all transform hover:scale-105 shadow-lg"
                  >
                    Create Staff Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Confirm Staff Account Creation</h3>
              <p className="text-gray-600 mb-6">Are you sure you want to create this staff account for <strong>{formData.name}</strong>?</p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmSubmit}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Permissions Updated Successfully!</h3>
              <p className="text-gray-600 mb-6">
                The permissions for <strong>{successStaffName}</strong> have been updated successfully.
              </p>
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setSuccessStaffName('');
                }}
                className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Verification Modal */}
      {showVerificationModal && verificationData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
                  <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Verify Staff Email
                </h3>
                <p className="text-sm text-gray-600">
                  A verification code has been sent to <strong>{verificationData.email}</strong>
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Please enter the 6-digit code to complete the staff account setup for <strong>{verificationData.staffName}</strong>
                </p>
              </div>
              
              <EmailVerification
                email={verificationData.email}
                userId={verificationData.userId}
                onVerify={handleVerificationSuccess}
                onBack={handleVerificationClose}
                title="Staff Email Verification"
                subtitle="Enter the verification code sent to the staff member's email"
                showBackButton={true}
                backButtonText="Close"
                verifyButtonText="Verify Staff Account"
                resendButtonText="Resend Code"
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* View Staff Details Modal */}
      {showViewModal && viewingStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl transform transition-all max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
                    <span className="text-2xl font-bold text-white">
                      {viewingStaff.name?.[0]?.toUpperCase() || 'S'}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white">Staff Member Details</h2>
                    <p className="mt-1 text-blue-100">View complete information for {viewingStaff.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setViewingStaff(null);
                    setShowViewPassword(false);
                    setStaffCredentials({ email: null, password: null, loading: false });
                    setPasswordViewRequest({ status: null, loading: false });
                  }}
                  className="text-white/80 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-blue-600 rounded-full p-2 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6 max-h-[calc(90vh-120px)] overflow-y-auto">
              {/* Account Credentials Section */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border-2 border-amber-200 mb-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <ShieldCheckIcon className="w-5 h-5 text-amber-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Account Credentials</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Email Address</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white rounded-lg border border-gray-300 px-4 py-3">
                        {staffCredentials.loading ? (
                          <div className="flex items-center gap-2">
                            <ArrowPathIcon className="w-4 h-4 animate-spin text-gray-400" />
                            <p className="text-sm text-gray-500">Loading...</p>
                          </div>
                        ) : (
                          <p className="text-base font-semibold text-gray-900 break-all">
                            {staffCredentials.email || viewingStaff.email || 'N/A'}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const email = staffCredentials.email || viewingStaff.email || '';
                          navigator.clipboard.writeText(email);
                          toast.success('Email copied to clipboard!');
                        }}
                        className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg transition-colors text-sm font-medium"
                        title="Copy Email"
                        disabled={staffCredentials.loading}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Password</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white rounded-lg border border-gray-300 px-4 py-3 relative">
                        {staffCredentials.loading ? (
                          <div className="flex items-center gap-2">
                            <ArrowPathIcon className="w-4 h-4 animate-spin text-gray-400" />
                            <p className="text-sm text-gray-500">Loading...</p>
                          </div>
                        ) : staffCredentials.password ? (
                          <div className="flex items-center gap-2">
                            <p className={`text-base font-mono ${showViewPassword ? 'text-gray-900' : 'text-gray-400'}`}>
                              {showViewPassword ? staffCredentials.password : '••••••••••••'}
                            </p>
                          </div>
                        ) : staffCredentials.requiresPermission ? (
                          <div className="flex flex-col gap-2">
                            <p className="text-base text-amber-600 font-medium">
                              {staffCredentials.hasPendingRequest 
                                ? '⏳ Permission request pending staff approval'
                                : '🔒 Permission required to view password'}
                            </p>
                            {passwordViewRequest.status === 'pending' && (
                              <p className="text-xs text-gray-500">
                                Waiting for staff member to respond via email...
                              </p>
                            )}
                            {passwordViewRequest.status === 'denied' && (
                              <p className="text-xs text-red-500">
                                Permission was denied by staff member.
                                {passwordViewRequest.staffResponse && ` Reason: ${passwordViewRequest.staffResponse}`}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-base text-gray-500 italic">
                            {staffCredentials.passwordEncrypted 
                              ? 'Password is encrypted (cannot be displayed)' 
                              : 'Password not available'}
                          </p>
                        )}
                      </div>
                      {staffCredentials.loading ? null : staffCredentials.password ? (
                        <button
                          type="button"
                          onClick={() => setShowViewPassword(!showViewPassword)}
                          className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
                          title={showViewPassword ? "Hide Password" : "Show Password"}
                        >
                          {showViewPassword ? (
                            <>
                              <EyeSlashIcon className="w-4 h-4" />
                              Hide
                            </>
                          ) : (
                            <>
                              <EyeIcon className="w-4 h-4" />
                              Show
                            </>
                          )}
                        </button>
                      ) : staffCredentials.requiresPermission && !staffCredentials.hasPendingRequest ? (
                        <button
                          type="button"
                          onClick={() => requestPasswordView(viewingStaff.id)}
                          disabled={passwordViewRequest.loading}
                          className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Request Permission to View Password"
                        >
                          {passwordViewRequest.loading ? (
                            <>
                              <ArrowPathIcon className="w-4 h-4 animate-spin" />
                              Requesting...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                              Request Permission
                            </>
                          )}
                        </button>
                      ) : staffCredentials.requiresPermission && staffCredentials.hasPendingRequest ? (
                        <button
                          type="button"
                          onClick={() => {
                            checkPasswordViewStatus(viewingStaff.id);
                            fetchStaffCredentials(viewingStaff.id);
                          }}
                          className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
                          title="Refresh Status"
                        >
                          <ArrowPathIcon className="w-4 h-4" />
                          Refresh
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            toast.info('Password reset functionality can be added here');
                          }}
                          className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors text-sm font-medium"
                          title="Reset Password"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    {staffCredentials.password && !staffCredentials.loading ? (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(staffCredentials.password);
                          toast.success('Password copied to clipboard!');
                        }}
                        className="mt-2 text-xs text-amber-600 hover:text-amber-700 font-medium"
                      >
                        Copy Password
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information Section */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Full Name</label>
                      <p className="mt-1 text-base font-semibold text-gray-900">{viewingStaff.name || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Contact Number</label>
                      <p className="mt-1 text-base text-gray-900">
                        {viewingStaff.contact_number || viewingStaff.contactNumber || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Gender</label>
                      <p className="mt-1 text-base text-gray-900 capitalize">
                        {viewingStaff.gender || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Birth Date</label>
                      <p className="mt-1 text-base text-gray-900">
                        {viewingStaff.birthdate 
                          ? new Date(viewingStaff.birthdate).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })
                          : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Civil Status</label>
                      <p className="mt-1 text-base text-gray-900 capitalize">
                        {viewingStaff.civil_status || viewingStaff.civilStatus || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Address</label>
                      <p className="mt-1 text-base text-gray-900">
                        {viewingStaff.address || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional Information Section */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <UserGroupIcon className="w-5 h-5 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">Professional Information</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Department</label>
                      <p className="mt-1">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                          {viewingStaff.department || 'N/A'}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Position</label>
                      <p className="mt-1">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-purple-100 text-purple-700 border border-purple-200">
                          {viewingStaff.position || 'N/A'}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Role</label>
                      <p className="mt-1">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-gray-100 text-gray-700 border border-gray-200 capitalize">
                          {viewingStaff.role || 'Staff'}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <p className="mt-1">
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold border ${
                          viewingStaff.active !== false && viewingStaff.status !== 'disabled'
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : 'bg-red-100 text-red-800 border-red-200'
                        }`}>
                          {viewingStaff.active !== false && viewingStaff.status !== 'disabled' ? (
                            <>
                              <CheckIcon className="w-4 h-4" />
                              Active
                            </>
                          ) : (
                            <>
                              <XMarkIcon className="w-4 h-4" />
                              Inactive
                            </>
                          )}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Account Created</label>
                      <p className="mt-1 text-base text-gray-900">
                        {viewingStaff.created_at 
                          ? new Date(viewingStaff.created_at).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : 'N/A'}
                      </p>
                    </div>
                    {viewingStaff.updated_at && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Last Updated</label>
                        <p className="mt-1 text-base text-gray-900">
                          {new Date(viewingStaff.updated_at).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Permissions Section - Full Width */}
                <div className="md:col-span-2 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <ShieldCheckIcon className="w-5 h-5 text-purple-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">Module Permissions</h3>
                  </div>
                  {viewingStaff.module_permissions ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                      {Object.entries(viewingStaff.module_permissions).map(([moduleKey, modulePerm]) => {
                        const hasAccess = typeof modulePerm === 'object' && modulePerm !== null 
                          ? modulePerm.access 
                          : modulePerm;
                        const hasSubPermissions = typeof modulePerm === 'object' && modulePerm !== null && modulePerm.sub_permissions;
                        
                        return (
                          <div 
                            key={moduleKey} 
                            className={`p-4 rounded-lg border-2 ${
                              hasAccess 
                                ? 'bg-white border-green-300 shadow-sm' 
                                : 'bg-gray-50 border-gray-200'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-semibold text-gray-900 capitalize">
                                {moduleKey.replace(/_/g, ' ')}
                              </span>
                              {hasAccess ? (
                                <CheckIcon className="w-5 h-5 text-green-600" />
                              ) : (
                                <XMarkIcon className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                            {hasSubPermissions && hasAccess && (
                              <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                                {Object.entries(modulePerm.sub_permissions).map(([subKey, subPerm]) => {
                                  const subAccess = typeof subPerm === 'object' && subPerm !== null 
                                    ? subPerm.access 
                                    : subPerm;
                                  return (
                                    <div key={subKey} className="flex items-center justify-between text-xs">
                                      <span className="text-gray-600 capitalize">
                                        {subKey.replace(/_/g, ' ')}
                                      </span>
                                      {subAccess ? (
                                        <CheckIcon className="w-4 h-4 text-green-500" />
                                      ) : (
                                        <XMarkIcon className="w-4 h-4 text-gray-300" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mt-2">No permissions data available</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowViewModal(false);
                    setViewingStaff(null);
                    setShowViewPassword(false);
                    setStaffCredentials({ email: null, password: null, loading: false });
                  }}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Close
                </button>
                {canEditStaff && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowViewModal(false);
                      setShowViewPassword(false);
                      setStaffCredentials({ email: null, password: null, loading: false });
                      const initialPermissions = viewingStaff.module_permissions || {};
                      const hasApiFormatKeys = Object.keys(initialPermissions).some(key => 
                        key.includes('_') && (key.includes('Records') || key.includes('Management') || key === 'dashboard')
                      );
                      
                      let uiPermissions;
                      if (hasApiFormatKeys) {
                        uiPermissions = mapApiToUiPermissions(initialPermissions);
                      } else {
                        uiPermissions = initialPermissions;
                      }
                      
                      const normalizedPermissions = JSON.parse(JSON.stringify(defaultPermissions));
                      
                      Object.keys(defaultPermissions).forEach(uiKey => {
                        const defaultPerm = defaultPermissions[uiKey];
                        const existingPerm = uiPermissions[uiKey];
                        
                        if (defaultPerm.sub_permissions) {
                          normalizedPermissions[uiKey] = {
                            access: existingPerm?.access ?? false,
                            sub_permissions: {}
                          };
                          
                          Object.keys(defaultPerm.sub_permissions).forEach(subKey => {
                            const defaultSubPerm = defaultPerm.sub_permissions[subKey];
                            const existingSubPerm = existingPerm?.sub_permissions?.[subKey];
                            
                            if (typeof defaultSubPerm === 'object' && defaultSubPerm.sub_permissions) {
                              normalizedPermissions[uiKey].sub_permissions[subKey] = {
                                access: existingSubPerm?.access ?? false,
                                sub_permissions: {}
                              };
                              
                              Object.keys(defaultSubPerm.sub_permissions).forEach(nestedKey => {
                                const existingNestedValue = existingSubPerm?.sub_permissions?.[nestedKey];
                                const finalValue = existingNestedValue !== undefined ? Boolean(existingNestedValue) : false;
                                normalizedPermissions[uiKey].sub_permissions[subKey].sub_permissions[nestedKey] = finalValue;
                              });
                            } else {
                              const finalSubValue = existingSubPerm !== undefined 
                                ? Boolean(existingSubPerm) 
                                : false;
                              normalizedPermissions[uiKey].sub_permissions[subKey] = finalSubValue;
                            }
                          });
                        } else {
                          normalizedPermissions[uiKey] = {
                            access: existingPerm?.access ?? false
                          };
                        }
                      });
                      
                      setEditingStaff({
                        ...viewingStaff,
                        permissions: normalizedPermissions,
                        module_permissions: normalizedPermissions
                      });
                      setShowPermissionsModal(true);
                    }}
                    className="px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                  >
                    Edit Permissions
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resident Credentials View Modal - Only shows Account Credentials */}
      {showResidentViewModal && viewingResident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
                    <span className="text-2xl font-bold text-white">
                      {viewingResident.name?.[0]?.toUpperCase() || 'R'}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white">Resident Account Credentials</h2>
                    <p className="mt-1 text-green-100">View credentials for {viewingResident.name || viewingResident.full_name || 'Resident'}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowResidentViewModal(false);
                    setViewingResident(null);
                    setShowResidentPassword(false);
                    setResidentCredentials({ email: null, password: null, loading: false });
                    setResidentPasswordViewRequest({ status: null, loading: false });
                  }}
                  className="text-white/80 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-green-600 rounded-full p-2 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6 max-h-[calc(90vh-120px)] overflow-y-auto">
              {/* Account Credentials Section */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border-2 border-amber-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <ShieldCheckIcon className="w-5 h-5 text-amber-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Account Credentials</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Email Address</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white rounded-lg border border-gray-300 px-4 py-3">
                        {residentCredentials.loading ? (
                          <div className="flex items-center gap-2">
                            <ArrowPathIcon className="w-4 h-4 animate-spin text-gray-400" />
                            <p className="text-sm text-gray-500">Loading...</p>
                          </div>
                        ) : (
                          <p className="text-base font-semibold text-gray-900 break-all">
                            {residentCredentials.email || viewingResident.email || 'N/A'}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const email = residentCredentials.email || viewingResident.email || '';
                          navigator.clipboard.writeText(email);
                          toast.success('Email copied to clipboard!');
                        }}
                        className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg transition-colors text-sm font-medium"
                        title="Copy Email"
                        disabled={residentCredentials.loading}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">Password</label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white rounded-lg border border-gray-300 px-4 py-3 relative">
                        {residentCredentials.loading ? (
                          <div className="flex items-center gap-2">
                            <ArrowPathIcon className="w-4 h-4 animate-spin text-gray-400" />
                            <p className="text-sm text-gray-500">Loading...</p>
                          </div>
                        ) : residentCredentials.password ? (
                          <div className="flex items-center gap-2">
                            <p className={`text-base font-mono ${showResidentPassword ? 'text-gray-900' : 'text-gray-400'}`}>
                              {showResidentPassword ? residentCredentials.password : '••••••••••••'}
                            </p>
                          </div>
                        ) : residentCredentials.requiresPermission ? (
                          <div className="flex flex-col gap-2">
                            <p className="text-base text-amber-600 font-medium">
                              {residentCredentials.hasPendingRequest 
                                ? '⏳ Permission request pending resident approval'
                                : '🔒 Permission required to view password'}
                            </p>
                            {residentPasswordViewRequest.status === 'pending' && (
                              <p className="text-xs text-gray-500">
                                Waiting for resident to respond via email...
                              </p>
                            )}
                            {residentPasswordViewRequest.status === 'denied' && (
                              <p className="text-xs text-red-500">
                                Permission was denied by resident.
                                {residentPasswordViewRequest.accountResponse && ` Reason: ${residentPasswordViewRequest.accountResponse}`}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-base text-gray-500 italic">
                            {residentCredentials.passwordEncrypted 
                              ? 'Password is encrypted (cannot be displayed)' 
                              : 'Password not available'}
                          </p>
                        )}
                      </div>
                      {residentCredentials.loading ? null : residentCredentials.password ? (
                        <button
                          type="button"
                          onClick={() => setShowResidentPassword(!showResidentPassword)}
                          className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
                          title={showResidentPassword ? "Hide Password" : "Show Password"}
                        >
                          {showResidentPassword ? (
                            <>
                              <EyeSlashIcon className="w-4 h-4" />
                              Hide
                            </>
                          ) : (
                            <>
                              <EyeIcon className="w-4 h-4" />
                              Show
                            </>
                          )}
                        </button>
                      ) : residentCredentials.requiresPermission && !residentCredentials.hasPendingRequest ? (
                        <button
                          type="button"
                          onClick={() => requestResidentPasswordView(viewingResident.id)}
                          disabled={residentPasswordViewRequest.loading}
                          className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Request Permission to View Password"
                        >
                          {residentPasswordViewRequest.loading ? (
                            <>
                              <ArrowPathIcon className="w-4 h-4 animate-spin" />
                              Requesting...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                              Request Permission
                            </>
                          )}
                        </button>
                      ) : residentCredentials.requiresPermission && residentCredentials.hasPendingRequest ? (
                        <button
                          type="button"
                          onClick={() => {
                            checkResidentPasswordViewStatus(viewingResident.id);
                            fetchResidentCredentials(viewingResident.id);
                          }}
                          className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium flex items-center gap-2"
                          title="Refresh Status"
                        >
                          <ArrowPathIcon className="w-4 h-4" />
                          Refresh
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            toast.info('Password reset functionality can be added here');
                          }}
                          className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors text-sm font-medium"
                          title="Reset Password"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    {residentCredentials.password && !residentCredentials.loading ? (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(residentCredentials.password);
                          toast.success('Password copied to clipboard!');
                        }}
                        className="mt-2 text-xs text-amber-600 hover:text-amber-700 font-medium"
                      >
                        Copy Password
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowResidentViewModal(false);
                    setViewingResident(null);
                    setShowResidentPassword(false);
                    setResidentCredentials({ email: null, password: null, loading: false });
                    setResidentPasswordViewRequest({ status: null, loading: false });
                  }}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Staff Group Modal */}
      {showGroupsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl transform transition-all max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-white">Create Staff Group</h2>
                  <p className="mt-2 text-purple-100">Create a group with shared permissions for staff members</p>
                </div>
                <button
                  onClick={() => {
                    setShowGroupsModal(false);
                    setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
                    setSelectedStaffForGroup([]);
                    setCreateGroupStaffSearch('');
                  }}
                  className="text-purple-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:ring-offset-2 focus:ring-offset-purple-600 rounded-full p-2 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6 max-h-[calc(90vh-180px)] overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Group Name *</label>
                  <input
                    type="text"
                    value={groupFormData.name}
                    onChange={(e) => setGroupFormData({ ...groupFormData, name: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 shadow-sm"
                    placeholder="e.g., Finance Team, HR Department"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    value={groupFormData.description}
                    onChange={(e) => setGroupFormData({ ...groupFormData, description: e.target.value })}
                    rows="3"
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 shadow-sm resize-none"
                    placeholder="Optional description for this group"
                  />
                </div>

                {/* Staff Selection Section */}
                <div className="border-t border-gray-200 pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Select Staff Members</label>
                      <p className="text-xs text-gray-500">Choose staff members to assign to this group (optional)</p>
                      {selectedStaffForGroup.length > 0 && (
                        <p className="text-xs text-purple-600 mt-1 font-medium">
                          ✓ Selected staff will receive the group's permissions automatically
                        </p>
                      )}
                    </div>
                    {selectedStaffForGroup.length > 0 && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                        {selectedStaffForGroup.length} selected
                      </span>
                    )}
                  </div>

                  {/* Search Input */}
                  <div className="mb-4">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={createGroupStaffSearch}
                        onChange={(e) => setCreateGroupStaffSearch(e.target.value)}
                        placeholder="Search staff by name, email, department, or position..."
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 placeholder-gray-500 shadow-sm"
                      />
                      {createGroupStaffSearch && (
                        <button
                          onClick={() => setCreateGroupStaffSearch('')}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        >
                          <XMarkIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Staff List */}
                  <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-xl bg-gray-50">
                    {(() => {
                      // Filter staff based on search query
                      const filteredStaff = users.staff.filter((staff) => {
                        if (!createGroupStaffSearch.trim()) return true;
                        const query = createGroupStaffSearch.toLowerCase();
                        return (
                          staff.name?.toLowerCase().includes(query) ||
                          staff.email?.toLowerCase().includes(query) ||
                          staff.department?.toLowerCase().includes(query) ||
                          staff.position?.toLowerCase().includes(query)
                        );
                      });

                      if (filteredStaff.length === 0) {
                        return (
                          <div className="text-center py-8">
                            <p className="text-gray-500 text-sm">
                              {createGroupStaffSearch 
                                ? `No staff members found matching "${createGroupStaffSearch}"`
                                : 'No staff members available.'}
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="p-2 space-y-2">
                          {filteredStaff.map((staff) => {
                            const isSelected = selectedStaffForGroup.includes(staff.id);
                            const isInOtherGroup = staff.staff_group_id && staff.staff_group_id !== null;
                            
                            return (
                              <div
                                key={staff.id}
                                onClick={() => {
                                  if (isInOtherGroup && !isSelected) {
                                    toast.warning(`${staff.name} is already in another group. Remove them from that group first.`);
                                    return;
                                  }
                                  if (isSelected) {
                                    setSelectedStaffForGroup(selectedStaffForGroup.filter(id => id !== staff.id));
                                  } else {
                                    setSelectedStaffForGroup([...selectedStaffForGroup, staff.id]);
                                  }
                                }}
                                className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-purple-50 border-purple-300 shadow-sm'
                                    : 'bg-white border-gray-200 hover:border-purple-200 hover:bg-purple-50/50'
                                } ${isInOtherGroup && !isSelected ? 'opacity-60' : ''}`}
                              >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                  isSelected ? 'bg-purple-600' : 'bg-gray-200'
                                }`}>
                                  {isSelected ? (
                                    <CheckIcon className="w-5 h-5 text-white" />
                                  ) : (
                                    <span className="text-sm font-semibold text-gray-600">
                                      {staff.name[0].toUpperCase()}
                                    </span>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-gray-900 truncate">{staff.name}</div>
                                  <div className="text-xs text-gray-500 truncate">{staff.email}</div>
                                  <div className="flex items-center gap-2 mt-1">
                                    {staff.department && (
                                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                        {staff.department}
                                      </span>
                                    )}
                                    {staff.position && (
                                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                                        {staff.position}
                                      </span>
                                    )}
                                    {isInOtherGroup && (
                                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                                        In another group
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6 mt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowGroupsModal(false);
                    setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
                    setSelectedStaffForGroup([]);
                    setCreateGroupStaffSearch('');
                  }}
                  className="px-6 py-2 text-sm font-semibold text-gray-700 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowGroupsModal(false);
                    const uiPermissions = mapApiToUiPermissions({});
                    setGroupFormData({ ...groupFormData, permissions: uiPermissions });
                    setShowGroupPermissionsModal(true);
                  }}
                  className="px-6 py-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg"
                >
                  Next: Set Permissions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Group Permissions Modal */}
      {showGroupPermissionsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl transform transition-all max-h-[90vh] overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {editingGroup ? 'Edit Group Permissions' : 'Set Group Permissions'}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {editingGroup 
                        ? `Editing permissions for "${editingGroup.name}". Changes will apply to all staff in this group.`
                        : `Set permissions for "${groupFormData.name}". All staff assigned to this group will inherit these permissions.`}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowGroupPermissionsModal(false);
                      setEditingGroup(null);
                      setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
                    }}
                    className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 rounded-full p-1"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 max-h-[calc(90vh-120px)] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(defaultPermissions).map(([moduleKey, moduleConfig]) => {
                  const hasSubPermissions = moduleConfig.sub_permissions;
                  const currentPermission = groupFormData.permissions?.[moduleKey] || { access: false };
                  
                  return (
                    <div key={moduleKey} className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-purple-300 transition-all duration-200 shadow-sm hover:shadow-md">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {moduleKey.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 capitalize">
                              {moduleKey.replace(/_/g, ' ')}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {hasSubPermissions ? 'Multiple sections' : 'Single module'}
                            </p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(currentPermission.access)}
                            onChange={(e) => {
                              const newAccess = e.target.checked;
                              setGroupFormData(prev => ({
                                ...prev,
                                permissions: {
                                  ...(prev.permissions || {}),
                                  [moduleKey]: {
                                    ...currentPermission,
                                    access: newAccess,
                                    sub_permissions: hasSubPermissions ? 
                                      Object.keys(moduleConfig.sub_permissions).reduce((acc, subKey) => {
                                        const subDefault = moduleConfig.sub_permissions[subKey];
                                        if (typeof subDefault === 'object' && subDefault !== null && subDefault.sub_permissions) {
                                          acc[subKey] = {
                                            access: newAccess,
                                            sub_permissions: Object.keys(subDefault.sub_permissions).reduce((nestedAcc, nestedKey) => {
                                              nestedAcc[nestedKey] = newAccess;
                                              return nestedAcc;
                                            }, {})
                                          };
                                        } else {
                                          acc[subKey] = newAccess;
                                        }
                                        return acc;
                                      }, {}) : undefined
                                  }
                                }
                              }));
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      {hasSubPermissions && currentPermission.access && (
                        <div className="space-y-3 mt-4 pt-4 border-t border-gray-100">
                          <h4 className="text-sm font-medium text-gray-700 mb-3">Sub-sections:</h4>
                          {Object.entries(moduleConfig.sub_permissions).map(([subKey, subDefault]) => {
                            const currentModulePerm = groupFormData.permissions?.[moduleKey];
                            const subPermission = currentModulePerm?.sub_permissions?.[subKey];
                            const subLabel = subKey.replace(/_/g, ' ');
                            const hasNestedSubPermissions = typeof subDefault === 'object' && subDefault !== null && subDefault.sub_permissions;
                            const checkedValue = hasNestedSubPermissions 
                              ? Boolean(currentModulePerm?.sub_permissions?.[subKey]?.access) 
                              : Boolean(currentModulePerm?.sub_permissions?.[subKey]);
                            
                            return (
                              <div key={subKey} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                    <span className="text-sm font-medium text-gray-700 capitalize">{subLabel}</span>
                                  </div>
                                  <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={checkedValue}
                                      onChange={(e) => {
                                        const newValue = e.target.checked;
                                        setGroupFormData(prev => {
                                          const prevModulePerm = prev.permissions?.[moduleKey] || { access: false, sub_permissions: {} };
                                          
                                          if (hasNestedSubPermissions) {
                                            const updatedNested = Object.keys(subDefault.sub_permissions).reduce((acc, nestedKey) => {
                                              acc[nestedKey] = newValue;
                                              return acc;
                                            }, {});
                                            
                                            return {
                                              ...prev,
                                              permissions: {
                                                ...(prev.permissions || {}),
                                                [moduleKey]: {
                                                  ...prevModulePerm,
                                                  access: newValue ? true : prevModulePerm.access,
                                                  sub_permissions: {
                                                    ...(prevModulePerm.sub_permissions || {}),
                                                    [subKey]: {
                                                      access: newValue,
                                                      sub_permissions: updatedNested
                                                    }
                                                  }
                                                }
                                              }
                                            };
                                          } else {
                                            return {
                                              ...prev,
                                              permissions: {
                                                ...(prev.permissions || {}),
                                                [moduleKey]: {
                                                  ...prevModulePerm,
                                                  access: newValue ? true : prevModulePerm.access,
                                                  sub_permissions: {
                                                    ...(prevModulePerm.sub_permissions || {}),
                                                    [subKey]: newValue
                                                  }
                                                }
                                              }
                                            };
                                          }
                                        });
                                      }}
                                      className="sr-only peer"
                                    />
                                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                                  </label>
                                </div>
                                
                                {hasNestedSubPermissions && (
                                  <div className="ml-6 mt-3 space-y-2 pt-3 border-t border-gray-200">
                                    {Object.entries(subDefault.sub_permissions).map(([nestedKey, nestedDefault]) => {
                                      const currentModulePerm = groupFormData.permissions?.[moduleKey];
                                      const currentSubPerm = currentModulePerm?.sub_permissions?.[subKey];
                                      const nestedPermission = currentSubPerm?.sub_permissions?.[nestedKey] ?? false;
                                      const nestedLabel = nestedKey.replace(/_/g, ' ');
                                      
                                      return (
                                        <div key={nestedKey} className="flex items-center justify-between p-2 bg-white rounded-md">
                                          <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                                            <span className="text-xs text-gray-600 capitalize">{nestedLabel}</span>
                                          </div>
                                          <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                              type="checkbox"
                                              checked={Boolean(nestedPermission)}
                                              onChange={(e) => {
                                                const newValue = e.target.checked;
                                                setGroupFormData(prev => {
                                                  const prevModulePerm = prev.permissions?.[moduleKey] || { access: false, sub_permissions: {} };
                                                  const prevSubPerm = prevModulePerm.sub_permissions?.[subKey] || {};
                                                  const prevNested = (typeof prevSubPerm === 'object' && prevSubPerm !== null && prevSubPerm.sub_permissions) 
                                                    ? prevSubPerm.sub_permissions 
                                                    : {};
                                                  
                                                  const updatedNested = {};
                                                  Object.keys(subDefault.sub_permissions).forEach(key => {
                                                    if (key === nestedKey) {
                                                      updatedNested[key] = newValue;
                                                    } else {
                                                      updatedNested[key] = prevNested[key] !== undefined ? prevNested[key] : false;
                                                    }
                                                  });
                                                  
                                                  const hasAnyNestedTrue = Object.values(updatedNested).some(v => v === true);
                                                  const subAccess = newValue ? true : (hasAnyNestedTrue ? (prevSubPerm.access ?? false) : false);
                                                  
                                                  const updatedPermission = {
                                                    ...prevModulePerm,
                                                    sub_permissions: {
                                                      ...(prevModulePerm.sub_permissions || {}),
                                                      [subKey]: {
                                                        ...(typeof prevSubPerm === 'object' && prevSubPerm !== null ? prevSubPerm : {}),
                                                        access: subAccess,
                                                        sub_permissions: updatedNested
                                                      }
                                                    }
                                                  };
                                                  
                                                  if (newValue) {
                                                    updatedPermission.access = true;
                                                  }
                                                  
                                                  return {
                                                    ...prev,
                                                    permissions: {
                                                      ...(prev.permissions || {}),
                                                      [moduleKey]: updatedPermission
                                                    }
                                                  };
                                                });
                                              }}
                                              className="sr-only peer"
                                            />
                                            <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-500"></div>
                                          </label>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowGroupPermissionsModal(false);
                    setEditingGroup(null);
                    setGroupFormData({ name: '', description: '', permissions: { ...defaultPermissions } });
                  }}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={editingGroup ? handleUpdateGroupPermissions : handleCreateGroup}
                  className="px-6 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
                >
                  {editingGroup ? 'Update Permissions' : 'Create Group'}
                  {!editingGroup && selectedStaffForGroup.length > 0 && (
                    <span className="ml-2 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                      + {selectedStaffForGroup.length} staff
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Staff to Group Modal */}
      {showAssignStaffModal && selectedGroupForAssign && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-white">Assign Staff to Group</h2>
                  <p className="mt-2 text-blue-100">Select staff members to assign to "{selectedGroupForAssign.name}"</p>
                </div>
                <button
                  onClick={() => {
                    setShowAssignStaffModal(false);
                    setSelectedGroupForAssign(null);
                    setStaffSearchQuery('');
                  }}
                  className="text-blue-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 focus:ring-offset-blue-600 rounded-full p-2 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6 max-h-[calc(90vh-180px)] overflow-y-auto">
              {/* Search Input */}
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={staffSearchQuery}
                    onChange={(e) => setStaffSearchQuery(e.target.value)}
                    placeholder="Search staff by name or email..."
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500 shadow-sm"
                  />
                  {staffSearchQuery && (
                    <button
                      onClick={() => setStaffSearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    >
                      <XMarkIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {(() => {
                  // Filter staff based on search query
                  const filteredStaff = users.staff.filter((staff) => {
                    if (!staffSearchQuery.trim()) return true;
                    const query = staffSearchQuery.toLowerCase();
                    return (
                      staff.name?.toLowerCase().includes(query) ||
                      staff.email?.toLowerCase().includes(query) ||
                      staff.department?.toLowerCase().includes(query) ||
                      staff.position?.toLowerCase().includes(query)
                    );
                  });

                  if (filteredStaff.length === 0) {
                    return (
                      <div className="text-center py-8">
                        <p className="text-gray-500">
                          {staffSearchQuery 
                            ? `No staff members found matching "${staffSearchQuery}"`
                            : 'No staff members available.'}
                        </p>
                      </div>
                    );
                  }

                  return filteredStaff.map((staff) => {
                    const isInGroup = staff.staff_group_id === selectedGroupForAssign.id;
                    return (
                      <div key={staff.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-semibold text-green-800">
                              {staff.name[0].toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-900 truncate">{staff.name}</div>
                            <div className="text-sm text-gray-500 truncate">{staff.email}</div>
                            <div className="flex items-center gap-2 mt-1">
                              {staff.department && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                  {staff.department}
                                </span>
                              )}
                              {staff.position && (
                                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                                  {staff.position}
                                </span>
                              )}
                            </div>
                            {staff.staff_group_id && staff.staff_group_id !== selectedGroupForAssign.id && (
                              <div className="text-xs text-amber-600 mt-1">Already in another group</div>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (isInGroup) {
                              // Remove from group
                              axiosInstance.delete(`/api/admin/staff-groups/${selectedGroupForAssign.id}/remove-staff/${staff.id}`)
                                .then(() => {
                                  toast.success('Staff removed from group');
                                  fetchStaffGroups();
                                  fetchAllUsers();
                                })
                                .catch(error => {
                                  toast.error('Failed to remove staff from group');
                                });
                            } else {
                              // Add to group
                              handleAssignStaffToGroup([staff.id]);
                            }
                          }}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            isInGroup
                              ? 'bg-red-600 hover:bg-red-700 text-white'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          {isInGroup ? 'Remove' : 'Assign'}
                        </button>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserManagement;

