
import React, { useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import { Phone, Star, Award, Clock, DollarSign, Dumbbell } from 'lucide-react';

export const TrainersList: React.FC = () => {
  const [trainers, setTrainers] = useState<User[]>([]);

  useEffect(() => {
    // 1. Fetch users from DB
    const usersStr = localStorage.getItem('avengers_users_db');
    const allUsers: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    // 2. Filter for Trainers
    const trainerList = allUsers.filter(u => u.role === UserRole.TRAINER);
    
    // 3. If no trainers in DB, we might want to show at least one demo if it exists in session
    // But typically the DB should have them. 
    setTrainers(trainerList);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Our Expert Trainers</h1>
          <p className="text-gray-500">Find the perfect mentor for your fitness journey.</p>
        </div>
      </div>

      {trainers.length === 0 ? (
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-500">
            <Dumbbell className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No trainers registered yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainers.map((trainer) => (
            <div key={trainer.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
               {/* Header / Cover */}
               <div className="h-32 bg-gradient-to-r from-gray-800 to-gray-900 relative">
                   <div className="absolute inset-0 bg-black opacity-20"></div>
               </div>
               
               <div className="px-6 pb-6 relative">
                   {/* Avatar */}
                   <div className="-mt-12 mb-4">
                       <img 
                         src={trainer.avatar} 
                         alt={trainer.name} 
                         className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg object-cover bg-gray-200"
                       />
                   </div>

                   {/* Info */}
                   <div className="mb-4">
                       <h3 className="text-xl font-bold text-gray-900">{trainer.name}</h3>
                       <p className="text-primary-600 font-medium flex items-center">
                           <Award className="w-4 h-4 mr-1" />
                           {trainer.specialization || 'General Fitness'}
                       </p>
                   </div>

                   {/* Bio */}
                   <p className="text-gray-600 text-sm mb-6 line-clamp-3 min-h-[60px]">
                       {trainer.bio || "Passionate about helping you achieve your fitness goals. Contact me to start your transformation."}
                   </p>

                   {/* Stats Grid */}
                   <div className="grid grid-cols-2 gap-3 mb-6">
                       <div className="bg-gray-50 p-3 rounded-lg text-center">
                           <p className="text-xs text-gray-500 uppercase font-bold mb-1 flex items-center justify-center">
                               <Clock className="w-3 h-3 mr-1" /> Exp.
                           </p>
                           <p className="font-bold text-gray-900">{trainer.experience || 'New'}</p>
                       </div>
                       <div className="bg-primary-50 p-3 rounded-lg text-center">
                           <p className="text-xs text-primary-700 uppercase font-bold mb-1 flex items-center justify-center">
                               <DollarSign className="w-3 h-3 mr-1" /> PT Price
                           </p>
                           <p className="font-bold text-primary-700">
                               {trainer.ptPrice ? `₹${trainer.ptPrice}/mo` : 'Contact'}
                           </p>
                       </div>
                   </div>

                   {/* Contact Button */}
                   {trainer.phone ? (
                       <a 
                         href={`tel:${trainer.phone}`}
                         className="w-full py-3 bg-gray-900 text-white rounded-lg font-bold flex items-center justify-center hover:bg-gray-800 transition-colors"
                       >
                           <Phone className="w-4 h-4 mr-2" /> Contact {trainer.phone}
                       </a>
                   ) : (
                        <button disabled className="w-full py-3 bg-gray-100 text-gray-400 rounded-lg font-bold cursor-not-allowed">
                            Contact Info Hidden
                        </button>
                   )}
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
