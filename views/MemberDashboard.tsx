
import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Scale, TrendingUp, CalendarCheck, Dumbbell, Clock, ChevronDown, CreditCard, AlertTriangle, AlertCircle, FileText, MapPin, Bell, X, Printer, CheckCircle, Utensils, Info } from 'lucide-react';
import { MOCK_WEIGHT_DATA, WORKOUT_PLAN_MOCK, MOCK_TRANSACTIONS, MOCK_DIET_PLAN } from '../constants';
import { User, WorkoutDay, Notification, Transaction, Meal, AttendanceRecord } from '../types';

interface MemberDashboardProps {
  user: User;
  onUpdateUser?: (user: User) => void;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({ user, onUpdateUser }) => {
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutDay[]>(WORKOUT_PLAN_MOCK);
  const [dietPlan, setDietPlan] = useState<Meal[]>(MOCK_DIET_PLAN);
  const [expiryStatus, setExpiryStatus] = useState<'Active' | 'Expiring' | 'Expired'>('Active');
  const [daysRemaining, setDaysRemaining] = useState<number>(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [viewReceipt, setViewReceipt] = useState<Transaction | null>(null);
  
  // Attendance State
  const [isCheckedIn, setIsCheckedIn] = useState(user.isCheckedIn || false);

  useEffect(() => {
    // 1. Load Workout Plan
    if (user.workoutPlan) {
        setWorkoutPlan(user.workoutPlan);
    } else {
        const mockPlansStr = localStorage.getItem('avengers_mock_plans');
        if (mockPlansStr) {
            const mockPlans = JSON.parse(mockPlansStr);
            if (mockPlans[user.id]) {
                setWorkoutPlan(mockPlans[user.id]);
            }
        }
    }

    // 2. Load Diet Plan
    if (user.dietPlan) {
        setDietPlan(user.dietPlan);
    }

    // 3. Check Expiry Status
    if (user.membershipExpiry) {
        const expiry = new Date(user.membershipExpiry);
        const now = new Date();
        const diffTime = expiry.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setDaysRemaining(diffDays);

        if (diffDays < 0) {
            setExpiryStatus('Expired');
        } else if (diffDays <= 7) {
            setExpiryStatus('Expiring');
        } else {
            setExpiryStatus('Active');
        }
    } else {
        // No expiry date means inactive/expired in this context
        setExpiryStatus('Expired');
        setDaysRemaining(-1);
    }
    
    setIsCheckedIn(user.isCheckedIn || false);

    // 4. Load Personal Notifications
    const storedNotifsStr = localStorage.getItem('avengers_notifications');
    if (storedNotifsStr) {
        const allNotifs: Notification[] = JSON.parse(storedNotifsStr);
        // Filter for this user
        setNotifications(allNotifs.filter(n => n.userId === user.id && !n.isRead));
    }

    // 5. Load Transactions (Mocks + LocalStorage)
    const storedTxStr = localStorage.getItem('avengers_transactions');
    const storedTx: Transaction[] = storedTxStr ? JSON.parse(storedTxStr) : [];
    
    // Filter stored transactions for this user
    const userStoredTx = storedTx.filter(tx => tx.userId === user.id);
    
    // Combine mock (static) transactions with dynamic user transactions
    setTransactions([...userStoredTx, ...MOCK_TRANSACTIONS]);

  }, [user]);

  const handleToggleCheckIn = () => {
      const newStatus = !isCheckedIn;
      setIsCheckedIn(newStatus);
      
      let updatedHistory = user.attendanceHistory || [];

      if (newStatus) {
        // Just checked IN -> Add record
        const now = new Date();
        const newRecord: AttendanceRecord = {
            id: Date.now().toString(),
            date: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
            day: now.toLocaleDateString(undefined, { weekday: 'long' }),
            time: now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
            status: 'Present'
        };
        updatedHistory = [newRecord, ...updatedHistory];
      }

      if (onUpdateUser) {
          const updatedUser: User = {
              ...user,
              isCheckedIn: newStatus,
              lastCheckIn: newStatus ? new Date().toISOString() : user.lastCheckIn,
              attendanceHistory: updatedHistory
          };
          onUpdateUser(updatedUser);
      }
  };

  const dismissNotification = (id: string) => {
      const updatedList = notifications.filter(n => n.id !== id);
      setNotifications(updatedList);

      const storedNotifsStr = localStorage.getItem('avengers_notifications');
      if (storedNotifsStr) {
          const allNotifs: Notification[] = JSON.parse(storedNotifsStr);
          const updatedDb = allNotifs.map(n => n.id === id ? { ...n, isRead: true } : n);
          localStorage.setItem('avengers_notifications', JSON.stringify(updatedDb));
      }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Receipt Modal */}
      {viewReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
             <div className="bg-white p-0 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-scale-in">
                {/* Print area */}
                <div className="p-8">
                     <div className="text-center border-b border-gray-200 pb-6 mb-6">
                          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                              <CheckCircle className="w-8 h-8" />
                          </div>
                          <h2 className="text-2xl font-extrabold text-gray-900 uppercase tracking-widest">Receipt</h2>
                          <p className="text-gray-500 text-sm mt-1">Avengers Gym Management</p>
                      </div>

                      <div className="space-y-3 mb-8 text-sm">
                          <div className="flex justify-between">
                              <span className="text-gray-500">Transaction ID</span>
                              <span className="font-mono font-bold text-gray-900">{viewReceipt.id}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">Date</span>
                              <span className="font-medium text-gray-900">{viewReceipt.date}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">Member</span>
                              <span className="font-medium text-gray-900">{user.name}</span>
                          </div>
                          {viewReceipt.paymentMethod && (
                            <div className="flex justify-between">
                                <span className="text-gray-500">Payment Method</span>
                                <span className="font-medium text-gray-900">{viewReceipt.paymentMethod}</span>
                            </div>
                          )}
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-6">
                          <div className="flex justify-between items-start mb-2">
                              <div>
                                  <p className="font-bold text-gray-900">{viewReceipt.description}</p>
                                  {(viewReceipt.startDate && viewReceipt.endDate) && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Valid: {viewReceipt.startDate} - {viewReceipt.endDate}
                                    </p>
                                  )}
                              </div>
                              <span className="font-bold text-gray-900">₹{viewReceipt.amount.toFixed(2)}</span>
                          </div>
                          <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between font-extrabold text-lg">
                              <span>Total</span>
                              <span className="text-primary-600">₹{viewReceipt.amount.toFixed(2)}</span>
                          </div>
                      </div>
                </div>

                {/* Footer Actions (No Print) */}
                <div className="bg-gray-50 px-8 py-4 flex space-x-3 border-t border-gray-100 print:hidden">
                    <button 
                        onClick={handlePrintReceipt}
                        className="flex-1 bg-gray-900 text-white py-2 rounded-lg font-bold hover:bg-gray-800 transition-colors flex items-center justify-center"
                    >
                        <Printer className="w-4 h-4 mr-2" /> Print / Download
                    </button>
                    <button 
                        onClick={() => setViewReceipt(null)}
                        className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-100 transition-colors"
                    >
                        Close
                    </button>
                </div>
             </div>
          </div>
      )}

