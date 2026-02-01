
import React, { useState, useEffect } from 'react';
import { User, UserRole, View } from './types';
import { Sidebar } from './components/Sidebar';
import { MemberDashboard } from './views/MemberDashboard';
import { TrainerDashboard } from './views/TrainerDashboard';
import { Shop } from './views/Shop';
import { Profile } from './views/Profile';
import { Membership } from './views/Membership';
import { NoticeBoard } from './views/NoticeBoard';
import { TrainersList } from './views/TrainersList';
import { Menu, Dumbbell, UserCircle, CheckCircle, AlertCircle, KeyRound, ArrowLeft } from 'lucide-react';

// --- CONSTANTS & HELPERS ---
const STORAGE_KEYS = {
  SESSION: 'avengers_user',      // Stores the currently logged-in user object
  AUTH_DB: 'avengers_auth_db',   // Stores credentials {id, email, password, role}
  USERS_DB: 'avengers_users_db'  // Stores full profiles {id, name, email, role, ...}
};

const getDB = (key: string) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error(`Error reading ${key}`, e);
    return [];
  }
};

const updateDB = (key: string, data: any[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error(`Error writing ${key}`, e);
    return false;
  }
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auth State
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [loginRole, setLoginRole] = useState<UserRole>(UserRole.MEMBER);
  
  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  
  // Feedback
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // 1. Check Session on Mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Failed to load user session", e);
    }
  }, []);

  const validateEmail = (email: string) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const clearAuthForms = () => {
    setAuthError('');
    setAuthSuccess('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  // 2. Login Function
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    // Demo Bypass
    if (email === 'demo@avengers.com' && password === 'password') {
       const demoUser: User = {
          id: 'demo',
          name: loginRole === UserRole.MEMBER ? 'Demo Member' : 'Demo Trainer',
          email: email,
          role: loginRole,
          avatar: `https://picsum.photos/200/200?random=${loginRole === UserRole.MEMBER ? 1 : 2}`,
          ...(loginRole === UserRole.MEMBER ? { weight: 75, height: 180, goal: 'General Fitness' } : { specialization: 'General', experience: '5 Years' })
       };
       loginSession(demoUser);
       return;
    }

    const authDb = getDB(STORAGE_KEYS.AUTH_DB);
    const usersDb = getDB(STORAGE_KEYS.USERS_DB);

    // A. Find Account by Email
    const account = authDb.find((u: any) => u.email === email);

    if (!account) {
      setAuthError('Account not found. Please Sign Up first.');
      return;
    }

    // B. Check Password
    if (account.password !== password) {
      setAuthError('Incorrect password.');
      return;
    }

    // C. Check Role
    if (account.role !== loginRole) {
      setAuthError(`This email is registered as a ${account.role}. Please switch tabs.`);
      return;
    }

    // D. Load Full Profile
    const fullUser = usersDb.find((u: any) => u.id === account.id);
    if (fullUser) {
      loginSession(fullUser);
    } else {
      setAuthError('User profile data missing. Please contact support.');
    }
  };

  // 3. Signup Function
  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    // Validations
    if (!name) return setAuthError('Please enter your full name.');
    if (!validateEmail(email)) return setAuthError('Please enter a valid email address.');
    if (password.length < 6) return setAuthError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setAuthError('Passwords do not match.');

    const authDb = getDB(STORAGE_KEYS.AUTH_DB);
    const usersDb = getDB(STORAGE_KEYS.USERS_DB);

    // A. Check Duplicates
    if (authDb.find((u: any) => u.email === email)) {
      setAuthError('Account already exists! Please Log In.');
      return;
    }

    // B. Create Data Objects
    const newId = Date.now().toString();
    const newUser: User = {
      id: newId,
      name: name,
      email: email,
      role: loginRole,
      avatar: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 1000)}`,
      ...(loginRole === UserRole.MEMBER ? {
        weight: 70, height: 170, goal: 'Maintain', membershipStatus: 'Inactive', isCheckedIn: false 
      } : {
        specialization: 'General', experience: '0 Years', bio: 'New Trainer', ptPrice: 0
      })
    };

    const newAuth = { id: newId, email, password, role: loginRole };

    // C. Save Permanently
    const savedAuth = updateDB(STORAGE_KEYS.AUTH_DB, [...authDb, newAuth]);
    const savedUser = updateDB(STORAGE_KEYS.USERS_DB, [...usersDb, newUser]);

    if (!savedAuth || !savedUser) {
      setAuthError('Storage full! Please clear browser data.');
      return;
    }

    // D. Auto Login
    loginSession(newUser);
  };

  // 4. Password Reset Function
  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!validateEmail(email)) return setAuthError('Please enter a valid email address.');
    if (password.length < 6) return setAuthError('New password must be at least 6 characters.');
    if (password !== confirmPassword) return setAuthError('Passwords do not match.');

    const authDb = getDB(STORAGE_KEYS.AUTH_DB);
    const userIndex = authDb.findIndex((u: any) => u.email === email);

    if (userIndex === -1) {
      setAuthError('No account found with this email.');
      return;
    }

    // Update Password
    authDb[userIndex].password = password;
    updateDB(STORAGE_KEYS.AUTH_DB, authDb);

    setAuthSuccess('Password reset successfully! You can now log in with your new password.');
    setIsForgotPasswordMode(false);
    setIsLoginMode(true);
    setPassword('');
    setConfirmPassword('');
    // Keep email populated so they can login easily
  };

  const loginSession = (user: User) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
      setUser(user);
      setCurrentView(View.DASHBOARD);
    } catch (e) {
      setAuthError('Failed to start session.');
    }
  };

  // 5. Logout Function
  const handleLogout = () => {
    // Only remove the session key. NEVER clear the DB keys.
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    
    // Reset State
    setUser(null);
    setCurrentView(View.DASHBOARD);
    clearAuthForms();
    setIsLoginMode(true);
    setIsForgotPasswordMode(false);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    
    // Save to Session
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(updatedUser));
    
    // Save to Permanent DB
    const usersDb = getDB(STORAGE_KEYS.USERS_DB);
    const updatedDb = usersDb.map((u: any) => u.id === updatedUser.id ? updatedUser : u);
    
    return updateDB(STORAGE_KEYS.USERS_DB, updatedDb);
  };

  const handleDeleteAccount = () => {
      if (!user) return;
      
      const usersDb = getDB(STORAGE_KEYS.USERS_DB);
      const authDb = getDB(STORAGE_KEYS.AUTH_DB);

      // Remove from both DBs
      updateDB(STORAGE_KEYS.USERS_DB, usersDb.filter((u: any) => u.id !== user.id));
      updateDB(STORAGE_KEYS.AUTH_DB, authDb.filter((u: any) => u.email !== user.email));

      handleLogout();
  };

  // --- Views ---
  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return user?.role === UserRole.MEMBER 
          ? <MemberDashboard user={user} onUpdateUser={handleUpdateUser} />
          : <TrainerDashboard />;
      case View.CLIENTS: return <TrainerDashboard />;
      case View.MEMBERSHIP: return user ? <Membership user={user} onUpdateUser={handleUpdateUser} /> : null;
      case View.NOTICES: return user ? <NoticeBoard user={user} /> : null;
      case View.SHOP: return user ? <Shop user={user} /> : null;
      case View.PROFILE: return user ? <Profile user={user} onUpdateUser={handleUpdateUser} onDeleteAccount={handleDeleteAccount} /> : null;
      case View.TRAINERS: return <TrainersList />;
      default: return user ? <MemberDashboard user={user} onUpdateUser={handleUpdateUser} /> : null;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white w-full max-w-4xl shadow-2xl rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
          {/* Left Side - Brand */}
          <div className="w-full md:w-1/2 bg-primary-600 relative overflow-hidden flex flex-col items-center justify-center text-white p-12">
             <div className="absolute inset-0 bg-black opacity-20"></div>
             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center mix-blend-overlay"></div>
             <div className="relative z-10 text-center">
                <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl inline-block mb-6">
                    <Dumbbell className="w-16 h-16 text-white" />
                </div>
                <h1 className="text-4xl font-extrabold mb-2">Avengers</h1>
                <p className="text-primary-100 text-lg">Manage your fitness journey professionally.</p>
             </div>
          </div>

          {/* Right Side - Form */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center overflow-y-auto">
            {isForgotPasswordMode ? (
              // --- Forgot Password View ---
              <div className="animate-fade-in">
                <button 
                  onClick={() => {
                    setIsForgotPasswordMode(false);
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className="flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
                </button>
                <div className="mb-6">
                  <span className="p-3 bg-yellow-50 text-yellow-600 rounded-full inline-block mb-4">
                    <KeyRound className="w-8 h-8" />
                  </span>
                  <h2 className="text-3xl font-bold text-gray-900">Reset Password</h2>
                  <p className="text-gray-500 mt-2">Enter your email and new password.</p>
                </div>

                {authSuccess && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" /> {authSuccess}
                  </div>
                )}
                {authError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" /> {authError}
                  </div>
                )}

                <form onSubmit={handlePasswordReset} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                      placeholder="New password (min 6 chars)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
                      placeholder="Confirm new password"
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors shadow-lg"
                  >
                    Reset Password
                  </button>
                </form>
              </div>
            ) : (
              // --- Login / Signup View ---
              <div className="animate-fade-in">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{isLoginMode ? 'Welcome Back' : 'Create Account'}</h2>
                <p className="text-gray-500 mb-6">{isLoginMode ? 'Please enter your details to sign in.' : 'Join us to start your journey.'}</p>

                {authSuccess && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm flex items-center animate-fade-in">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {authSuccess}
                  </div>
                )}

                {authError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm flex items-center animate-fade-in">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {authError}
                  </div>
                )}

                <form onSubmit={isLoginMode ? handleLogin : handleSignup} className="space-y-4">
                  {/* Role Selector */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <button
                      type="button"
                      onClick={() => setLoginRole(UserRole.MEMBER)}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center transition-all ${
                        loginRole === UserRole.MEMBER 
                        ? 'border-primary-600 bg-primary-50 text-primary-700' 
                        : 'border-gray-200 text-gray-400 hover:border-gray-300'
                      }`}
                    >
                        <UserCircle className="w-6 h-6 mb-2" />
                        <span className="font-bold">Member</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginRole(UserRole.TRAINER)}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center transition-all ${
                        loginRole === UserRole.TRAINER
                        ? 'border-primary-600 bg-primary-50 text-primary-700' 
                        : 'border-gray-200 text-gray-400 hover:border-gray-300'
                      }`}
                    >
                        <CheckCircle className="w-6 h-6 mb-2" />
                        <span className="font-bold">Trainer</span>
                    </button>
                  </div>

                  {!isLoginMode && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-shadow"
                            placeholder="John Doe"
                        />
                      </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-shadow"
                        placeholder="you@example.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-shadow"
                        placeholder="••••••••"
                    />
                    {isLoginMode && (
                      <div className="flex justify-end mt-1">
                        <button 
                          type="button"
                          onClick={() => {
                            setIsForgotPasswordMode(true);
                            clearAuthForms();
                          }}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    )}
                  </div>

                  {!isLoginMode && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                      <input 
                          type="password" 
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-shadow"
                          placeholder="••••••••"
                      />
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/30"
                  >
                    {isLoginMode ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-gray-500">
                    {isLoginMode ? "Don't have an account? " : "Already have an account? "}
                    <button 
                      onClick={() => {
                        setIsLoginMode(!isLoginMode);
                        clearAuthForms();
                      }} 
                      className="text-primary-600 font-bold hover:underline"
                    >
                      {isLoginMode ? 'Sign Up' : 'Log In'}
                    </button>
                  </p>
                </div>

                <div className="mt-8 text-xs text-gray-400 text-center border-t pt-4">
                  <p>Demo Credentials: demo@avengers.com / password</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        currentView={currentView}
        role={user.role}
        onChangeView={setCurrentView}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <main className="flex-1 md:ml-64 min-h-screen transition-all">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:hidden sticky top-0 z-10">
           <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-600">
             <Menu className="w-6 h-6" />
           </button>
           <span className="font-bold text-gray-900">Avengers</span>
           <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full" />
        </header>
        <div className="hidden md:flex justify-end items-center h-16 px-8 border-b border-gray-200 bg-white sticky top-0 z-10">
            <div className="flex items-center space-x-3">
                <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">{user.name}</p>
                    <p className="text-xs text-primary-600 font-medium">{user.role}</p>
                </div>
                <img src={user.avatar} alt="User" className="w-10 h-10 rounded-full border-2 border-gray-100 object-cover" />
            </div>
        </div>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
