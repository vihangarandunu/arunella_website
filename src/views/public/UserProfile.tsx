import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../supabase';
import { Ticket, ShoppingBag, Calendar, MapPin, CheckCircle, Package, ExternalLink, Loader2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function UserProfile() {
  const { user, userData } = useAuth();
  const [activeTab, setActiveTab] = useState<'tickets' | 'orders'>('tickets');
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && activeTab === 'tickets') {
      fetchTickets();
    }
  }, [user, activeTab]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ticket_bookings')
        .select(`
          *,
          ticket_tiers (name),
          events (title, date, location)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 w-full flex-1">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="bg-[#0D1B2A] text-white p-8 md:p-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F4A228] to-[#E05C1A] flex items-center justify-center text-4xl shadow-lg border-4 border-white/10 shrink-0">
            {userData?.name ? userData.name.charAt(0).toUpperCase() : '👤'}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-black font-serif mb-1">{userData?.name || 'Loading Profile...'}</h1>
            <p className="text-white/70 font-medium tracking-wide flex items-center justify-center md:justify-start gap-2">
              {userData?.email}
              {userData?.role === 'public' && userData?.reg_no && (
                <span className="px-2 py-0.5 bg-white/20 rounded-md text-xs font-bold text-white uppercase ml-2">
                  Uni Student: {userData.reg_no}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-100 px-4 md:px-8">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`py-4 px-6 font-bold flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'tickets' ? 'border-[#0D1B2A] text-[#0D1B2A]' : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <Ticket className="w-5 h-5" /> My Tickets
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-4 px-6 font-bold flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'orders' ? 'border-[#0D1B2A] text-[#0D1B2A]' : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <ShoppingBag className="w-5 h-5" /> My Orders
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'tickets' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Upcoming Events</h2>
              <span className="text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {tickets.length} Ticket{tickets.length !== 1 ? 's' : ''}
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#F4A228]" />
                <p>Loading your tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                <div className="text-6xl mb-4 grayscale opacity-50">🎟️</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No tickets found</h3>
                <p className="text-gray-500 mb-6">You haven't purchased any event tickets yet.</p>
                <a href="/events" className="px-6 py-3 bg-[#0D1B2A] text-white font-bold rounded-xl hover:bg-[#1a2d45] transition-colors inline-block shadow-sm">
                  Browse Events
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tickets.map(ticket => {
                  const eventDate = new Date(ticket.events.date);
                  return (
                    <div key={ticket.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                      <div className={`p-6 border-b border-gray-100 ${ticket.scanned ? 'bg-gray-50' : 'bg-gradient-to-br from-[#0D1B2A] to-[#1a3a5c] text-white'}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div className={`text-xs font-bold uppercase tracking-widest px-2 py-1 rounded-md ${ticket.scanned ? 'bg-gray-200 text-gray-500' : 'bg-white/20 text-white'}`}>
                            {ticket.ticket_tiers.name}
                          </div>
                          {ticket.scanned ? (
                            <div className="flex items-center gap-1 text-xs font-bold text-gray-500 uppercase">
                              <CheckCircle className="w-4 h-4" /> Used
                            </div>
                          ) : (
                            <div className="text-xs font-bold text-[#F4A228] uppercase">Valid Entry</div>
                          )}
                        </div>
                        <h3 className={`text-xl font-bold mb-1 ${ticket.scanned ? 'text-gray-900' : 'text-white'}`}>{ticket.events.title}</h3>
                        <p className={`text-sm opacity-90 ${ticket.scanned ? 'text-gray-500' : 'text-gray-300'}`}>{ticket.customer_name}</p>
                      </div>
                      
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-3 mb-6">
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                            <span className="font-medium">{eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="flex items-start gap-3 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            <span className="font-medium">{ticket.events.location}</span>
                          </div>
                        </div>
                        
                        <div className="pt-6 border-t border-dashed border-gray-200 flex flex-col items-center justify-center relative">
                          {ticket.scanned ? (
                            <div className="w-48 h-48 bg-gray-100 rounded-2xl flex flex-col items-center justify-center border-2 border-gray-200 text-gray-400 mb-2">
                              <CheckCircle className="w-12 h-12 mb-2" />
                              <span className="font-bold text-sm tracking-widest uppercase">Scanned at Gate</span>
                              <span className="text-xs mt-1">{new Date(ticket.scanned_at).toLocaleDateString()}</span>
                            </div>
                          ) : (
                            <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 mb-2">
                              <QRCodeSVG 
                                value={ticket.qr_code_data} 
                                size={180}
                                level="H"
                                includeMargin={false}
                                fgColor="#0D1B2A"
                              />
                            </div>
                          )}
                          <div className="text-[10px] text-gray-400 font-mono tracking-widest mt-2 bg-gray-50 px-3 py-1 rounded-md">
                            ID: {ticket.id.slice(0, 8).toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Recent Shop Orders</h2>
            </div>
            
            <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
               <div className="absolute -right-12 -top-12 text-[#F4A228] opacity-5">
                 <Package className="w-64 h-64" />
               </div>
               
               <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                 <ShoppingBag className="w-8 h-8 text-gray-400" />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-2">No recent orders</h3>
               <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                 When you purchase accessories or items from our online store, your order history and tracking status will appear here.
               </p>
               <a href="/shop" className="px-6 py-3 bg-[#0D1B2A] text-white font-bold rounded-xl hover:bg-[#1a2d45] transition-colors inline-block shadow-sm">
                 Visit the Store
               </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
