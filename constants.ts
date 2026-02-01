
import { Client, Product, WeightData, WorkoutDay, MembershipPlan, Transaction, Notice, Meal } from './types';

export const MOCK_WEIGHT_DATA: WeightData[] = [
  { date: 'Jan', weight: 85 },
  { date: 'Feb', weight: 84 },
  { date: 'Mar', weight: 82 },
  { date: 'Apr', weight: 81 },
  { date: 'May', weight: 79 },
  { date: 'Jun', weight: 78 },
];

export const MOCK_DIET_PLAN: Meal[] = [
    {
        name: 'Breakfast',
        time: '08:00 AM',
        foods: [
            {
                name: 'Oatmeal with Berries',
                quantity: '1 Bowl (50g oats)',
                benefits: ['Provides slow-digesting carbs for sustained energy.', 'High in fiber to aid digestion.']
            },
            {
                name: 'Boiled Eggs',
                quantity: '2 Whole, 2 Whites',
                benefits: ['Essential protein for muscle repair.', 'Healthy fats for hormonal balance.']
            }
        ]
    },
    {
        name: 'Lunch',
        time: '01:00 PM',
        foods: [
            {
                name: 'Grilled Chicken Breast',
                quantity: '150g',
                benefits: ['Lean protein source for muscle growth.', 'Low in saturated fat.']
            },
            {
                name: 'Brown Rice',
                quantity: '1 Cup',
                benefits: ['Complex carbohydrate source.', 'Keeps insulin levels stable.']
            }
        ]
    },
    {
        name: 'Pre-Workout Snack',
        time: '05:00 PM',
        foods: [
            {
                name: 'Banana',
                quantity: '1 Medium',
                benefits: ['Quick energy boost (potassium).', 'Prevents muscle cramps during workout.']
            },
            {
                name: 'Peanut Butter',
                quantity: '1 Tablespoon',
                benefits: ['Provides energy density.', 'Satiety control.']
            }
        ]
    },
    {
        name: 'Dinner',
        time: '08:30 PM',
        foods: [
            {
                name: 'Salmon or Fish',
                quantity: '150g',
                benefits: ['Rich in Omega-3 fatty acids.', 'Easy to digest before sleep.']
            },
            {
                name: 'Steamed Vegetables',
                quantity: '1 Bowl',
                benefits: ['Essential micronutrients and vitamins.', 'Low calorie volume filler.']
            }
        ]
    }
];

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    monthlyPrice: 1500,
    yearlyPrice: 12000, // Save significantly
    features: ['Access to gym equipment', 'Locker access', 'Water fountain access'],
    color: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'silver',
    name: 'Silver',
    monthlyPrice: 2500,
    yearlyPrice: 24000, // Save ~2 months
    features: ['All Bronze features', 'Group classes included', '1 Sauna session/month'],
    color: 'bg-gray-200 text-gray-800'
  },
  {
    id: 'gold',
    name: 'Gold',
    monthlyPrice: 4000,
    yearlyPrice: 36000, // Best Value
    features: ['All Silver features', 'Unlimited Sauna', 'Personal Trainer Consultation', 'Free Towel Service'],
    color: 'bg-yellow-100 text-yellow-800'
  }
];

export const MOCK_PRODUCTS: Product[] = [
  { 
    id: 1, 
    name: 'Gold Standard Whey Protein', 
    price: 3500, // Base price for 1kg
    category: 'Protein', 
    image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&q=80&w=400',
    inStock: true,
    variants: ['1kg', '2kg', '5kg'],
    variantPricing: {
        '1kg': 3500,
        '2kg': 6800, // Discounted slightly
        '5kg': 16000
    }
  },
  { 
    id: 2, 
    name: 'Total War Pre-Workout', 
    price: 2999, 
    category: 'Energy', 
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=400',
    inStock: true,
    variants: ['30 Servings', '60 Servings'],
    variantPricing: {
        '30 Servings': 2999,
        '60 Servings': 5499
    }
  },
  { 
    id: 3, 
    name: 'Xtend BCAA Powder', 
    price: 2199, 
    category: 'Recovery', 
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400',
    inStock: true,
    variants: ['400g', '1kg'],
    variantPricing: {
        '400g': 2199,
        '1kg': 4999
    }
  },
  { 
    id: 4, 
    name: 'Micronized Creatine', 
    price: 1499, 
    category: 'Strength', 
    image: 'https://images.unsplash.com/photo-1593095948505-2b3658f8b34f?auto=format&fit=crop&q=80&w=400',
    inStock: false, 
    variants: ['300g', '500g', '1kg'],
    variantPricing: {
        '300g': 1499,
        '500g': 2299,
        '1kg': 3999
    }
  },
  { 
    id: 5, 
    name: 'Daily Multivitamin Pack', 
    price: 999, 
    category: 'Health', 
    image: 'https://images.unsplash.com/photo-1511688878353-3a2f5be94cd7?auto=format&fit=crop&q=80&w=400',
    inStock: true,
    variants: ['30 Pack', '90 Pack'],
    variantPricing: {
        '30 Pack': 999,
        '90 Pack': 2699
    }
  },
  { 
    id: 6, 
    name: 'Omega-3 Fish Oil', 
    price: 799, 
    category: 'Health', 
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
    inStock: true,
    variants: ['60 Softgels', '120 Softgels'],
    variantPricing: {
        '60 Softgels': 799,
        '120 Softgels': 1499
    }
  },
];

