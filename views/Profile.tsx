
import React, { useState, useRef } from 'react';
import { User, UserRole } from '../types';
import { Save, Camera, Mail, Shield, AlertTriangle, Trash2, Phone, DollarSign, FileText } from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdateUser: (user: User) => boolean | void; // Allow return type boolean for success check
  onDeleteAccount: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ user: initialUser, onUpdateUser, onDeleteAccount }) => {
  const [user, setUser] = useState(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    const success = onUpdateUser(user);
    if (success !== false) {
       setIsEditing(false);
       setHasUnsavedChanges(false);
       alert("Profile updated successfully!");
    }
    // If success is false (storage full), we stay in edit mode
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Limit file size to 1MB (1,000,000 bytes)
      if (file.size > 1000000) {
        alert("Image is too large! Please choose an image under 1MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setUser(prev => ({ ...prev, avatar: reader.result as string }));
        setHasUnsavedChanges(true);
        if (!isEditing) setIsEditing(true); // Auto enable edit mode if they change photo
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteClick = () => {
      setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
      onDeleteAccount();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleImageUpload} 
        />

        {/* Cover Image */}
        <div className="h-48 bg-gradient-to-r from-primary-600 to-primary-800 relative">
            {/* Keeping the decorative cover camera button */}
            <button className="absolute bottom-4 right-4 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-2 rounded-lg transition-colors cursor-default">
                <Camera className="w-5 h-5" />
            </button>
        </div>

        <div className="px-8 pb-8">
            {/* Avatar & Header */}
            <div className="relative flex justify-between items-end -mt-12 mb-8">
                <div className="flex items-end">
                    <div className="relative group">
                        <img 
                            src={user.avatar} 
                            alt="Profile" 
                            className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover bg-gray-200"
                        />
                        {/* Always allow clicking camera to change photo, even if not 'editing' text fields yet */}
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-200 backdrop-blur-[1px]"
                            title="Change Profile Picture"
                        >
                            <Camera className="w-8 h-8 text-white" />
                        </button>
                        
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-1 bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-full border-4 border-white shadow-sm transition-colors"
                        >
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>
                    
                    <div className="ml-4 mb-2">
                        <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                        <p className="text-gray-500 flex items-center">
                            <Shield className="w-4 h-4 mr-1 text-primary-600" />
                            {user.role} Account
                        </p>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    {hasUnsavedChanges && (
                        <span className="text-xs text-orange-600 font-bold mb-2 flex items-center bg-orange-50 px-2 py-1 rounded">
                            <AlertTriangle className="w-3 h-3 mr-1" /> Unsaved Changes
                        </span>
                    )}
                    <button 
                        onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center ${
                            isEditing 
                            ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        {isEditing ? (
                            <><Save className="w-4 h-4 mr-2" /> Save Changes</>
                        ) : (
                            'Edit Profile'
                        )}
                    </button>
                </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Common Fields */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Personal Info</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input 
                            type="text" 
                            disabled={!isEditing}
                            value={user.name}
                            onChange={(e) => { setUser({...user, name: e.target.value}); setHasUnsavedChanges(true); }}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="email" 
                                disabled={!isEditing}
                                value={user.email}
                                onChange={(e) => { setUser({...user, email: e.target.value}); setHasUnsavedChanges(true); }}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                            />
                        </div>
                    </div>
                    {/* Phone Number Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                disabled={!isEditing}
                                value={user.phone || ''}
                                onChange={(e) => { setUser({...user, phone: e.target.value}); setHasUnsavedChanges(true); }}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                    </div>
                </div>

                {/* Role Specific Fields */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">
                        {user.role === UserRole.MEMBER ? 'Fitness Stats' : 'Professional Details'}
                    </h3>
                    
                    {user.role === UserRole.MEMBER ? (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                                    <input 
                                        type="number" 
                                        disabled={!isEditing}
                                        value={user.weight}
                                        onChange={(e) => { setUser({...user, weight: Number(e.target.value)}); setHasUnsavedChanges(true); }}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                                    <input 
                                        type="number" 
                                        disabled={!isEditing}
                                        value={user.height}
                                        onChange={(e) => { setUser({...user, height: Number(e.target.value)}); setHasUnsavedChanges(true); }}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Main Goal</label>
                                <select 
                                    disabled={!isEditing}
                                    value={user.goal}
                                    onChange={(e) => { setUser({...user, goal: e.target.value}); setHasUnsavedChanges(true); }}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                >
                                    <option>Weight Loss</option>
                                    <option>Muscle Gain</option>
                                    <option>Endurance</option>
                                    <option>Flexibility</option>
                                </select>
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                                <input 
                                    type="text" 
                                    disabled={!isEditing}
                                    value={user.specialization}
                                    onChange={(e) => { setUser({...user, specialization: e.target.value}); setHasUnsavedChanges(true); }}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years)</label>
                                <input 
                                    type="text" 
                                    disabled={!isEditing}
                                    value={user.experience}
                                    onChange={(e) => { setUser({...user, experience: e.target.value}); setHasUnsavedChanges(true); }}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                />
                            </div>
                            {/* New Trainer Fields */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">PT Price (Monthly ₹)</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="number" 
                                        disabled={!isEditing}
                                        value={user.ptPrice || ''}
                                        onChange={(e) => { setUser({...user, ptPrice: Number(e.target.value)}); setHasUnsavedChanges(true); }}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                        placeholder="e.g. 5000"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Short Bio / Description</label>
                                <div className="relative">
                                    <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                                    <textarea 
                                        disabled={!isEditing}
                                        value={user.bio || ''}
                                        onChange={(e) => { setUser({...user, bio: e.target.value}); setHasUnsavedChanges(true); }}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500"
                                        placeholder="Tell members about yourself..."
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Delete Account Section */}
      <div className="bg-red-50 border border-red-100 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0">
              <h3 className="text-red-900 font-bold text-lg mb-1">Danger Zone</h3>
              <p className="text-red-700 text-sm">Once you delete your account, there is no going back. Please be certain.</p>
          </div>
          <button 
             onClick={handleDeleteClick}
             className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors shadow-sm"
          >
              Delete Account
          </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-scale-in text-center">
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Account?</h3>
                <p className="text-gray-500 mb-6 text-sm">
                    Are you sure you want to permanently delete your account? This will remove all your data from the gym system.
                </p>
                <div className="flex space-x-3">
                    <button 
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={confirmDelete}
                        className="flex-1 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors shadow-md shadow-red-200"
                    >
                        Yes, Delete
                    </button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};
