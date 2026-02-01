import React, { useState, useEffect } from 'react';
import { Bell, Plus, Trash2, Megaphone, Calendar, User as UserIcon } from 'lucide-react';
import { User, UserRole, Notice } from '../types';
import { MOCK_NOTICES } from '../constants';

interface NoticeBoardProps {
  user: User;
}

export const NoticeBoard: React.FC<NoticeBoardProps> = ({ user }) => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [isImportant, setIsImportant] = useState(false);

  useEffect(() => {
    const storedNotices = localStorage.getItem('avengers_notices');
    if (storedNotices) {
      setNotices(JSON.parse(storedNotices));
    } else {
      setNotices(MOCK_NOTICES);
    }
  }, []);

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const notice: Notice = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      date: new Date().toLocaleDateString(),
      authorName: user.name,
      isImportant: isImportant
    };

    const updatedNotices = [notice, ...notices];
    setNotices(updatedNotices);
    localStorage.setItem('avengers_notices', JSON.stringify(updatedNotices));
    
    // Reset Form
    setIsAdding(false);
    setNewTitle('');
    setNewContent('');
    setIsImportant(false);
  };

  const handleDeleteNotice = (id: string) => {
    if (!confirm('Are you sure you want to delete this notice?')) return;
    const updatedNotices = notices.filter(n => n.id !== id);
    setNotices(updatedNotices);
    localStorage.setItem('avengers_notices', JSON.stringify(updatedNotices));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notice Board</h1>
          <p className="text-gray-500">Latest announcements and updates.</p>
        </div>
        
        {user.role === UserRole.TRAINER && (
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium shadow-md"
          >
             {isAdding ? 'Cancel' : <><Plus className="w-5 h-5 mr-2" /> Post Notice</>}
          </button>
        )}
      </div>

      {/* Trainer: Add Notice Form */}
      {isAdding && user.role === UserRole.TRAINER && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-scale-in">
          <h3 className="font-bold text-gray-900 mb-4">Create New Announcement</h3>
          <form onSubmit={handleAddNotice} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input 
                type="text" 
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="e.g. Gym Holiday Schedule"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
              <textarea 
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="Write your announcement here..."
              />
            </div>
            <div className="flex items-center">
              <input 
                type="checkbox" 
                id="important"
                checked={isImportant}
                onChange={(e) => setIsImportant(e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 border-gray-300"
              />
              <label htmlFor="important" className="ml-2 text-sm text-gray-700 font-medium">Mark as Important</label>
            </div>
            <div className="pt-2">
              <button 
                type="submit"
                className="w-full py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
              >
                Publish Notice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notices List */}
      <div className="space-y-4">
        {notices.length === 0 ? (
          <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
            <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No notices posted yet.</p>
          </div>
        ) : (
          notices.map((notice) => (
            <div key={notice.id} className={`bg-white p-6 rounded-xl shadow-sm border relative overflow-hidden transition-all hover:shadow-md ${notice.isImportant ? 'border-l-4 border-l-red-500 border-gray-100' : 'border-gray-100'}`}>
               
               {/* Decorative Background for Important notices */}
               {notice.isImportant && (
                 <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Megaphone className="w-24 h-24 text-red-600" />
                 </div>
               )}

               <div className="flex justify-between items-start mb-2">
                 <div className="flex items-center space-x-2">
                    {notice.isImportant && (
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Important</span>
                    )}
                    <h3 className="text-lg font-bold text-gray-900">{notice.title}</h3>
                 </div>
                 
                 {user.role === UserRole.TRAINER && (
                   <button 
                    onClick={() => handleDeleteNotice(notice.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                 )}
               </div>

               <p className="text-gray-600 mb-4 whitespace-pre-wrap leading-relaxed">{notice.content}</p>

               <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-4 mt-2">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                        <UserIcon className="w-3 h-3 mr-1" />
                        Posted by {notice.authorName}
                    </span>
                    <span className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {notice.date}
                    </span>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};