import React, { useState } from 'react';
import { Heart, Gift, BookOpen, GraduationCap } from 'lucide-react';

export default function Donate() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(1000);
  const [customAmount, setCustomAmount] = useState<string>('');

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedAmount(null);
    setCustomAmount(e.target.value);
  };

  const currentAmount = selectedAmount !== null ? selectedAmount : (parseInt(customAmount) || 0);

  return (
    <div className="flex-1 flex flex-col pt-8 pb-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 w-full">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-500 mb-6 shadow-sm">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-serif text-gray-900 mb-4 tracking-tight">
            Support the Arunella Fund
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your generous contribution helps us provide essential educational support, resources, and hope to students across Sri Lanka. Every donation makes a direct impact.
          </p>
        </div>

        {/* Content Split */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Donation Form */}
          <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose an amount</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[1000, 2000, 5000, 10000].map((amount) => (
                <button
                  key={amount}
                  onClick={() => {
                    setSelectedAmount(amount);
                    setCustomAmount('');
                  }}
                  className={`py-3 px-4 rounded-xl text-center font-semibold transition-all duration-200 border-2 ${
                    selectedAmount === amount
                      ? 'border-[#F4A228] bg-[#F4A228]/10 text-[#E05C1A]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-[#F4A228]/50 hover:bg-gray-50'
                  }`}
                >
                  LKR {amount.toLocaleString()}
                </button>
              ))}
            </div>

            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Amount (LKR)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  Rs.
                </span>
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={customAmount}
                  onChange={handleCustomAmountChange}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F4A228]/50 focus:border-[#F4A228] transition-colors text-lg"
                />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600 font-medium">Total Donation</span>
                <span className="text-3xl font-bold text-gray-900">
                  LKR {currentAmount.toLocaleString()}
                </span>
              </div>
              
              <button 
                className="w-full py-4 bg-gradient-to-r from-[#F4A228] to-[#E05C1A] text-white rounded-xl font-bold text-lg shadow-[0_4px_16px_rgba(244,162,40,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                onClick={() => alert(`Thank you for your intent to donate LKR ${currentAmount}! Payment processing is coming soon.`)}
              >
                <Heart className="w-5 h-5 fill-current" />
                Proceed to Donate
              </button>
              <p className="text-center text-sm text-gray-500 mt-4">
                Secure payment processing will be available soon.
              </p>
            </div>
          </div>

          {/* Impact Info */}
          <div className="w-full lg:w-[350px] space-y-6">
            <div className="bg-gradient-to-br from-[#0D1B2A] to-[#1a3a5c] rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle,rgba(244,162,40,0.2)_0%,transparent_70%)] rounded-full -translate-y-1/2 translate-x-1/2" />
              <h3 className="text-xl font-bold mb-6 relative z-10">Your impact</h3>
              
              <div className="space-y-6 relative z-10">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-[#F4A228]" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Educational Materials</h4>
                    <p className="text-sm text-white/70 leading-relaxed">Providing books, stationary, and learning aids for underprivileged students.</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5 text-[#F4A228]" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Scholarships</h4>
                    <p className="text-sm text-white/70 leading-relaxed">Direct financial support for covering school fees and exam expenses.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5 text-[#F4A228]" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Infrastructure</h4>
                    <p className="text-sm text-white/70 leading-relaxed">Improving school facilities, libraries, and laboratories in rural areas.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm text-center">
              <p className="text-gray-600 font-medium mb-1">Questions about donations?</p>
              <a href="#" className="text-[#1A6FA8] hover:underline font-semibold">Contact our support team</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
