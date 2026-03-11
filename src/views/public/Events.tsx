import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, Ticket, Loader2 } from 'lucide-react';
import { supabase } from '../../supabase';
import { cn } from '../../lib/utils';

export default function Events() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2026');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const { data: eventsData, error } = await supabase
          .from('events')
          .select('*')
          .eq('program_year', selectedYear);
          
        if (error) throw error;
        
        const formattedEvents = (eventsData || []).map(doc => {
          const data = doc;
          const dateObj = new Date(data.date);
          return {
            id: doc.id,
            ...data,
            dateStr: dateObj.getDate().toString(),
            monthStr: dateObj.toLocaleString('default', { month: 'short' }),
            timeStr: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });
        
        // Add UI colors
        const styles = [
          { bg: 'from-[#0D1B2A] to-[#1a3a5c]', accent: 'bg-[#F4A228] text-[#0D1B2A]', btn: 'bg-[#F4A228] text-[#0D1B2A] hover:bg-[#e0921f]' },
          { bg: 'from-[#1a3a2a] to-[#0d2235]', accent: 'bg-[#4FB3E8] text-white', btn: 'bg-[#4FB3E8] text-white hover:bg-[#3ba1d6]' }
        ];
        
        const eventsWithStyles = formattedEvents.map((e, i) => ({ ...e, ...styles[i % styles.length] }));
        setEvents(eventsWithStyles);
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [selectedYear]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black font-serif text-gray-900 mb-2">Upcoming Events</h1>
          <p className="text-gray-500">Attend our shows and fundraisers to support O/L students across Sri Lanka</p>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-500">Program Year:</span>
          <select 
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-white border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-[#0D1B2A] focus:border-[#0D1B2A] block p-2.5 font-bold shadow-sm"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#F4A228]" />
          <p>Loading events...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🎟️</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No events found for {selectedYear}</h3>
          <p className="text-gray-500">Check back later or select a different year.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {events.map(event => (
            <div key={event.id} className={cn("rounded-3xl p-8 flex flex-col md:flex-row gap-8 items-start md:items-center text-white bg-gradient-to-br shadow-xl", event.bg)}>
              
              <div className={cn("rounded-2xl p-6 text-center min-w-[100px] shadow-inner", event.accent)}>
                <div className="text-4xl font-black font-serif leading-none mb-1">{event.dateStr}</div>
                <div className="text-sm uppercase tracking-widest font-bold opacity-90">{event.monthStr}</div>
              </div>

              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-2">{event.title}</h3>
                <p className="text-white/70 mb-6 leading-relaxed">{event.description}</p>
                
                <div className="flex flex-wrap gap-6 text-sm text-white/80 font-medium">
                  <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {event.location}</div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {event.timeStr}</div>
                  <div className="flex items-center gap-2"><Ticket className="w-4 h-4" /> Seats available</div>
                </div>
              </div>

              {new Date(event.date) >= new Date() ? (
                <Link to={`/events/${event.id}/book`} className={cn("px-8 py-4 rounded-xl font-bold transition-colors shrink-0 w-full md:w-auto text-center shadow-lg", event.btn)}>
                  Buy Tickets
                  <span className="block text-xs font-medium opacity-80 mt-1">
                    LKR {event.ticket_prices ? event.ticket_prices.join(' / ') : event.ticket_price}
                  </span>
                </Link>
              ) : (
                <div className="px-8 py-4 rounded-xl font-bold bg-black/20 text-white/60 shrink-0 w-full md:w-auto text-center border border-white/10">
                  Event Concluded
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
