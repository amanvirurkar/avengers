
import React, { useState } from 'react';
import { Check, CreditCard, Star, Calendar, Shield, CheckCircle, Download, Printer } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../constants';
import { User, MembershipPlan, Transaction } from '../types';

interface MembershipProps {
  user: User;
  onUpdateUser: (user: User) => void;
}

export const Membership: React.FC<MembershipProps> = ({ user, onUpdateUser }) => {
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Yearly'>('Monthly');
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  
  // Payment Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Store purchase receipt data
  const [currentReceipt, setCurrentReceipt] = useState<Transaction | null>(null);

  const handleSelectPlan = (plan: MembershipPlan) => {
    setSelectedPlan(plan);
    setShowPayment(true);
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate Payment
    setTimeout(() => {
        setIsProcessing(false);
        
        // 1. Calculate Dates
        const now = new Date();
        const durationDays = billingCycle === 'Monthly' ? 30 : 365;
        const expiryDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

        const startStr = now.toLocaleDateString();
        const endStr = expiryDate.toLocaleDateString();
        const amount = billingCycle === 'Monthly' ? selectedPlan!.monthlyPrice : selectedPlan!.yearlyPrice;

        // 2. Create Receipt / Transaction Object
        const newTransaction: Transaction = {
            id: `TX-${Date.now()}`,
            userId: user.id,
            userName: user.name,
            date: startStr,
            amount: amount,
            description: `${selectedPlan?.name} Membership (${billingCycle})`,
            status: 'Paid',
            startDate: startStr,
            endDate: endStr,
            paymentMethod: 'Card'
        };

        setCurrentReceipt(newTransaction);
        
        // 3. Save Transaction to LocalStorage
        try {
            const existingTxStr = localStorage.getItem('avengers_transactions');
            const existingTx = existingTxStr ? JSON.parse(existingTxStr) : [];
            localStorage.setItem('avengers_transactions', JSON.stringify([newTransaction, ...existingTx]));
        } catch (err) {
            console.error("Failed to save transaction history", err);
        }

        // 4. Update User Data
        setSuccess(true);
        const updatedUser: User = {
            ...user,
            membershipTier: selectedPlan?.name as any,
            membershipFrequency: billingCycle,
            membershipStatus: 'Active',
            membershipExpiry: endStr
        };
        onUpdateUser(updatedUser);

    }, 1500);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  if (showPayment && selectedPlan) {
      if (success && currentReceipt) {
          return (
              <div className="max-w-xl mx-auto mt-10 animate-fade-in">
                  {/* Receipt Container - Printable Area */}
                  <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 relative print:shadow-none print:border-2 print:border-black">
                      {/* Receipt Header */}
                      <div className="text-center border-b border-gray-200 pb-6 mb-6">
                          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 print:hidden">
                              <CheckCircle className="w-8 h-8" />
                          </div>
                          <h2 className="text-2xl font-extrabold text-gray-900 uppercase tracking-widest">Payment Receipt</h2>
                          <p className="text-gray-500 text-sm mt-1">Avengers Gym Management</p>
                      </div>

                      {/* Transaction Details */}
                      <div className="space-y-4 mb-8">
                          <div className="flex justify-between">
                              <span className="text-gray-500">Transaction ID</span>
                              <span className="font-mono font-medium text-gray-900">{currentReceipt.id}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">Date</span>
                              <span className="font-medium text-gray-900">{currentReceipt.date}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">Member Name</span>
                              <span className="font-medium text-gray-900">{currentReceipt.userName}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">Payment Method</span>
                              <span className="font-medium text-gray-900">Credit Card (**** {cardNumber.slice(-4)})</span>
                          </div>
                      </div>

                      {/* Line Item */}
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-6 print:bg-transparent print:border-black">
                          <div className="flex justify-between items-start mb-2">
                              <div>
                                  <p className="font-bold text-gray-900">{currentReceipt.description}</p>
                                  <p className="text-xs text-gray-500">Valid: {currentReceipt.startDate} - {currentReceipt.endDate}</p>
                              </div>
                              <span className="font-bold text-gray-900">₹{currentReceipt.amount.toFixed(2)}</span>
                          </div>
                          <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between font-extrabold text-lg">
                              <span>Total Paid</span>
                              <span className="text-primary-600 print:text-black">₹{currentReceipt.amount.toFixed(2)}</span>
                          </div>
                      </div>

                      {/* Footer Info */}
                      <div className="text-center text-xs text-gray-400 print:text-black">
                          <p>Thank you for your purchase!</p>
                          <p>Questions? Contact support@avengersgym.com</p>
                      </div>
                  </div>

                  {/* Actions (Hidden in Print) */}
                  <div className="flex flex-col sm:flex-row gap-4 mt-6 print:hidden">
                      <button 
                        onClick={handlePrintReceipt}
                        className="flex-1 bg-gray-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors flex items-center justify-center"
                      >
                          <Printer className="w-5 h-5 mr-2" /> Download / Print
                      </button>
                      <button 
                        onClick={() => {
                            setShowPayment(false);
                            setSuccess(false);
                            setSelectedPlan(null);
                            setCurrentReceipt(null);
                        }}
                        className="flex-1 bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-50 transition-colors"
                      >
                          Go to Dashboard
                      </button>
                  </div>
              </div>
          )
      }

      return (
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden animate-scale-in mt-6">
              <div className="bg-gray-900 p-6 text-white">
                  <h2 className="text-xl font-bold">Secure Checkout</h2>
                  <div className="flex justify-between items-center mt-2 opacity-90">
                      <span>{selectedPlan.name} Plan ({billingCycle})</span>
                      <span className="text-xl font-bold">
                          ₹{billingCycle === 'Monthly' ? selectedPlan.monthlyPrice : selectedPlan.yearlyPrice}
                      </span>
                  </div>
              </div>
              <div className="p-6">
                  <form onSubmit={handlePayment} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Cardholder Name</label>
                            <input 
                                type="text" 
                                required
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Card Number</label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input 
                                    type="text" 
                                    required
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="0000 0000 0000 0000"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Expiry</label>
                                <input 
                                    type="text" 
                                    required
                                    value={expiry}
                                    onChange={(e) => setExpiry(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="MM/YY"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">CVV</label>
                                <input 
                                    type="text" 
                                    required
                                    value={cvv}
                                    onChange={(e) => setCvv(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                    placeholder="123"
                                />
                            </div>
                        </div>

                        <div className="flex space-x-3 pt-4">
                            <button 
                                type="button"
                                onClick={() => setShowPayment(false)}
                                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={isProcessing}
                                className="flex-1 py-3 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700 transition-colors disabled:opacity-50 flex justify-center items-center"
                            >
                                {isProcessing ? (
                                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                ) : (
                                    `Pay ₹${billingCycle === 'Monthly' ? selectedPlan.monthlyPrice : selectedPlan.yearlyPrice}`
                                )}
                            </button>
                        </div>
                  </form>
              </div>
          </div>
      );
  }

  return (
    <div className="space-y-8 animate-fade-in print:hidden">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Membership</h1>
        <p className="text-gray-500 mb-8">Unlock full access to gym facilities, classes, and more. Choose the plan that fits your goals.</p>
        
        {/* Toggle */}
        <div className="inline-flex bg-white rounded-full p-1 border border-gray-200 shadow-sm mb-8">
            <button 
                onClick={() => setBillingCycle('Monthly')}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${billingCycle === 'Monthly' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:text-gray-900'}`}
            >
                Monthly
            </button>
            <button 
                onClick={() => setBillingCycle('Yearly')}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all flex items-center ${billingCycle === 'Yearly' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:text-gray-900'}`}
            >
                Yearly <span className="ml-2 bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full uppercase">Save 20%</span>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {MEMBERSHIP_PLANS.map((plan) => {
            const isCurrentPlan = user.membershipTier === plan.name && user.membershipStatus === 'Active';
            const price = billingCycle === 'Monthly' ? plan.monthlyPrice : plan.yearlyPrice;
            
            return (
                <div key={plan.id} className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-transform hover:-translate-y-1 flex flex-col ${isCurrentPlan ? 'border-primary-500 ring-4 ring-primary-50' : 'border-gray-100'}`}>
                    {isCurrentPlan && (
                        <div className="bg-primary-500 text-white text-center text-xs font-bold py-1 uppercase tracking-wider">
                            Current Plan
                        </div>
                    )}
                    <div className="p-8 flex-1">
                        <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-4 ${plan.color}`}>
                            {plan.name}
                        </div>
                        <div className="flex items-baseline mb-6">
                            <span className="text-4xl font-extrabold text-gray-900">₹{price}</span>
                            <span className="text-gray-500 ml-2">/{billingCycle === 'Monthly' ? 'mo' : 'yr'}</span>
                        </div>
                        <p className="text-sm text-gray-500 mb-6 pb-6 border-b border-gray-100">
                            Perfect for those who want {plan.name === 'Bronze' ? 'the basics' : plan.name === 'Silver' ? 'more flexibility' : 'everything'}.
                        </p>
                        <ul className="space-y-4">
                            {plan.features.map((feature, idx) => (
                                <li key={idx} className="flex items-start">
                                    <Check className="w-5 h-5 text-primary-600 mr-3 flex-shrink-0" />
                                    <span className="text-sm text-gray-700">{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="p-6 bg-gray-50 border-t border-gray-100">
                        <button 
                            onClick={() => handleSelectPlan(plan)}
                            disabled={isCurrentPlan}
                            className={`w-full py-3 rounded-xl font-bold transition-colors ${
                                isCurrentPlan 
                                ? 'bg-gray-200 text-gray-500 cursor-default'
                                : 'bg-gray-900 text-white hover:bg-gray-800 shadow-lg shadow-gray-200'
                            }`}
                        >
                            {isCurrentPlan ? 'Active' : 'Choose Plan'}
                        </button>
                    </div>
                </div>
            );
        })}
      </div>

      <div className="mt-12 bg-blue-50 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between border border-blue-100">
          <div className="flex items-center mb-6 md:mb-0">
             <div className="bg-white p-3 rounded-full shadow-sm mr-4 text-blue-600">
                 <Shield className="w-8 h-8" />
             </div>
             <div>
                 <h3 className="text-lg font-bold text-gray-900">100% Satisfaction Guarantee</h3>
                 <p className="text-gray-600">Cancel anytime. No hidden fees. Full refund within 7 days.</p>
             </div>
          </div>
          <div className="text-sm text-gray-500">
              Need help? <a href="#" className="text-primary-600 font-bold hover:underline">Contact Support</a>
          </div>
      </div>
    </div>
  );
};
