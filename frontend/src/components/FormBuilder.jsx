import React, { useState, useEffect, useCallback } from 'react';

// SVG Icon Components
const Icons = {
  Text: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
    </svg>
  ),
  TextArea: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  ),
  Email: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v10a2 2 0 002 2z" />
    </svg>
  ),
  Number: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
    </svg>
  ),
  Date: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  Select: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  ),
  Checkbox: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  File: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
    </svg>
  )
};

const FormBuilder = ({ form, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'draft',
    deadline: '',
    allow_multiple_submissions: false,
    form_settings: {},
    fields: []
  });

  const [draggedIndex, setDraggedIndex] = useState(null);
  const [editingField, setEditingField] = useState(null);

  const fieldTypes = [
    { type: 'text', label: 'Text Input', icon: <Icons.Text />, color: 'blue' },
    { type: 'textarea', label: 'Text Area', icon: <Icons.TextArea />, color: 'indigo' },
    { type: 'email', label: 'Email', icon: <Icons.Email />, color: 'rose' },
    { type: 'number', label: 'Number', icon: <Icons.Number />, color: 'amber' },
    { type: 'date', label: 'Date', icon: <Icons.Date />, color: 'emerald' },
    { type: 'select', label: 'Dropdown', icon: <Icons.Select />, color: 'purple' },
    { type: 'checkbox', label: 'Checkbox', icon: <Icons.Checkbox />, color: 'cyan' },
    { type: 'file', label: 'File Upload', icon: <Icons.File />, color: 'orange' }
  ];

  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' },
    rose: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
    cyan: { bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-100' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100' }
  };

  // Helper to ensure fields have stable IDs for React keys
  const ensureStableIds = (fields) => {
    return (fields || []).map(field => ({
      ...field,
      stableId: field.stableId || field.id || `f_${Math.random().toString(36).substr(2, 9)}`
    }));
  };

  useEffect(() => {
    if (form) {
      setFormData({
        title: form.title || '',
        description: form.description || '',
        status: form.status || 'draft',
        deadline: form.deadline ? new Date(form.deadline).toISOString().slice(0, 16) : '',
        allow_multiple_submissions: form.allow_multiple_submissions || false,
        form_settings: form.form_settings || {},
        fields: ensureStableIds(form.fields)
      });
    }
  }, [form]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const slugify = (text) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/(^_|_$)/g, '');
  };

  const handleFieldChange = (fieldIndex, field, value) => {
    setFormData(prev => {
      const newFields = [...prev.fields];
      newFields[fieldIndex] = { ...newFields[fieldIndex], [field]: value };
      
      // Auto-generate field_name from label if it was changed
      if (field === 'field_label') {
        const slug = slugify(value);
        if (slug) {
          newFields[fieldIndex].field_name = slug;
        }
      }
      
      return { ...prev, fields: newFields };
    });
  };

  const addField = (fieldType) => {
    const newField = {
      stableId: `f_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      field_name: `field_${Date.now()}`,
      field_label: `New ${fieldType.label}`,
      field_type: fieldType.type,
      field_description: '',
      is_required: false,
      field_options: fieldType.type === 'select' || fieldType.type === 'checkbox' ? ['Option 1', 'Option 2'] : null,
      validation_rules: {},
      sort_order: formData.fields.length,
      is_active: true
    };

    setFormData(prev => ({
      ...prev,
      fields: [...prev.fields, newField]
    }));
    
    // Auto-edit the new field
    setEditingField(formData.fields.length);
  };

  const removeField = (fieldIndex) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.filter((_, index) => index !== fieldIndex)
    }));
    if (editingField === fieldIndex) setEditingField(null);
  };

  // Drag and Drop handlers
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const fields = [...formData.fields];
    const draggedItem = fields[draggedIndex];
    fields.splice(draggedIndex, 1);
    fields.splice(index, 0, draggedItem);

    // Update sort_order for all fields
    const updatedFields = fields.map((field, i) => ({
      ...field,
      sort_order: i
    }));

    setFormData(prev => ({ ...prev, fields: updatedFields }));
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSave = () => {
    if (!formData.title.trim()) {
      alert('Please enter a form title');
      return;
    }
    if (formData.fields.length === 0) {
      alert('Please add at least one field');
      return;
    }
    
    // Remove stableId before saving to backend
    const cleanFields = formData.fields.map(({ stableId, ...rest }) => rest);
    onSave({ ...formData, fields: cleanFields });
  };

  const renderFieldEditor = (field, index) => {
    const isEditing = editingField === index;
    const isDragged = draggedIndex === index;
    const fieldTypeInfo = fieldTypes.find(ft => ft.type === field.field_type) || fieldTypes[0];
    const colors = colorMap[fieldTypeInfo.color] || colorMap.blue;

    return (
      <div 
        key={field.stableId}
        onDragOver={(e) => handleDragOver(e, index)}
        className={`bg-white border rounded-xl p-4 mb-4 transition-all duration-200 ${
          isDragged ? 'opacity-30 border-purple-500 scale-95 shadow-inner' : 'border-gray-200 hover:shadow-md'
        } ${isEditing ? 'ring-2 ring-purple-100 border-purple-300' : ''}`}
      >
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-3">
            {/* Dedicated Drag Handle */}
            <div 
              draggable 
              onDragStart={(e) => handleDragStart(e, index)}
              onDragEnd={handleDragEnd}
              className="text-gray-400 cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded transition-colors"
              title="Drag to reorder"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
              </svg>
            </div>
            <div className={`w-10 h-10 ${colors.bg} ${colors.text} rounded-lg flex items-center justify-center border ${colors.border}`}>
              {fieldTypeInfo.icon}
            </div>
            <div>
              <span className="font-bold text-gray-800">{field.field_label || 'Untitled Field'}</span>
              <span className="ml-2 text-xs font-mono text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded border">
                {field.field_name}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setEditingField(isEditing ? null : index)}
              className={`p-2 rounded-lg transition-colors ${
                isEditing ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              title={isEditing ? "Close Editor" : "Edit Field"}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isEditing ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                )}
              </svg>
            </button>
            <button
              onClick={() => removeField(index)}
              className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
              title="Remove Field"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Field Label</label>
                <input
                  type="text"
                  value={field.field_label}
                  onChange={(e) => handleFieldChange(index, 'field_label', e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Full Name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">System Name (ID)</label>
                <input
                  type="text"
                  value={field.field_name}
                  onChange={(e) => handleFieldChange(index, 'field_name', slugify(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm bg-white font-mono focus:ring-2 focus:ring-purple-500 outline-none"
                  placeholder="e.g. full_name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Description / Hint</label>
              <input
                type="text"
                value={field.field_description}
                onChange={(e) => handleFieldChange(index, 'field_description', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Optional instruction for the resident"
              />
            </div>

            <div className="flex items-center gap-6 py-2">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="checkbox"
                  checked={field.is_required}
                  onChange={(e) => handleFieldChange(index, 'is_required', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 transition-all cursor-pointer"
                />
                <span className="ml-2.5 text-sm font-semibold text-gray-700 group-hover:text-purple-700 transition-colors">Required Field</span>
              </label>
              <label className="flex items-center cursor-pointer group">
                <input
                  type="checkbox"
                  checked={field.is_active}
                  onChange={(e) => handleFieldChange(index, 'is_active', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 transition-all cursor-pointer"
                />
                <span className="ml-2.5 text-sm font-semibold text-gray-700 group-hover:text-purple-700 transition-colors">Active</span>
              </label>
            </div>

            {(field.field_type === 'select' || field.field_type === 'checkbox') && (
              <div className="animate-in zoom-in-95 duration-200">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Options (one per line)</label>
                <textarea
                  value={field.field_options?.join('\n') || ''}
                  onChange={(e) => handleFieldChange(index, 'field_options', e.target.value.split('\n').filter(opt => opt.trim()))}
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Option 1&#10;Option 2&#10;Option 3"
                />
              </div>
            )}
          </div>
        ) : (
          /* Mini Preview when not editing */
          <div className="mt-2 text-sm text-gray-500 italic bg-gray-50 p-2 rounded-lg border border-dashed border-gray-200 flex items-center gap-2">
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
            {field.field_description || `Type: ${field.field_type}`}
            {field.is_required && <span className="text-red-500 ml-1.5 font-bold">*Required</span>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
      {/* Form Settings Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-800">General Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Form Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
              placeholder="e.g. Health Declaration Form"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:1em_1em]"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")` }}
            >
              <option value="draft">Draft (Private)</option>
              <option value="published">Published (Visible to Residents)</option>
              <option value="closed">Closed (No more submissions)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Deadline</label>
            <input
              type="datetime-local"
              value={formData.deadline}
              onChange={(e) => handleInputChange('deadline', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
          <div className="flex items-end pb-3">
            <label className="flex items-center cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={formData.allow_multiple_submissions}
                  onChange={(e) => handleInputChange('allow_multiple_submissions', e.target.checked)}
                  className="sr-only"
                />
                <div className={`block w-12 h-7 rounded-full transition-colors ${formData.allow_multiple_submissions ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform ${formData.allow_multiple_submissions ? 'transform translate-x-5' : ''}`}></div>
              </div>
              <span className="ml-3 text-sm font-bold text-gray-700 group-hover:text-purple-600 transition-colors">Allow Multiple Submissions</span>
            </label>
          </div>
        </div>
        <div className="mt-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows="3"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none"
            placeholder="Provide instructions or information about this form..."
          />
        </div>
      </div>

      {/* Field Library Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-800">Add Fields</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {fieldTypes.map((fieldType) => {
            const colors = colorMap[fieldType.color];
            return (
              <button
                key={fieldType.type}
                onClick={() => addField(fieldType)}
                className="flex flex-col items-center justify-center p-3 border border-gray-100 rounded-2xl hover:bg-white hover:border-purple-200 hover:scale-105 hover:shadow-lg hover:shadow-purple-50 transition-all duration-200 group"
              >
                <div className={`w-10 h-10 ${colors.bg} ${colors.text} rounded-xl flex items-center justify-center mb-2 border ${colors.border} group-hover:scale-110 transition-transform`}>
                  {fieldType.icon}
                </div>
                <span className="text-[11px] font-bold text-gray-600 group-hover:text-purple-700 uppercase tracking-tight">{fieldType.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Canvas Card */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              Form Fields <span className="ml-2 text-sm font-normal text-gray-500">({formData.fields.length})</span>
            </h3>
          </div>
          {formData.fields.length > 0 && (
             <span className="text-xs text-gray-400 font-medium italic">Tip: Drag from the handle to reorder fields</span>
          )}
        </div>
        
        {formData.fields.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl bg-white">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <h4 className="text-lg font-bold text-gray-800 mb-1">Your canvas is empty</h4>
            <p className="text-gray-500">Select a field type from the library above to get started.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {formData.fields.map((field, index) => renderFieldEditor(field, index))}
          </div>
        )}
      </div>

      {/* Sticky Footer Actions */}
      <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 mt-8 sticky bottom-0 bg-white pb-2">
        <button
          onClick={onCancel}
          className="px-8 py-3.5 text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-2xl font-bold transition-all"
        >
          Discard Changes
        </button>
        <button
          onClick={handleSave}
          className="px-10 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-2xl font-bold shadow-lg shadow-purple-200 transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
          </svg>
          {form ? 'Update Form' : 'Create Form'}
        </button>
      </div>
    </div>
  );
};

export default FormBuilder;