// Helper to get dates relative to now
const today = new Date();
const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 5);
const lastMonth = new Date(today); lastMonth.setDate(today.getDate() - 30);

export const MOCK_CLIENTS: Client[] = [
  { 
    id: '1', 
    name: 'Alice Johnson', 
    plan: 'Gold Member', 
    status: 'Active', 
    lastWorkout: 'Today', 
    progress: 75, 
    img: 'https://picsum.photos/100/100?random=10',
    membershipExpiry: nextWeek.toLocaleDateString(),
    isCheckedIn: true
  },
  { 
    id: '2', 
    name: 'Bob Smith', 
    plan: 'Silver Member', 
    status: 'Active', 
    lastWorkout: 'Yesterday', 
    progress: 45, 
    img: 'https://picsum.photos/100/100?random=11',
    membershipExpiry: new Date(today.getFullYear(), today.getMonth() + 2, 1).toLocaleDateString(),
    isCheckedIn: false
  },
  { 
    id: '3', 
    name: 'Charlie Brown', 
    plan: 'Bronze Member', 
    status: 'Inactive', 
    lastWorkout: '3 days ago', 
    progress: 20, 
    img: 'https://picsum.photos/100/100?random=12',
    membershipExpiry: lastMonth.toLocaleDateString(),
    isCheckedIn: false
  },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { 
      id: 'tx_123', 
      date: '01/10/2023', 
      amount: 4000.00, 
      description: 'Gold Membership (Monthly)', 
      status: 'Paid',
      startDate: '01/10/2023',
      endDate: '01/11/2023'
  },
  { 
      id: 'tx_124', 
      date: '01/09/2023', 
      amount: 4000.00, 
      description: 'Gold Membership (Monthly)', 
      status: 'Paid',
      startDate: '01/09/2023',
      endDate: '01/10/2023'
  },
];

export const MOCK_NOTICES: Notice[] = [
    {
        id: '1',
        title: 'Gym Closed for Maintenance',
        content: 'The main weight room will be closed this Sunday from 2 PM to 6 PM for equipment maintenance. Cardio area remains open.',
        date: new Date().toLocaleDateString(),
        authorName: 'Admin',
        isImportant: true
    },
    {
        id: '2',
        title: 'New Yoga Classes',
        content: 'We are starting morning Yoga sessions every Tuesday and Thursday at 7 AM. Sign up at the front desk!',
        date: new Date(Date.now() - 86400000).toLocaleDateString(),
        authorName: 'Trainer Sarah',
        isImportant: false
    }
];

export const WORKOUT_PLAN_MOCK: WorkoutDay[] = [
  { 
    day: 'Monday', 
    focus: 'Chest & Triceps', 
    exercises: [
        { name: 'Barbell Bench Press', sets: 4, reps: '8-12' },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12' },
        { name: 'Cable Chest Flys', sets: 3, reps: '12-15' },
        { name: 'Tricep Pushdowns', sets: 4, reps: '12-15' },
        { name: 'Skull Crushers', sets: 3, reps: '10-12' }
    ]
  },
  { 
    day: 'Tuesday', 
    focus: 'Back & Biceps', 
    exercises: [
        { name: 'Deadlift', sets: 4, reps: '6-8' },
        { name: 'Lat Pulldowns', sets: 4, reps: '10-12' },
        { name: 'Bent Over Rows', sets: 3, reps: '8-10' },
        { name: 'Barbell Curls', sets: 3, reps: '10-12' },
        { name: 'Hammer Curls', sets: 3, reps: '12' }
    ]
  },
  { 
    day: 'Wednesday', 
    focus: 'Active Recovery / Cardio', 
    exercises: [
        { name: 'Light Jog / Treadmill', sets: 1, reps: '30 mins' },
        { name: 'Full Body Stretching', sets: 1, reps: '15 mins' },
        { name: 'Core Planks', sets: 3, reps: '60 sec' }
    ]
  },
  { 
    day: 'Thursday', 
    focus: 'Legs', 
    exercises: [
        { name: 'Barbell Squats', sets: 4, reps: '6-10' },
        { name: 'Leg Press', sets: 4, reps: '10-12' },
        { name: 'Walking Lunges', sets: 3, reps: '12 per leg' },
        { name: 'Leg Extensions', sets: 3, reps: '15' },
        { name: 'Standing Calf Raises', sets: 4, reps: '15-20' }
    ]
  },
  { 
    day: 'Friday', 
    focus: 'Shoulders & Abs', 
    exercises: [
        { name: 'Overhead Press', sets: 4, reps: '8-10' },
        { name: 'Lateral Raises', sets: 4, reps: '12-15' },
        { name: 'Front Dumbbell Raises', sets: 3, reps: '12' },
        { name: 'Face Pulls', sets: 3, reps: '15' },
        { name: 'Hanging Leg Raises', sets: 3, reps: '10-15' }
    ]
  },
  { 
    day: 'Saturday', 
    focus: 'Functional / HIIT', 
    exercises: [
        { name: 'Kettlebell Swings', sets: 4, reps: '15' },
        { name: 'Box Jumps', sets: 3, reps: '10' },
        { name: 'Burpees', sets: 3, reps: '15' },
        { name: 'Battle Ropes', sets: 3, reps: '45 sec' }
    ]
  },
  { 
    day: 'Sunday', 
    focus: 'Rest Day', 
    exercises: [
        { name: 'Rest', sets: 0, reps: 'Relax & Recover' }
    ]
  },
];
