import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Ticket, CreditCard, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

export default function EventBooking() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  
  const [event, setEvent] = useState<any>(null);
  const [tiers, setTiers] = useState<any[]>([]);
  const [selectedTier, setSelectedTier] = useState<any>(null);
  
  const [quantity, setQuantity] = useState(1);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  useEffect(() => {
    // Only load if logged in
    if (!user) {
      navigate('/event-signin', { state: { eventId } });
      return;
    }
    
    const fetchEventDetails = async () => {
      try {
        const [eventRes, tiersRes] = await Promise.all([
          supabase.from('events').select('*').eq('id', eventId).single(),
          supabase.from('ticket_tiers').select('*').eq('event_id', eventId).order('price', { ascending: true })
        ]);
        
        if (eventRes.error) throw eventRes.error;
        if (tiersRes.error) throw tiersRes.error;
        
        setEvent(eventRes.data);
        setTiers(tiersRes.data || []);
      } catch (err: any) {
        console.error("Error fetching event details:", err);
        setErrorMessage("Failed to load event details.");
      }
    };
    
    fetchEventDetails();
  }, [eventId, user, navigate]);

  const handleTierSelect = (tier: any) => {
    setSelectedTier(tier);
    setQuantity(1); // Reset quantity
    setErrorMessage('');
  };

  const handleBookTicket = async () => {
    if (!selectedTier || !user || !userData) return;
    
    // Validations
    if (selectedTier.requires_uni_email) {
      if (!userData.email.toLowerCase().includes('.ac.lk')) { // Basic uni email check
        setErrorMessage("This ticket tier requires a valid university email address (.ac.lk).");
        return;
      }
    }
    
    if (selectedTier.max_per_user && quantity > selectedTier.max_per_user) {
      setErrorMessage(`You can only purchase a maximum of ${selectedTier.max_per_user} tickets for this tier.`);
      return;
    }
    
    const available = selectedTier.online_capacity - selectedTier.tickets_sold_online;
    if (quantity > available) {
      setErrorMessage(`Only ${available} tickets left in this tier.`);
      return;
    }
    
    setBookingStatus('loading');
    
    try {
      // In a real app we would integrate Stripe here.
      // For now, we directly call our postgres function to do a locked transfer.
      
      const { data, error } = await supabase.rpc('process_ticket_booking', {
        p_event_id: eventId,
        p_ticket_tier_id: selectedTier.id,
        p_user_id: user.id,
        p_customer_name: userData.name,
        p_customer_email: userData.email,
        p_customer_phone: userData.mobileNumber || 'N/A',
        p_quantity: quantity,
        p_total_price: selectedTier.price * quantity
      });
      
      if (error) throw error;
      
      setBookingStatus('success');
      setTimeout(() => navigate('/profile'), 2000); // Redirect to user profile
      
    } catch (err: any) {
      console.error("Booking error:", err);
      setBookingStatus('error');
      setErrorMessage(err.message || "An error occurred while booking your ticket. Please try again.");
    }
  };

  if (!event) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="flex-1 bg-gray-50 flex flex-col pt-8 pb-20">
      <div className="max-w-3xl mx-auto w-full px-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-[#0D1B2A] text-white p-8">
            <h1 className="text-3xl font-bold font-serif mb-2">{event.title}</h1>
            <p className="text-white/70">{event.location} • {new Date(event.date).toLocaleDateString()}</p>
          </div>
          
          <div className="p-8">
            {bookingStatus === 'success' ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 text-green-600 rounded-full mb-6">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
                <p className="text-gray-500 mb-6">Redirecting to your tickets...</p>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Tickets</h2>
                
                {errorMessage && (
                  <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600 flex items-start gap-3 text-sm font-medium">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>{errorMessage}</p>
                  </div>
                )}
                
                <div className="space-y-4 mb-8">
                  {tiers.map(tier => {
                    const available = tier.online_capacity - (tier.tickets_sold_online || 0);
                    const isSoldOut = available <= 0;
                    
                    return (
                      <div 
                        key={tier.id}
                        onClick={() => !isSoldOut && handleTierSelect(tier)}
                        className={`p-5 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isSoldOut 
                            ? 'opacity-50 bg-gray-50 border-gray-100 cursor-not-allowed' 
                            : selectedTier?.id === tier.id 
                              ? 'border-[#F4A228] bg-[#F4A228]/5' 
                              : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-gray-900 flex items-center gap-2">
                            {tier.name}
                            {tier.requires_uni_email && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase">Uni Only</span>}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            {isSoldOut ? 'Sold Out' : `${available} tickets left`}
                          </div>
                        </div>
                        <div className="text-xl font-bold text-gray-900">
                          {tier.price > 0 ? `LKR ${tier.price.toLocaleString()}` : 'Free'}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {selectedTier && (
                  <div className="border-t border-gray-100 pt-8">
                    <div className="flex items-center justify-between mb-8">
                      <span className="font-bold text-gray-900">Quantity</span>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-200"
                        >-</button>
                        <span className="text-xl font-bold w-4 text-center">{quantity}</span>
                        <button 
                          onClick={() => {
                            const maxAllowed = selectedTier.max_per_user 
                              ? Math.min(selectedTier.max_per_user, selectedTier.online_capacity - selectedTier.tickets_sold_online)
                              : (selectedTier.online_capacity - selectedTier.tickets_sold_online);
                              
                            setQuantity(Math.min(maxAllowed, quantity + 1));
                          }}
                          className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-200"
                        >+</button>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-6 rounded-xl mb-8">
                      <div className="flex justify-between mb-2 text-sm">
                        <span className="text-gray-600">{selectedTier.name} x {quantity}</span>
                        <span className="font-medium text-gray-900">LKR {(selectedTier.price * quantity).toLocaleString()}</span>
                      </div>
                      <div className="border-t border-gray-200 my-4"></div>
                      <div className="flex justify-between font-bold">
                        <span className="text-gray-900">Total</span>
                        <span className="text-xl text-[#F4A228]">LKR {(selectedTier.price * quantity).toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={handleBookTicket}
                      disabled={bookingStatus === 'loading'}
                      className="w-full py-4 bg-[#0D1B2A] text-white rounded-xl font-bold text-lg hover:bg-[#1a2d45] transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {bookingStatus === 'loading' ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                      ) : (
                        <><CreditCard className="w-5 h-5" /> Confirm & Pay</>
                      )}
                    </button>
                    <p className="text-center text-xs text-gray-400 mt-4">
                      By proceeding, you agree to our terms and conditions.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
