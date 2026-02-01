
import React, { useState, useEffect } from 'react';
import { Users, Search, ArrowLeft, ChevronRight, Trophy, Calendar, Plus, X, ShoppingBag, Dumbbell, Save, Edit2, Trash2, AlertCircle, AlertTriangle, CheckCircle, MapPin, RefreshCw, BellRing, Utensils, ClipboardList, Clock, Send } from 'lucide-react';
import { MOCK_CLIENTS, WORKOUT_PLAN_MOCK, MOCK_DIET_PLAN } from '../constants';
import { Client, Order, UserRole, User, WorkoutDay, Exercise, Notification, Meal, DietFood } from '../types';

export const TrainerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'CLIENTS' | 'ORDERS'>('CLIENTS');
  const [clients, setClients] = useState<Client[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Detail View State
  const [detailTab, setDetailTab] = useState<'WORKOUT' | 'DIET' | 'ATTENDANCE'>('WORKOUT');
  const [expandedDay, setExpandedDay] = useState<string | null>(null); // For Workout
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null); // For Diet

  // Workout Editing State
  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [clientPlan, setClientPlan] = useState<WorkoutDay[]>([]);

  // Diet Editing State
  const [isEditingDiet, setIsEditingDiet] = useState(false);
  const [clientDiet, setClientDiet] = useState<Meal[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    // 1. Load Orders
    const storedOrders = localStorage.getItem('avengers_orders');
    if (storedOrders) {
        setOrders(JSON.parse(storedOrders));
    }

    // 2. Load Users from Signup Flow (Sync automatic users)
    const storedUsersStr = localStorage.getItem('avengers_users_db');
    const storedUsers: User[] = storedUsersStr ? JSON.parse(storedUsersStr) : [];
    
    // Filter only members and map to Client type
    const registeredMembers: Client[] = storedUsers
        .filter(u => u.role === UserRole.MEMBER)
        .map(u => ({
            id: u.id,
            name: u.name,
            plan: u.membershipTier ? `${u.membershipTier} Member` : 'Standard Member',
            status: u.membershipStatus || 'Active',
            lastWorkout: 'Joined Recently',
            progress: 0,
            img: u.avatar, // Ensure we get the latest avatar
            email: u.email,
            workoutPlan: u.workoutPlan,
            dietPlan: u.dietPlan, // Sync Diet
            attendanceHistory: u.attendanceHistory, // Sync Attendance History
            membershipExpiry: u.membershipExpiry,
            isCheckedIn: u.isCheckedIn || false // Ensure we get the latest attendance
        }));

    // Merge Mock clients (manual) with Registered Members
    const allClients = [...MOCK_CLIENTS, ...registeredMembers];
    // Remove duplicates (prefer registered members if ID matches)
    const uniqueClientsMap = new Map();
    allClients.forEach(client => {
      if (!uniqueClientsMap.has(client.id) || client.email) {
         uniqueClientsMap.set(client.id, client);
      }
    });
    
    setClients(Array.from(uniqueClientsMap.values()));
  };

  const handleToggleAttendance = (client: Client, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening details
    
    const newStatus = !client.isCheckedIn;
    
    // Update local state
    setClients(clients.map(c => c.id === client.id ? { ...c, isCheckedIn: newStatus } : c));
    
    // Update "Database"
    const storedUsersStr = localStorage.getItem('avengers_users_db');
    if (storedUsersStr) {
        const storedUsers: User[] = JSON.parse(storedUsersStr);
        const updatedDb = storedUsers.map(u => u.id === client.id ? { ...u, isCheckedIn: newStatus } : u);
        localStorage.setItem('avengers_users_db', JSON.stringify(updatedDb));
    }
  };

  const handleDeleteClient = (client: Client, e: React.MouseEvent) => {
      e.stopPropagation();
      if (!window.confirm(`Are you sure you want to delete ${client.name}'s account? This action cannot be undone.`)) return;

      // 1. Update UI
      setClients(clients.filter(c => c.id !== client.id));

      // 2. Update DB
      const usersDbStr = localStorage.getItem('avengers_users_db');
      const authDbStr = localStorage.getItem('avengers_auth_db');

      if (usersDbStr) {
          const users: User[] = JSON.parse(usersDbStr);
          const updatedUsers = users.filter(u => u.id !== client.id);
          localStorage.setItem('avengers_users_db', JSON.stringify(updatedUsers));
      }

      if (authDbStr) {
          const auths = JSON.parse(authDbStr);
          const updatedAuths = auths.filter((a: any) => a.id !== client.id);
          localStorage.setItem('avengers_auth_db', JSON.stringify(updatedAuths));
      }
  };

  const handleSendReminder = (client: Client, e: React.MouseEvent) => {
      e.stopPropagation();
      
      const newNotif: Notification = {
          id: Date.now().toString(),
          userId: client.id,
          senderName: 'Your Trainer',
          message: `Payment Reminder: Hi ${client.name}, your membership is due for renewal. Please make the payment to continue accessing gym facilities.`,
          date: new Date().toLocaleDateString(),
          type: 'PAYMENT',
          isRead: false
      };

      const storedNotifsStr = localStorage.getItem('avengers_notifications');
      const storedNotifs = storedNotifsStr ? JSON.parse(storedNotifsStr) : [];
      localStorage.setItem('avengers_notifications', JSON.stringify([newNotif, ...storedNotifs]));

      alert(`Payment reminder sent to ${client.name}!`);
  };

  const openClientDetails = (client: Client) => {
      const storedUsersStr = localStorage.getItem('avengers_users_db');
      if (storedUsersStr) {
          const storedUsers: User[] = JSON.parse(storedUsersStr);
          const foundUser = storedUsers.find(u => u.id === client.id);
          
          if (foundUser) {
              setClientPlan(foundUser.workoutPlan || WORKOUT_PLAN_MOCK);
              setClientDiet(foundUser.dietPlan || MOCK_DIET_PLAN);
          } else {
              setClientPlan(client.workoutPlan || WORKOUT_PLAN_MOCK);
              setClientDiet(client.dietPlan || MOCK_DIET_PLAN);
          }
      } else {
          setClientPlan(client.workoutPlan || WORKOUT_PLAN_MOCK);
          setClientDiet(client.dietPlan || MOCK_DIET_PLAN);
      }

      setSelectedClient(client);
      setDetailTab('WORKOUT');
      setIsEditingPlan(false);
      setIsEditingDiet(false);
      setExpandedDay(null);
  };

  // --- WORKOUT LOGIC ---
  const handleUpdateExercise = (dayIndex: number, exIndex: number, field: keyof Exercise, value: string | number) => {
      const newPlan = [...clientPlan];
      newPlan[dayIndex].exercises[exIndex] = {
          ...newPlan[dayIndex].exercises[exIndex],
          [field]: value
      };
      setClientPlan(newPlan);
  };

  const handleAddExercise = (dayIndex: number) => {
      const newPlan = [...clientPlan];
      newPlan[dayIndex].exercises.push({ name: 'New Exercise', sets: 3, reps: '10' });
      setClientPlan(newPlan);
  };

  const handleDeleteExercise = (dayIndex: number, exIndex: number) => {
      const newPlan = [...clientPlan];
      newPlan[dayIndex].exercises.splice(exIndex, 1);
      setClientPlan(newPlan);
  };

  const savePlan = () => {
      if (!selectedClient) return;
      saveToDB(selectedClient.id, { workoutPlan: clientPlan });
      setIsEditingPlan(false);
      alert('Workout Plan updated successfully!');
  };

  // --- DIET LOGIC ---
  const handleUpdateFood = (mealIndex: number, foodIndex: number, field: keyof DietFood, value: string) => {
      const newDiet = [...clientDiet];
      // @ts-ignore
      newDiet[mealIndex].foods[foodIndex][field] = value;
      setClientDiet(newDiet);
  };

  const handleUpdateBenefit = (mealIndex: number, foodIndex: number, benefitIndex: number, value: string) => {
      const newDiet = [...clientDiet];
      newDiet[mealIndex].foods[foodIndex].benefits[benefitIndex] = value;
      setClientDiet(newDiet);
  };

  const handleAddFood = (mealIndex: number) => {
      const newDiet = [...clientDiet];
      newDiet[mealIndex].foods.push({ 
          name: 'New Food Item', 
          quantity: '1 serving', 
          benefits: ['Benefit 1...', 'Benefit 2...'] 
      });
      setClientDiet(newDiet);
  };

  const handleDeleteFood = (mealIndex: number, foodIndex: number) => {
      const newDiet = [...clientDiet];
      newDiet[mealIndex].foods.splice(foodIndex, 1);
      setClientDiet(newDiet);
  };

  const saveDiet = () => {
      if (!selectedClient) return;
      saveToDB(selectedClient.id, { dietPlan: clientDiet });
      setIsEditingDiet(false);
      alert('Diet Plan updated successfully!');
  };

  // Generic DB Saver
  const saveToDB = (userId: string, data: Partial<User>) => {
      const storedUsersStr = localStorage.getItem('avengers_users_db');
      if (storedUsersStr) {
          const storedUsers: User[] = JSON.parse(storedUsersStr);
          const userIndex = storedUsers.findIndex(u => u.id === userId);
          
          if (userIndex >= 0) {
              storedUsers[userIndex] = { ...storedUsers[userIndex], ...data };
              localStorage.setItem('avengers_users_db', JSON.stringify(storedUsers));
          } else {
             // For Mock users, we might check separate storage or just skip
             // Since we merge mocks in main flow, usually good to persist mocks separately if needed
             // For simplicity, we assume we primarily edit real users or ephemeral state
          }
      }
      // Also update local state
      setClients(prev => prev.map(c => c.id === userId ? { ...c, ...data } : c));
  };

  // Helper for Fees/Expiry Status
  const getExpiryStatus = (expiryDate?: string) => {
      if (!expiryDate) return { status: 'Unknown', color: 'text-gray-500', bg: 'bg-gray-100', icon: AlertCircle, canRemind: false };
      
      const expiry = new Date(expiryDate);
      const now = new Date();
      const diffTime = expiry.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) return { status: 'Expired', color: 'text-red-700', bg: 'bg-red-100', icon: AlertCircle, canRemind: true };
      if (diffDays <= 7) return { status: `Expiring in ${diffDays}d`, color: 'text-orange-700', bg: 'bg-orange-100', icon: AlertTriangle, canRemind: true };
      return { status: 'Active', color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle, canRemind: false };
  };

  if (selectedClient) {
      // (Client Detail View)
      return (
      <div className="space-y-6 animate-fade-in">
        <button 
          onClick={() => setSelectedClient(null)}
          className="flex items-center text-gray-500 hover:text-primary-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Client List
        </button>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Client Profile Card */}
          <div className="w-full md:w-1/3 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <img 
                src={selectedClient.img} 
                alt={selectedClient.name}
                className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-primary-100"
              />
              <h2 className="text-xl font-bold text-gray-900">{selectedClient.name}</h2>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 mb-2
                ${selectedClient.plan.includes('Gold') ? 'bg-yellow-100 text-yellow-800' 
                : selectedClient.plan.includes('Silver') ? 'bg-gray-200 text-gray-800'
                : 'bg-orange-100 text-orange-800'}
              `}>
                {selectedClient.plan}
              </span>

              {(() => {
                  const info = getExpiryStatus(selectedClient.membershipExpiry);
                  const Icon = info.icon;
                  return (
                    <div className={`flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold ${info.bg} ${info.color} mt-1 mx-auto w-fit`}>
                        <Icon className="w-3 h-3 mr-1" /> {info.status}
                    </div>
                  );
              })()}
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                    <Trophy className="w-4 h-4 mr-2 text-primary-600" />
                    Achievements
                </h3>
                <div className="space-y-3">
                    <div className="flex items-center p-3 bg-green-50 rounded-lg">
                        <span className="text-2xl mr-3">🏃</span>
                        <div>
                            <p className="text-sm font-medium text-gray-900">Marathon Runner</p>
                            <p className="text-xs text-gray-500">Ran 42km total this month</p>
                        </div>
                    </div>
                </div>
            </div>
          </div>

          {/* Right Column: Workout / Diet / Attendance Tabs */}
          <div className="w-full md:w-2/3 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
               {/* Detail Tabs */}
               <div className="flex space-x-2 border-b border-gray-100 pb-4 mb-4 overflow-x-auto">
                   <button 
                    onClick={() => setDetailTab('WORKOUT')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${detailTab === 'WORKOUT' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
                   >
                       Workout Plan
                   </button>
                   <button 
                    onClick={() => setDetailTab('DIET')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${detailTab === 'DIET' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
                   >
                       Diet Plan
                   </button>
                   <button 
                    onClick={() => setDetailTab('ATTENDANCE')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${detailTab === 'ATTENDANCE' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
                   >
                       Attendance History
                   </button>
               </div>

               {/* --- WORKOUT TAB --- */}
               {detailTab === 'WORKOUT' && (
                   <div className="animate-fade-in">
                       <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                <Dumbbell className="w-5 h-5 mr-2 text-primary-600" />
                                {isEditingPlan ? 'Editing Workout' : 'Assigned Workout'}
                            </h3>
                            {isEditingPlan ? (
                                <div className="flex space-x-2">
                                    <button onClick={() => setIsEditingPlan(false)} className="text-sm px-3 py-1 text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
                                    <button onClick={savePlan} className="text-sm px-4 py-1 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium flex items-center"><Save className="w-4 h-4 mr-1" /> Save</button>
                                </div>
                            ) : (
                                <button onClick={() => setIsEditingPlan(true)} className="text-sm text-primary-600 font-medium hover:underline flex items-center"><Edit2 className="w-4 h-4 mr-1" /> Edit Plan</button>
                            )}
                        </div>
                        
                        <div className="space-y-4">
                            {clientPlan.map((plan, dayIdx) => (
                                <div key={dayIdx} className={`border rounded-lg overflow-hidden ${isEditingPlan ? 'border-primary-200' : 'border-gray-100'}`}>
                                    <div onClick={() => setExpandedDay(expandedDay === plan.day ? null : plan.day)} className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-primary-600 font-bold shadow-sm">{plan.day.charAt(0)}</div>
                                            <div><p className="font-medium text-gray-900">{plan.day}</p><p className="text-sm text-gray-500">{plan.focus}</p></div>
                                        </div>
                                        <div className="flex items-center"><span className="text-xs text-gray-400 mr-3">{plan.exercises.length} Exercises</span><ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${expandedDay === plan.day ? 'rotate-90' : ''}`} /></div>
                                    </div>
                                    
                                    {expandedDay === plan.day && (
                                        <div className="p-4 bg-white border-t border-gray-100">
                                            <table className="w-full text-sm">
                                                <thead><tr className="text-left text-gray-400 text-xs uppercase"><th className="pb-2 font-medium">Exercise</th><th className="pb-2 font-medium w-20">Sets</th><th className="pb-2 font-medium w-24">Reps</th>{isEditingPlan && <th className="pb-2 font-medium w-10"></th>}</tr></thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {plan.exercises.map((ex, exIdx) => (
                                                        <tr key={exIdx}>
                                                            <td className="py-2">{isEditingPlan ? <input type="text" value={ex.name} onChange={(e) => handleUpdateExercise(dayIdx, exIdx, 'name', e.target.value)} className="w-full border-b focus:border-primary-500 outline-none"/> : ex.name}</td>
                                                            <td className="py-2">{isEditingPlan ? <input type="number" value={ex.sets} onChange={(e) => handleUpdateExercise(dayIdx, exIdx, 'sets', Number(e.target.value))} className="w-12 border-b focus:border-primary-500 outline-none"/> : ex.sets}</td>
                                                            <td className="py-2">{isEditingPlan ? <input type="text" value={ex.reps} onChange={(e) => handleUpdateExercise(dayIdx, exIdx, 'reps', e.target.value)} className="w-16 border-b focus:border-primary-500 outline-none"/> : ex.reps}</td>
                                                            {isEditingPlan && <td className="py-2 text-right"><button onClick={() => handleDeleteExercise(dayIdx, exIdx)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button></td>}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {isEditingPlan && <button onClick={() => handleAddExercise(dayIdx)} className="mt-3 text-xs text-primary-600 font-bold flex items-center hover:underline"><Plus className="w-3 h-3 mr-1" /> Add Exercise</button>}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                   </div>
               )}

               {/* --- DIET TAB --- */}
               {detailTab === 'DIET' && (
                   <div className="animate-fade-in">
                       <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                <Utensils className="w-5 h-5 mr-2 text-primary-600" />
                                {isEditingDiet ? 'Editing Diet' : 'Assigned Diet'}
                            </h3>
                            {isEditingDiet ? (
                                <div className="flex space-x-2">
                                    <button onClick={() => setIsEditingDiet(false)} className="text-sm px-3 py-1 text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
                                    <button onClick={saveDiet} className="text-sm px-4 py-1 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium flex items-center"><Save className="w-4 h-4 mr-1" /> Save</button>
                                </div>
                            ) : (
                                <button onClick={() => setIsEditingDiet(true)} className="text-sm text-primary-600 font-medium hover:underline flex items-center"><Edit2 className="w-4 h-4 mr-1" /> Edit Diet</button>
                            )}
                        </div>

                        <div className="space-y-4">
                            {clientDiet.map((meal, mIdx) => (
                                <div key={mIdx} className="border border-gray-100 rounded-lg overflow-hidden">
                                     <div onClick={() => setExpandedMeal(expandedMeal === meal.name ? null : meal.name)} className="bg-gray-50 px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-gray-100">
                                        <div className="flex items-center">
                                            <span className="font-bold text-gray-800 mr-3">{meal.name}</span>
                                            <span className="text-xs text-gray-500 flex items-center"><Clock className="w-3 h-3 mr-1"/> {meal.time}</span>
                                        </div>
                                        <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${expandedMeal === meal.name ? 'rotate-90' : ''}`} />
                                     </div>

                                     {expandedMeal === meal.name && (
                                         <div className="p-4 bg-white space-y-4 border-t border-gray-100">
                                             {meal.foods.map((food, fIdx) => (
                                                 <div key={fIdx} className="bg-gray-50 p-3 rounded-lg border border-gray-100 relative group">
                                                     {/* Food Name & Qty */}
                                                     <div className="flex justify-between items-start mb-2">
                                                         <div className="flex-1 mr-4">
                                                             {isEditingDiet ? (
                                                                 <div className="space-y-1">
                                                                     <input type="text" value={food.name} onChange={(e) => handleUpdateFood(mIdx, fIdx, 'name', e.target.value)} className="w-full text-sm font-bold border-b bg-transparent outline-none placeholder-gray-400" placeholder="Food Name"/>
                                                                     <input type="text" value={food.quantity} onChange={(e) => handleUpdateFood(mIdx, fIdx, 'quantity', e.target.value)} className="w-full text-xs text-gray-600 border-b bg-transparent outline-none placeholder-gray-400" placeholder="Quantity"/>
                                                                 </div>
                                                             ) : (
                                                                 <>
                                                                    <span className="font-bold text-gray-900 block text-sm">{food.name}</span>
                                                                    <span className="text-xs text-gray-500">{food.quantity}</span>
                                                                 </>
                                                             )}
                                                         </div>
                                                         {isEditingDiet && (
                                                             <button onClick={() => handleDeleteFood(mIdx, fIdx)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4"/></button>
                                                         )}
                                                     </div>

                                                     {/* Bullet Points */}
                                                     <div className="text-xs text-gray-600 mt-2 border-t border-gray-200 pt-2">
                                                         <p className="font-bold text-primary-700 mb-1">Important:</p>
                                                         <ul className="space-y-1 pl-1">
                                                             {[0, 1].map((idx) => (
                                                                 <li key={idx} className="flex items-start">
                                                                     <span className="mr-1.5 mt-0.5">•</span>
                                                                     {isEditingDiet ? (
                                                                         <input 
                                                                            type="text" 
                                                                            value={food.benefits[idx]} 
                                                                            onChange={(e) => handleUpdateBenefit(mIdx, fIdx, idx, e.target.value)}
                                                                            className="w-full bg-transparent border-b border-dashed border-gray-300 focus:border-primary-500 outline-none"
                                                                            placeholder={`Benefit point ${idx+1}`}
                                                                         />
                                                                     ) : (
                                                                         <span>{food.benefits[idx]}</span>
                                                                     )}
                                                                 </li>
                                                             ))}
                                                         </ul>
                                                     </div>
                                                 </div>
                                             ))}
                                             {isEditingDiet && (
                                                 <button onClick={() => handleAddFood(mIdx)} className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-primary-400 hover:text-primary-600 font-bold text-sm transition-colors flex items-center justify-center">
                                                     <Plus className="w-4 h-4 mr-1" /> Add Food Item
                                                 </button>
                                             )}
                                         </div>
                                     )}
                                </div>
                            ))}
                        </div>
                   </div>
               )}

               {/* --- ATTENDANCE TAB --- */}
               {detailTab === 'ATTENDANCE' && (
                   <div className="animate-fade-in">
                       <h3 className="text-lg font-bold text-gray-900 flex items-center mb-6">
                            <ClipboardList className="w-5 h-5 mr-2 text-primary-600" />
                            Attendance History
                        </h3>

                        {!selectedClient.attendanceHistory || selectedClient.attendanceHistory.length === 0 ? (
                            <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                <p>No attendance records found.</p>
                            </div>
                        ) : (
                            <div className="overflow-hidden border border-gray-100 rounded-lg">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-medium">
                                        <tr>
                                            <th className="px-4 py-3">Date</th>
                                            <th className="px-4 py-3">Day</th>
                                            <th className="px-4 py-3">Check-in Time</th>
                                            <th className="px-4 py-3 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {selectedClient.attendanceHistory.map((record, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium text-gray-900">{record.date}</td>
                                                <td className="px-4 py-3 text-gray-600">{record.day}</td>
                                                <td className="px-4 py-3 text-gray-600">{record.time}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-bold">
                                                        {record.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                   </div>
               )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Main View
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trainer Dashboard</h1>
          <p className="text-gray-500">Manage clients and view shop orders.</p>
        </div>
        
        {/* View Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
                onClick={() => setActiveTab('CLIENTS')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'CLIENTS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                My Clients
            </button>
            <button
                onClick={() => setActiveTab('ORDERS')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'ORDERS' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Store Orders
            </button>
        </div>
      </div>

      {activeTab === 'CLIENTS' && (
          <div className="animate-fade-in">
              <div className="flex justify-between mb-4">
                <button
                    onClick={fetchData}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium flex items-center"
                    title="Refresh client list to see latest updates from members"
                >
                    <RefreshCw className="w-5 h-5 mr-2" /> Refresh List
                </button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                            type="text" 
                            placeholder="Search clients..." 
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                        <th className="px-6 py-4 font-medium">Client Name</th>
                        <th className="px-6 py-4 font-medium">Plan Status</th>
                        <th className="px-6 py-4 font-medium">Fees Status</th>
                        <th className="px-6 py-4 font-medium">Attendance</th>
                        <th className="px-6 py-4 font-medium">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {clients.map((client) => {
                        const feeInfo = getExpiryStatus(client.membershipExpiry);
                        const FeeIcon = feeInfo.icon;
                        return (
                            <tr key={client.id} className="hover:bg-gray-50 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <img src={client.img} alt="" className="w-8 h-8 rounded-full object-cover border border-gray-100 bg-gray-100" />
                                        <span className="font-medium text-gray-900">{client.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                        ${client.plan.includes('Gold') ? 'bg-yellow-100 text-yellow-800' : 
                                          client.plan.includes('Silver') ? 'bg-gray-200 text-gray-800' :
                                          'bg-orange-100 text-orange-800'}
                                    `}>
                                        {client.plan}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center space-x-2">
                                        <div className={`flex items-center space-x-2 font-medium ${feeInfo.color}`}>
                                            <FeeIcon className="w-4 h-4" />
                                            <span>{feeInfo.status}</span>
                                        </div>
                                        {feeInfo.canRemind && (
                                            <button 
                                                onClick={(e) => handleSendReminder(client, e)}
                                                className="p-1.5 text-orange-500 hover:text-white hover:bg-orange-500 rounded-full transition-colors"
                                                title="Send Fee Reminder"
                                            >
                                                <BellRing className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <button 
                                        onClick={(e) => handleToggleAttendance(client, e)}
                                        className={`flex items-center px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                                            client.isCheckedIn 
                                            ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200' 
                                            : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                                        }`}
                                    >
                                        <MapPin className="w-3 h-3 mr-1" />
                                        {client.isCheckedIn ? 'Present' : 'Absent'}
                                    </button>
                                </td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button 
                                        onClick={() => openClientDetails(client)}
                                        className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center p-1.5 hover:bg-primary-50 rounded-full transition-colors"
                                        title="View Details"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={(e) => handleDeleteClient(client, e)}
                                        className="text-red-400 hover:text-red-600 font-medium text-sm flex items-center p-1.5 hover:bg-red-50 rounded-full transition-colors"
                                        title="Delete Account"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
                </div>
              </div>
          </div>
      )}
      
      {/* Orders Tab remains same */}
      {activeTab === 'ORDERS' && (
          <div className="animate-fade-in bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             {/* ... Order Table ... */}
             <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <ShoppingBag className="w-5 h-5 mr-2 text-primary-600" />
                    Supplement Orders
                  </h3>
              </div>
              {orders.length === 0 ? (
                  <div className="p-12 text-center text-gray-500">
                      <p>No orders have been placed yet.</p>
                  </div>
              ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-4 font-medium">Order ID</th>
                                <th className="px-6 py-4 font-medium">Client</th>
                                <th className="px-6 py-4 font-medium">Items</th>
                                <th className="px-6 py-4 font-medium">Total</th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm text-gray-500">#{order.id.slice(-6)}</td>
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="font-medium text-gray-900">{order.userName}</p>
                                            <p className="text-xs text-gray-500">{order.userEmail}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            {order.items.map((item, idx) => (
                                                <div key={idx} className="text-sm text-gray-700">
                                                    {item.quantity}x {item.name}
                                                </div>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-900">
                                        ₹{order.total.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.date}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            {order.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
              )}
          </div>
      )}
    </div>
  );
};
