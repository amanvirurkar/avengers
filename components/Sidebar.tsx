
import React from 'react';
import { LayoutDashboard, ShoppingBag, User as UserIcon, LogOut, Users, Dumbbell, CreditCard, Bell, BicepsFlexed } from 'lucide-react';
import { UserRole, View } from '../types';

interface SidebarProps {
  currentView: View;
  role: UserRole;
  onChangeView: (view: View) => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, role, onChangeView, onLogout, isOpen, setIsOpen }) => {
  const menuItems = [
    { 
      id: View.DASHBOARD, 
      label: 'Dashboard', 
      icon: LayoutDashboard,
      allowed: [UserRole.MEMBER, UserRole.TRAINER] 
    },
    { 
      id: View.CLIENTS, 
      label: 'My Clients', 
      icon: Users, 
      allowed: [UserRole.TRAINER] 
    },
    {
      id: View.TRAINERS,
      label: 'Our Trainers',
      icon: BicepsFlexed, // Using BicepsFlexed or Users
      allowed: [UserRole.MEMBER] // Members see this to find trainers
    },
    { 
      id: View.MEMBERSHIP,
      label: 'Membership',
      icon: CreditCard,
      allowed: [UserRole.MEMBER]
    },
    { 
      id: View.NOTICES,
      label: 'Notice Board',
      icon: Bell,
      allowed: [UserRole.MEMBER, UserRole.TRAINER]
    },
    { 
      id: View.SHOP, 
      label: 'Supplement Shop', 
      icon: ShoppingBag, 
      allowed: [UserRole.MEMBER, UserRole.TRAINER] 
    },
    { 
      id: View.PROFILE, 
      label: 'My Profile', 
      icon: UserIcon, 
      allowed: [UserRole.MEMBER, UserRole.TRAINER] 
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 left-0 z-30 h-screen w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}>
        <div className="flex items-center justify-center h-16 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="bg-primary-600 p-2 rounded-lg">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800">Avengers</span>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.filter(item => item.allowed.includes(role)).map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeView(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                  ${isActive 
                    ? 'bg-primary-50 text-primary-600 font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
