import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { Plus, Ticket, Calendar, MapPin, Loader2, Save, X, DollarSign } from 'lucide-react';

export default function EventsManagementTab({ programYear }: { programYear: string }) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [savingEvent, setSavingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
  });
  
  // Tiers that will be built after the event is saved
  const [tiers, setTiers] = useState([
    { name: 'University Student (Limits: 1)', price: 150, capacity: 150, requires_uni: true, max_per_user: 1 },
    { name: 'Standard General', price: 500, capacity: 200, requires_uni: false, max_per_user: null },
    { name: 'VIP Pass', price: 1000, capacity: 50, requires_uni: false, max_per_user: null },
    { name: 'Sponsor Gold', price: 3000, capacity: 20, requires_uni: false, max_per_user: null },
    { name: 'Sponsor Diamond', price: 5000, capacity: 10, requires_uni: false, max_per_user: null }
  ]);

  useEffect(() => {
    fetchEvents();
  }, [programYear]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*, ticket_tiers(*)')
        .eq('program_year', programYear)
        .order('date', { ascending: false });
        
      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      // 1. Combine Date + Time
      const eventDateTime = new Date(`${newEvent.date}T${newEvent.time}`).toISOString();
      
      const { data: createdEvent, error: eventError } = await supabase
        .from('events')
        .insert({
          title: newEvent.title,
          description: newEvent.description,
          date: eventDateTime,
          location: newEvent.location,
          program_year: programYear
        })
        .select()
        .single();
        
      if (eventError || !createdEvent) throw eventError;
      
      // 2. Insert Tiers for the event
      const tiersToInsert = tiers.map(t => ({
        event_id: createdEvent.id,
        name: t.name,
        price: t.price,
        online_capacity: t.capacity,
        requires_uni_email: t.requires_uni,
        max_per_user: t.max_per_user
      }));
      
      const { error: tiersError } = await supabase
        .from('ticket_tiers')
        .insert(tiersToInsert);
        
      if (tiersError) throw tiersError;
      
      // Success!
      setIsCreatingEvent(false);
      setNewEvent({ title: '', description: '', date: '', time: '', location: '' });
      fetchEvents();
      
    } catch (error) {
      console.error("Failed to save event:", error);
      alert("Error saving event. Please check the console.");
    } finally {
      setSavingEvent(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Events & Tickets</h2>
          <p className="text-sm text-gray-500 mt-1">Manage event instances and ticket capacities</p>
        </div>
        {!isCreatingEvent && (
          <button 
            onClick={() => setIsCreatingEvent(true)}
            className="px-4 py-2 bg-[#0D1B2A] text-white font-bold rounded-xl hover:bg-[#1a2d45] transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Create Event
          </button>
        )}
      </div>

      {isCreatingEvent ? (
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
            <h3 className="font-bold text-xl text-gray-900">New Event Setup</h3>
            <button onClick={() => setIsCreatingEvent(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSaveEvent} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold tracking-widest text-gray-500 uppercase mb-2">Event Title</label>
                <input required type="text" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" placeholder="e.g. Arunella Annual Musical Show" />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-bold tracking-widest text-gray-500 uppercase mb-2">Description</label>
                <textarea required rows={3} value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" placeholder="Tell people what this event is about..." />
              </div>

              <div>
                <label className="block text-sm font-bold tracking-widest text-gray-500 uppercase mb-2">Date</label>
                <input required type="date" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" />
              </div>
              
              <div>
                <label className="block text-sm font-bold tracking-widest text-gray-500 uppercase mb-2">Gate Time</label>
                <input required type="time" value={newEvent.time} onChange={e => setNewEvent({...newEvent, time: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-bold tracking-widest text-gray-500 uppercase mb-2">Location Name</label>
                <input required type="text" value={newEvent.location} onChange={e => setNewEvent({...newEvent, location: e.target.value})} className="w-full border border-gray-300 rounded-xl p-3 focus:ring-[#0D1B2A] focus:border-[#0D1B2A]" placeholder="e.g. BMICH, Colombo 07" />
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#F4A228]" /> Standard Ticket Tiers
              </h4>
              <p className="text-sm text-gray-500 mb-4">
                Creating an event automatically provisions these default tiers and online limits.
              </p>
              
              <div className="space-y-3">
                {tiers.map((tier, idx) => (
                  <div key={idx} className="flex flex-wrap md:flex-nowrap items-center gap-4 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex-1 min-w-[200px] font-medium text-gray-900">{tier.name}</div>
                    <div className="w-32 flex items-center bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                      <DollarSign className="w-4 h-4 text-gray-400 mr-1" />
                      <input 
                        type="number" 
                        value={tier.price} 
                        onChange={(e) => {
                          const newTiers = [...tiers];
                          newTiers[idx].price = Number(e.target.value);
                          setTiers(newTiers);
                        }}
                        className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm font-bold"
                      />
                    </div>
                    <div className="w-40 flex items-center bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 text-sm">
                      <span className="text-gray-500 mr-2 whitespace-nowrap">Online Cap:</span>
                      <input 
                        type="number" 
                        value={tier.capacity} 
                        onChange={(e) => {
                          const newTiers = [...tiers];
                          newTiers[idx].capacity = Number(e.target.value);
                          setTiers(newTiers);
                        }}
                        className="w-full bg-transparent border-none p-0 focus:ring-0 text-gray-900 font-bold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
              <button 
                type="button" 
                onClick={() => setIsCreatingEvent(false)}
                className="px-6 py-3 font-bold text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={savingEvent}
                className="px-6 py-3 border border-transparent font-bold text-white bg-[#0D1B2A] rounded-xl hover:bg-[#1a2d45] disabled:opacity-50 flex items-center gap-2 shadow-sm"
              >
                {savingEvent ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Save & Publish Event
              </button>
            </div>
          </form>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 border border-dashed border-gray-200 rounded-3xl">
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#F4A228]" />
          <p>Loading active events...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
          <div className="text-6xl mb-4 grayscale opacity-50">🎪</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Events Found</h3>
          <p className="text-gray-500 max-w-sm mx-auto">There are no events registered for {programYear}. Click the button above to create one.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {events.map(event => {
            const dateObj = new Date(event.date);
            const totalCapacity = event.ticket_tiers?.reduce((acc: number, t: any) => acc + t.online_capacity, 0) || 0;
            const totalSold = event.ticket_tiers?.reduce((acc: number, t: any) => acc + t.tickets_sold_online, 0) || 0;
            const fillPercentage = totalCapacity ? Math.round((totalSold / totalCapacity) * 100) : 0;
            
            return (
              <div key={event.id} className="bg-white border text-left border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="bg-[#0D1B2A] text-white p-6 md:p-8 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">{event.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                      <div className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {event.location}</div>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 bg-white/10 p-4 rounded-2xl min-w-[200px]">
                    <div className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">Online Capacity</div>
                    <div className="flex items-end justify-between mb-2">
                      <div className="text-2xl font-black">{totalSold} <span className="text-sm font-medium text-gray-400">/ {totalCapacity}</span></div>
                      <div className="text-sm font-bold text-[#F4A228]">{fillPercentage}% Sold</div>
                    </div>
                    <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden">
                      <div className="bg-[#F4A228] h-2 rounded-full" style={{ width: `${fillPercentage}%` }}></div>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 md:p-8 bg-gray-50">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 px-2">Ticket Tiers Configuration</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {event.ticket_tiers?.map((tier: any) => {
                      const tierFill = tier.online_capacity ? Math.round((tier.tickets_sold_online / tier.online_capacity) * 100) : 0;
                      return (
                        <div key={tier.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                          <div className="flex justify-between items-start mb-4">
                            <span className="font-bold text-gray-900 pr-2">{tier.name}</span>
                            <span className="font-bold text-[#27AE60] bg-green-50 px-2 py-0.5 rounded-lg text-sm shrink-0">LKR {tier.price}</span>
                          </div>
                          
                          <div className="space-y-3">
                             <div className="flex justify-between text-sm">
                               <span className="text-gray-500">Sold Online</span>
                               <span className="font-bold text-gray-900">{tier.tickets_sold_online} / {tier.online_capacity}</span>
                             </div>
                             
                             <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                               <div className="bg-[#0D1B2A] h-1.5 rounded-full" style={{ width: `${tierFill}%` }}></div>
                             </div>
                             
                             {tier.requires_uni_email && (
                               <div className="text-[10px] font-bold uppercase tracking-wide text-[#F4A228] bg-orange-50 inline-block px-2 py-1 rounded-md mt-2">
                                 University Verfication Req.
                               </div>
                             )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