      {/* Notifications and Alerts */}
      {notifications.length > 0 && (
          <div className="space-y-2">
              {notifications.map(notif => (
                  <div key={notif.id} className="bg-blue-50 border border-blue-200 p-4 rounded-xl shadow-sm flex items-start justify-between relative animate-scale-in">
                      <div className="flex items-start">
                          <div className="p-2 bg-blue-100 rounded-full mr-3 text-blue-600">
                              <Bell className="w-5 h-5" />
                          </div>
                          <div>
                              <h4 className="font-bold text-gray-900 text-sm">Message from {notif.senderName}</h4>
                              <p className="text-gray-700 text-sm mt-1">{notif.message}</p>
                              <p className="text-xs text-gray-400 mt-2">{notif.date}</p>
                          </div>
                      </div>
                      <button 
                        onClick={() => dismissNotification(notif.id)}
                        className="p-1 hover:bg-blue-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                      >
                          <X className="w-4 h-4" />
                      </button>
                  </div>
              ))}
          </div>
      )}

      {expiryStatus === 'Expired' && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
              <div>
                  <h3 className="text-red-800 font-bold">Membership Expired</h3>
                  <p className="text-red-700 text-sm">Your membership plan has expired. Please renew immediately to access gym facilities.</p>
              </div>
          </div>
      )}

      {expiryStatus === 'Expiring' && (
          <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg shadow-sm flex items-start">
              <AlertTriangle className="w-5 h-5 text-orange-600 mr-3 mt-0.5" />
              <div>
                  <h3 className="text-orange-800 font-bold">Plan Expiring Soon</h3>
                  <p className="text-orange-700 text-sm">Your membership expires in <span className="font-bold">{daysRemaining} days</span>.</p>
              </div>
          </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name}!</h1>
            <p className="text-gray-500">Here's your fitness progress overview.</p>
        </div>

        <div className="flex items-center gap-4">
            {/* Attendance Toggle */}
            <div className={`flex items-center px-4 py-2 rounded-xl border shadow-sm transition-all ${isCheckedIn ? 'bg-green-50 border-green-200' : 'bg-gray-100 border-gray-200'}`}>
                <div className="mr-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">My Status</p>
                    <p className={`font-bold ${isCheckedIn ? 'text-green-700' : 'text-gray-500'}`}>
                        {isCheckedIn ? 'Present in Gym' : 'Checked Out'}
                    </p>
                </div>
                <button 
                    onClick={handleToggleCheckIn}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${isCheckedIn ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                    <span 
                        className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform shadow-md ${isCheckedIn ? 'translate-x-7' : 'translate-x-1'}`} 
                    />
                </button>
            </div>
            
            {/* Fees Badge */}
            <div className={`hidden md:flex px-4 py-2 rounded-xl items-center shadow-sm border transition-colors h-[62px]
                ${expiryStatus === 'Active' ? 'bg-white border-gray-200 text-gray-800' : 
                expiryStatus === 'Expiring' ? 'bg-orange-50 border-orange-200 text-orange-800' :
                'bg-red-50 border-red-200 text-red-800'}
            `}>
                <CreditCard className="w-5 h-5 mr-3" />
                <div>
                    <p className="text-xs opacity-80 uppercase tracking-wider font-bold">Fees Status</p>
                    <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm">
                            {user.membershipTier ? `${user.membershipTier} Plan` : 'No Plan'}
                        </span>
                        <span className={`w-2 h-2 rounded-full ${
                            expiryStatus === 'Active' ? 'bg-green-500' : 
                            expiryStatus === 'Expiring' ? 'bg-orange-500' : 'bg-red-500'
                        }`}></span>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Attendance</p>
            <p className="text-2xl font-bold text-gray-900">{user.attendanceHistory ? user.attendanceHistory.length : 0} Days</p>
            <p className="text-xs text-gray-500">Since joining</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-primary-50 text-primary-600 rounded-full">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Current Weight</p>
            <p className="text-2xl font-bold text-gray-900">{user.weight || 78} kg</p>
            <p className="text-xs text-green-600">-2.5kg vs last month</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Goal Status</p>
            <p className="text-2xl font-bold text-gray-900">On Track</p>
            <p className="text-xs text-gray-500">Keep pushing!</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Diet Plan Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Utensils className="w-5 h-5 mr-2 text-primary-600" />
                    My Diet Plan
                </h3>
                <div className="space-y-4">
                    {dietPlan.map((meal, index) => (
                        <div key={index} className="border border-gray-100 rounded-lg overflow-hidden">
                            <div className="bg-gray-50 px-4 py-2 flex justify-between items-center border-b border-gray-100">
                                <span className="font-bold text-gray-800">{meal.name}</span>
                                <div className="flex items-center text-xs text-gray-500">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {meal.time}
                                </div>
                            </div>
                            <div className="p-4 space-y-4">
                                {meal.foods.map((food, fIdx) => (
                                    <div key={fIdx} className="bg-white">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <span className="font-bold text-gray-900 block">{food.name}</span>
                                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{food.quantity}</span>
                                            </div>
                                        </div>
                                        <div className="text-xs text-gray-600 bg-primary-50 p-2 rounded-md border border-primary-100">
                                            <p className="font-bold text-primary-700 mb-1 flex items-center"><Info className="w-3 h-3 mr-1"/> Why it's important:</p>
                                            <ul className="list-disc list-inside space-y-1 pl-1">
                                                {food.benefits.map((point, pIdx) => (
                                                    <li key={pIdx}>{point}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Fees/Billing History */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-primary-600" />
                    Fees & Payment History
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                            <tr>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3">Description</th>
                                <th className="px-4 py-3">Amount</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Receipt</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {transactions.map((tx) => (
                                <tr key={tx.id}>
                                    <td className="px-4 py-3 text-sm text-gray-600">{tx.date}</td>
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{tx.description}</td>
                                    <td className="px-4 py-3 text-sm text-gray-600">₹{tx.amount.toFixed(2)}</td>
                                    <td className="px-4 py-3">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            {tx.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button 
                                            onClick={() => setViewReceipt(tx)}
                                            className="text-xs text-primary-600 hover:text-primary-800 font-bold hover:underline"
                                        >
                                            View Receipt
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          </div>

          {/* Sidebar Area: Workout Preview & Chart */}
          <div className="space-y-6">
              
              {/* Workout Plan Preview */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-fit">
                  <div className="p-4 border-b border-gray-100 bg-gray-50">
                      <h3 className="font-bold text-gray-900 flex items-center">
                          <Dumbbell className="w-5 h-5 mr-2 text-primary-600" />
                          My Weekly Plan
                      </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[400px]">
                      {workoutPlan.map((plan, idx) => (
                          <div key={idx} className="border border-gray-100 rounded-lg p-3 hover:border-primary-200 transition-colors">
                              <div className="flex justify-between items-center mb-2">
                                  <span className="font-bold text-gray-800 text-sm">{plan.day}</span>
                                  <span className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">{plan.focus}</span>
                              </div>
                              <div className="space-y-1">
                                  {plan.exercises.length === 0 ? (
                                      <span className="text-xs text-gray-400 italic">No exercises assigned.</span>
                                  ) : (
                                    <>
                                        {plan.exercises.slice(0, 3).map((ex, i) => ( // Show first 3 for preview
                                            <div key={i} className="flex justify-between text-xs text-gray-500">
                                                <span>• {ex.name}</span>
                                                <span>{ex.sets}x{ex.reps}</span>
                                            </div>
                                        ))}
                                        {plan.exercises.length > 3 && (
                                            <div className="text-xs text-center text-primary-600 font-medium pt-1">
                                                + {plan.exercises.length - 3} more exercises
                                            </div>
                                        )}
                                    </>
                                  )}
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              {/* Weight Chart */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center">
                        <Activity className="w-4 h-4 mr-2 text-primary-600" />
                        Weight Progress
                    </h3>
                </div>
                
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={MOCK_WEIGHT_DATA}>
                        <defs>
                            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} domain={['dataMin - 5', 'dataMax + 5']} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Area type="monotone" dataKey="weight" stroke="#16a34a" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
          </div>
      </div>
    </div>
  );
};
