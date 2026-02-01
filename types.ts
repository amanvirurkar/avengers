
export enum UserRole {
  MEMBER = 'MEMBER',
  TRAINER = 'TRAINER',
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  SHOP = 'SHOP',
  PROFILE = 'PROFILE',
  CLIENTS = 'CLIENTS', // Trainer only
  MEMBERSHIP = 'MEMBERSHIP', // Member only
  NOTICES = 'NOTICES',
  TRAINERS = 'TRAINERS', // New View
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

// --- DIET TYPES ---
export interface DietFood {
  name: string;
  quantity: string;
  benefits: [string, string]; // Two important bullet points
}

export interface Meal {
  name: string; // e.g. "Breakfast"
  time: string; // e.g. "08:00 AM"
  foods: DietFood[];
}

// --- ATTENDANCE TYPES ---
export interface AttendanceRecord {
  id: string;
  date: string;      // e.g. "Oct 12, 2023"
  day: string;       // e.g. "Monday"
  time: string;      // e.g. "06:30 PM"
  status: 'Present';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  // Shared
  isCheckedIn?: boolean;
  lastCheckIn?: string;
  attendanceHistory?: AttendanceRecord[]; // New: History Log
  phone?: string; 
  // Member specific
  weight?: number;
  height?: number;
  goal?: string;
  workoutPlan?: WorkoutDay[]; 
  dietPlan?: Meal[]; // New: Diet Plan
  membershipTier?: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  membershipFrequency?: 'Monthly' | 'Yearly';
  membershipStatus?: 'Active' | 'Inactive';
  membershipExpiry?: string;
  // Trainer specific
  specialization?: string;
  experience?: string;
  bio?: string;      
  ptPrice?: number;  
}

export interface Product {
  id: number;
  name: string;
  price: number; 
  image: string;
  category: string;
  inStock: boolean;
  variants: string[];
  variantPricing?: { [key: string]: number }; 
}

export interface CartItem extends Product {
  quantity: number;
  selectedVariant: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'Card' | 'Cash';
  date: string;
  status: 'Pending' | 'Completed';
}

export interface Client {
  id: string;
  name: string;
  plan: string;
  status: 'Active' | 'Inactive';
  lastWorkout: string;
  progress: number;
  img: string;
  email?: string; 
  workoutPlan?: WorkoutDay[];
  dietPlan?: Meal[]; // New
  attendanceHistory?: AttendanceRecord[]; // New
  membershipExpiry?: string;
  isCheckedIn?: boolean; 
}

export interface WeightData {
  date: string;
  weight: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number; 
  features: string[];
  color: string;
}

export interface Transaction {
  id: string;
  userId?: string; 
  userName?: string;
  date: string;
  amount: number;
  description: string; 
  status: 'Paid' | 'Pending' | 'Failed';
  startDate?: string;
  endDate?: string;
  paymentMethod?: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  authorName: string;
  isImportant: boolean;
}

export interface Notification {
  id: string;
  userId: string; 
  senderName: string; 
  message: string;
  date: string;
  type: 'PAYMENT' | 'GENERAL';
  isRead: boolean;
}
