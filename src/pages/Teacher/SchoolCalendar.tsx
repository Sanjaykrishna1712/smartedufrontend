import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import type { View } from 'react-big-calendar'; // Type-only import
import moment from 'moment';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  AlertCircle,
  BookOpen,
  Users,
  Bell,
  Clock,
  MapPin,
  Edit,
  Trash2,
  CheckSquare,
  School,
} from 'lucide-react';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import Modal from '../../components/UI/Modal';
import Button from '../../components/UI/Button';
import Toast from '../../components/UI/Toast';

const localizer = momentLocalizer(moment);
interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  start: Date;
  end: Date;
  type: 'class' | 'exam' | 'meeting' | 'event' | 'holiday';
  teacher?: string;
  class?: string;
  location?: string;
  participants?: string[];
  color: string;
  audience?: string;
  priority?: 'low' | 'medium' | 'high';
  createdBy?: string;
  school_id: string; // Added school_id field
}

const SchoolCalendar: React.FC = () => {
  // States
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<View>('month');
  const [filterType, setFilterType] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: '',
    description: '',
    type: 'class',
    start: new Date(),
    end: new Date(Date.now() + 60 * 60 * 1000),
    teacher: '',
    class: '',
    location: '',
    school_id: '', // Added school_id to initial state
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Auth context
  const { user } = useAuth();

  // API configuration
  const API_URL = import.meta.env.VITE_API_URL || 'https://smartedubackend-1.onrender.com';
  
  // Create axios instance with auth header
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });

  // Fetch events on mount and when dependencies change
  useEffect(() => {
    fetchEvents();
  }, [currentDate, filterType, currentView]);

  // Event handlers for calendar
  const handleSelectSlot = (slotInfo: { start: Date; end: Date }) => {
    setNewEvent({
      ...newEvent,
      start: slotInfo.start,
      end: slotInfo.end,
      school_id: user?.school_id || '', // Pre-fill with user's school_id if available
    });
    setShowAddModal(true);
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setShowViewModal(true);
  };

  // Fetch events from backend
 // Replace your fetchEvents function with this updated version:
const fetchEvents = async () => {
  try {
    setLoading(true);
    setError(null);

    let url = '/api/calendar/events';
    const params: any = {};
    const headers: any = {
      'Content-Type': 'application/json',
    };
    
    // Get token from localStorage
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    // Get school_id from user context or localStorage
    let schoolId = user?.school_id;
    if (!schoolId) {
      // Try to get from localStorage as fallback
      const userData = localStorage.getItem('user_data');
      if (userData) {
        try {
          const parsedUser = JSON.parse(userData);
          schoolId = parsedUser.schoolId || parsedUser.school_id;
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
    }
    
    // Add school_id to headers (preferred method for backend)
    if (schoolId) {
      headers['X-School-ID'] = schoolId;
      params.school_id = schoolId; // Also add to params as backup
    }
    
    if (currentView === 'month') {
      const month = moment(currentDate).format('YYYY-MM');
      params.month = month;
    } else {
      const start = moment(currentDate).startOf(currentView as any).format('YYYY-MM-DD');
      const end = moment(currentDate).endOf(currentView as any).format('YYYY-MM-DD');
      params.start = start;
      params.end = end;
    }
    
    if (filterType !== 'all') {
      params.type = filterType;
    }

    // Create axios instance with proper headers
    const apiInstance = axios.create({
      baseURL: API_URL,
      headers: headers
    });
    
    const response = await apiInstance.get(url, { params });
    
    if (response.data.success) {
      const formattedEvents = response.data.events.map((event: any) => ({
        id: event._id || event.id,
        title: event.title,
        start: new Date(event.start),
        end: new Date(event.end),
        description: event.description,
        type: event.type,
        teacher: event.teacher,
        class: event.class,
        location: event.location,
        participants: event.participants,
        color: event.color || getEventColor(event.type),
        audience: event.audience,
        priority: event.priority,
        createdBy: event.created_by?.name || 'Principal',
        school_id: event.school_id || schoolId || ''
      }));
      
      setEvents(formattedEvents);
      setLoading(false);
    }
  } catch (err: any) {
    console.error('Error fetching events:', err);
    
    // More detailed error logging
    if (err.response) {
      console.error('Response error:', err.response.data);
      console.error('Response status:', err.response.status);
      console.error('Response headers:', err.response.headers);
    }
    
    setError(err.response?.data?.error || 'Failed to load calendar events');
    setLoading(false);
  }
};
  // Add event handler
  const handleAddEvent = async () => {
    if (!newEvent.title?.trim() || !newEvent.start || !newEvent.end) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    if (!newEvent.school_id?.trim()) {
      setToast({ message: 'Please enter School ID', type: 'error' });
      return;
    }

    if (newEvent.start >= newEvent.end!) {
      setToast({ message: 'End time must be after start time', type: 'error' });
      return;
    }

    try {
      const eventData = {
        title: newEvent.title.trim(),
        description: newEvent.description?.trim() || '',
        type: newEvent.type || 'class',
        start: newEvent.start.toISOString(),
        end: newEvent.end!.toISOString(),
        teacher: newEvent.teacher?.trim() || '',
        class: newEvent.class?.trim() || '',
        location: newEvent.location?.trim() || '',
        school_id: newEvent.school_id.trim(), // Added school_id
        participants: newEvent.participants || [],
        audience: 'all',
        priority: 'medium'
      };

      const response = await api.post('/api/calendar/events', eventData);
      
      if (response.data.success) {
        const newEventFromServer = response.data.event;
        setEvents([...events, {
          id: newEventFromServer._id,
          title: newEventFromServer.title,
          start: new Date(newEventFromServer.start),
          end: new Date(newEventFromServer.end),
          description: newEventFromServer.description,
          type: newEventFromServer.type,
          teacher: newEventFromServer.teacher,
          class: newEventFromServer.class,
          location: newEventFromServer.location,
          participants: newEventFromServer.participants,
          color: newEventFromServer.color || getEventColor(newEventFromServer.type),
          audience: newEventFromServer.audience,
          priority: newEventFromServer.priority,
          createdBy: user?.name || 'Principal',
          school_id: newEventFromServer.school_id // Added school_id
        }]);
        
        setShowAddModal(false);
        resetNewEvent();
        setToast({ message: 'Event created successfully!', type: 'success' });
      }
    } catch (err: any) {
      console.error('Error creating event:', err);
      setToast({ 
        message: err.response?.data?.error || 'Failed to create event', 
        type: 'error' 
      });
    }
  };

  // Edit event handler
  const handleEditEvent = async () => {
    if (!selectedEvent || !newEvent.title?.trim() || !newEvent.start || !newEvent.end) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    if (!newEvent.school_id?.trim()) {
      setToast({ message: 'Please enter School ID', type: 'error' });
      return;
    }

    if (newEvent.start >= newEvent.end!) {
      setToast({ message: 'End time must be after start time', type: 'error' });
      return;
    }

    try {
      const eventData = {
        title: newEvent.title.trim(),
        description: newEvent.description?.trim() || '',
        type: newEvent.type || selectedEvent.type,
        start: newEvent.start.toISOString(),
        end: newEvent.end!.toISOString(),
        teacher: newEvent.teacher?.trim() || '',
        class: newEvent.class?.trim() || '',
        location: newEvent.location?.trim() || '',
        school_id: newEvent.school_id.trim(), // Added school_id
        participants: newEvent.participants || []
      };

      const response = await api.put(`/api/calendar/events/${selectedEvent.id}`, eventData);
      
      if (response.data.success) {
        const updatedEvent = response.data.event;
        const updatedEvents = events.map(event =>
          event.id === selectedEvent.id
            ? {
                ...event,
                title: updatedEvent.title,
                description: updatedEvent.description,
                type: updatedEvent.type,
                start: new Date(updatedEvent.start),
                end: new Date(updatedEvent.end),
                teacher: updatedEvent.teacher,
                class: updatedEvent.class,
                location: updatedEvent.location,
                participants: updatedEvent.participants,
                color: updatedEvent.color || getEventColor(updatedEvent.type),
                school_id: updatedEvent.school_id // Added school_id
              }
            : event
        );

        setEvents(updatedEvents);
        setShowEditModal(false);
        resetNewEvent();
        setToast({ message: 'Event updated successfully!', type: 'success' });
      }
    } catch (err: any) {
      console.error('Error updating event:', err);
      setToast({ 
        message: err.response?.data?.error || 'Failed to update event', 
        type: 'error' 
      });
    }
  };

  // Delete event handler
  const handleDeleteEvent = async () => {
    if (!selectedEvent) return;

    try {
      const response = await api.delete(`/api/calendar/events/${selectedEvent.id}`);
      
      if (response.data.success) {
        const updatedEvents = events.filter(event => event.id !== selectedEvent.id);
        setEvents(updatedEvents);
        setShowDeleteModal(false);
        setToast({ message: 'Event deleted successfully!', type: 'success' });
      }
    } catch (err: any) {
      console.error('Error deleting event:', err);
      setToast({ 
        message: err.response?.data?.error || 'Failed to delete event', 
        type: 'error' 
      });
    }
  };

  // Helper functions
  const resetNewEvent = () => {
    setNewEvent({
      title: '',
      description: '',
      type: 'class',
      start: new Date(),
      end: new Date(Date.now() + 60 * 60 * 1000),
      teacher: '',
      class: '',
      location: '',
      school_id: user?.school_id || '', // Reset with user's school_id if available
    });
  };

  const openEditModal = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setNewEvent({
      title: event.title,
      description: event.description,
      type: event.type,
      start: event.start,
      end: event.end,
      teacher: event.teacher,
      class: event.class,
      location: event.location,
      participants: event.participants,
      school_id: event.school_id, // Added school_id
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setShowDeleteModal(true);
  };

  const getEventColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'class': return '#3B82F6'; // blue
      case 'exam': return '#EF4444'; // red
      case 'meeting': return '#10B981'; // green
      case 'event': return '#F59E0B'; // amber
      case 'holiday': return '#8B5CF6'; // purple
      default: return '#6B7280'; // gray
    }
  };

  const getEventIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'class': return <BookOpen className="h-4 w-4" />;
      case 'exam': return <AlertCircle className="h-4 w-4" />;
      case 'meeting': return <Users className="h-4 w-4" />;
      case 'event': return <CalendarIcon className="h-4 w-4" />;
      case 'holiday': return <Bell className="h-4 w-4" />;
      default: return <CalendarIcon className="h-4 w-4" />;
    }
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    return {
      style: {
        backgroundColor: event.color + '20',
        borderLeft: `4px solid ${event.color}`,
        borderRadius: '4px',
        color: '#1F2937',
        border: 'none',
        padding: '4px 8px',
        opacity: 1,
        cursor: 'pointer'
      }
    };
  };

  // Filter events by type
  const filteredEvents = filterType === 'all' 
    ? events 
    : events.filter(event => event.type === filterType);

  // Get event statistics
  const eventStats = {
    total: events.length,
    classes: events.filter(e => e.type === 'class').length,
    exams: events.filter(e => e.type === 'exam').length,
    meetings: events.filter(e => e.type === 'meeting').length,
    events: events.filter(e => e.type === 'event').length,
    holidays: events.filter(e => e.type === 'holiday').length
  };

  // Handle navigation
  const navigateBack = () => {
    const newDate = new Date(currentDate);
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const navigateForward = () => {
    const newDate = new Date(currentDate);
    if (currentView === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (currentView === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  // Get formatted date for display
  const getFormattedDate = () => {
    switch (currentView) {
      case 'month':
        return moment(currentDate).format('MMMM YYYY');
      case 'week':
        const weekStart = moment(currentDate).startOf('week');
        const weekEnd = moment(currentDate).endOf('week');
        if (weekStart.month() === weekEnd.month()) {
          return `${weekStart.format('MMM D')} - ${weekEnd.format('D, YYYY')}`;
        } else if (weekStart.year() === weekEnd.year()) {
          return `${weekStart.format('MMM D')} - ${weekEnd.format('MMM D, YYYY')}`;
        } else {
          return `${weekStart.format('MMM D, YYYY')} - ${weekEnd.format('MMM D, YYYY')}`;
        }
      case 'day':
        return moment(currentDate).format('MMMM D, YYYY');
      case 'agenda':
        return `Events from ${moment(currentDate).format('MMM D, YYYY')}`;
      default:
        return moment(currentDate).format('MMMM YYYY');
    }
  };

  // Get upcoming events for the next 7 days
  const upcomingEvents = events
    .filter(event => 
      event.start > new Date() && 
      event.start < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    )
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 5);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading calendar events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
            <p className="text-red-800 dark:text-red-300">{error}</p>
          </div>
          <button
            onClick={fetchEvents}
            className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            School Calendar
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage school schedule, events, and activities
          </p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <Button
            variant="outline"
            onClick={() => {
              const calendarData = JSON.stringify(events, null, 2);
              const blob = new Blob([calendarData], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `school-calendar-${moment().format('YYYY-MM-DD')}.json`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              setToast({ message: 'Calendar exported successfully!', type: 'success' });
            }}
          >
            <Download className="h-5 w-5 mr-2" />
            Export
          </Button>
          <Button onClick={() => {
            setNewEvent({
              title: '',
              description: '',
              type: 'class',
              start: new Date(),
              end: new Date(Date.now() + 60 * 60 * 1000),
              teacher: '',
              class: '',
              location: '',
              school_id: user?.school_id || '', // Initialize with user's school_id
            });
            setShowAddModal(true);
          }}>
            <Plus className="h-5 w-5 mr-2" />
            Add Event
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Classes</p>
              <p className="text-2xl font-bold mt-1">{eventStats.classes}</p>
            </div>
            <BookOpen className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Exams</p>
              <p className="text-2xl font-bold mt-1">{eventStats.exams}</p>
            </div>
            <AlertCircle className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Meetings</p>
              <p className="text-2xl font-bold mt-1">{eventStats.meetings}</p>
            </div>
            <Users className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Events</p>
              <p className="text-2xl font-bold mt-1">{eventStats.events}</p>
            </div>
            <CalendarIcon className="h-8 w-8 opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Holidays</p>
              <p className="text-2xl font-bold mt-1">{eventStats.holidays}</p>
            </div>
            <Bell className="h-8 w-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={() => {
                const now = new Date();
                setCurrentDate(now);
                setCurrentView('month');
              }}
            >
              Today
            </Button>
            <div className="flex items-center space-x-2">
              <button
                onClick={navigateBack}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={navigateForward}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {getFormattedDate()}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
              {(['month', 'week', 'day', 'agenda'] as const).map(view => (
                <button
                  key={view}
                  onClick={() => setCurrentView(view)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                    currentView === view
                      ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {view.charAt(0).toUpperCase() + view.slice(1)}
                </button>
              ))}
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Events</option>
              <option value="class">Classes</option>
              <option value="exam">Exams</option>
              <option value="meeting">Meetings</option>
              <option value="event">Events</option>
              <option value="holiday">Holidays</option>
            </select>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <div style={{ height: 600 }}>
          <Calendar
            localizer={localizer}
            events={filteredEvents}
            startAccessor="start"
            endAccessor="end"
            date={currentDate}
            view={currentView}
            onView={(view: View) => setCurrentView(view)}
            onNavigate={(date: Date) => setCurrentDate(date)}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            onDrillDown={(date: Date) => {
              setCurrentDate(date);
              setCurrentView('day');
            }}
            selectable
            eventPropGetter={eventStyleGetter}
            style={{ height: '100%' }}
            popup
            messages={{
              next: "Next",
              previous: "Previous",
              today: "Today",
              month: "Month",
              week: "Week",
              day: "Day",
              agenda: "Agenda",
              date: "Date",
              time: "Time",
              event: "Event",
              showMore: (total: number) => `+${total} more`
            }}
            formats={{
              timeGutterFormat: 'HH:mm',
              eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }, culture?: string) =>
                `${localizer.format(start, 'HH:mm', culture)} - ${localizer.format(end, 'HH:mm', culture)}`,
              agendaTimeRangeFormat: ({ start, end }: { start: Date; end: Date }, culture?: string) =>
                `${localizer.format(start, 'HH:mm', culture)} - ${localizer.format(end, 'HH:mm', culture)}`
            }}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Event Types Legend
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {(['class', 'exam', 'meeting', 'event', 'holiday'] as const).map(type => (
            <div key={type} className="flex items-center space-x-3">
              <div 
                className="h-4 w-4 rounded"
                style={{ backgroundColor: getEventColor(type) }}
              />
              <div className="flex items-center space-x-2">
                {getEventIcon(type)}
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                  {type}s
                </span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                ({events.filter(e => e.type === type).length})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Upcoming Events (Next 7 Days)
          </h3>
          <Link to="/dashboard/calendar/all" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map(event => (
              <div 
                key={event.id}
                className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50"
              >
                <div className="flex items-center space-x-4">
                  <div 
                    className="h-10 w-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: event.color + '20' }}
                  >
                    {getEventIcon(event.type)}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {event.title}
                    </h4>
                    <div className="flex items-center space-x-3 mt-1">
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Clock className="h-4 w-4 mr-1" />
                        {moment(event.start).format('MMM D, h:mm A')}
                      </div>
                      {event.location && (
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <MapPin className="h-4 w-4 mr-1" />
                          {event.location}
                        </div>
                      )}
                      {event.school_id && (
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <School className="h-4 w-4 mr-1" />
                          {event.school_id}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openEditModal(event)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => openDeleteModal(event)}
                    className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No upcoming events in the next 7 days</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-2 text-blue-600 dark:text-blue-400 hover:underline"
              >
                Add an event
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          resetNewEvent();
        }}
        title="Create New Event"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Event Title *
            </label>
            <input
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Enter event title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Event Type
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(['class', 'exam', 'meeting', 'event', 'holiday'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setNewEvent({...newEvent, type})}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
                    newEvent.type === type
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="mb-2">
                    {getEventIcon(type)}
                  </div>
                  <span className="text-xs font-medium capitalize">{type}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                School ID *
              </label>
              <input
                type="text"
                value={newEvent.school_id}
                onChange={(e) => setNewEvent({...newEvent, school_id: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                placeholder="Enter school ID"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                value={moment(newEvent.start).format('YYYY-MM-DDTHH:mm')}
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value) : new Date();
                  setNewEvent({...newEvent, start: date});
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                End Date & Time *
              </label>
              <input
                type="datetime-local"
                value={moment(newEvent.end).format('YYYY-MM-DDTHH:mm')}
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value) : new Date(Date.now() + 60 * 60 * 1000);
                  setNewEvent({...newEvent, end: date});
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {newEvent.type === 'class' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Teacher
                </label>
                <input
                  type="text"
                  value={newEvent.teacher}
                  onChange={(e) => setNewEvent({...newEvent, teacher: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter teacher name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Class
                </label>
                <input
                  type="text"
                  value={newEvent.class}
                  onChange={(e) => setNewEvent({...newEvent, class: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 10-A"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Location
            </label>
            <input
              type="text"
              value={newEvent.location}
              onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Enter location"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={newEvent.description}
              onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Enter event description"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowAddModal(false);
                resetNewEvent();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAddEvent}>
              <Plus className="h-5 w-5 mr-2" />
              Create Event
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Event Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Event Details"
      >
        {selectedEvent && (
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div 
                className="h-12 w-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: selectedEvent.color + '20' }}
              >
                {getEventIcon(selectedEvent.type)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedEvent.title}
                </h3>
                <div className="flex items-center mt-1 space-x-2">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 capitalize">
                    {selectedEvent.type}
                  </span>
                  {selectedEvent.class && (
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300">
                      {selectedEvent.class}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    School ID
                  </label>
                  <div className="mt-1 flex items-center text-gray-900 dark:text-white">
                    <School className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedEvent.school_id}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Start Time
                  </label>
                  <div className="mt-1 flex items-center text-gray-900 dark:text-white">
                    <Clock className="h-4 w-4 mr-2 text-gray-400" />
                    {moment(selectedEvent.start).format('MMM D, YYYY h:mm A')}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    End Time
                  </label>
                  <div className="mt-1 flex items-center text-gray-900 dark:text-white">
                    <Clock className="h-4 w-4 mr-2 text-gray-400" />
                    {moment(selectedEvent.end).format('MMM D, YYYY h:mm A')}
                  </div>
                </div>
              </div>

              {selectedEvent.location && (
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Location
                  </label>
                  <div className="mt-1 flex items-center text-gray-900 dark:text-white">
                    <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedEvent.location}
                  </div>
                </div>
              )}

              {selectedEvent.teacher && (
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Teacher
                  </label>
                  <div className="mt-1 flex items-center text-gray-900 dark:text-white">
                    <Users className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedEvent.teacher}
                  </div>
                </div>
              )}

              {selectedEvent.description && (
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Description
                  </label>
                  <p className="mt-1 text-gray-700 dark:text-gray-300">
                    {selectedEvent.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => setShowViewModal(false)}
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  setShowViewModal(false);
                  openEditModal(selectedEvent);
                }}
              >
                <Edit className="h-5 w-5 mr-2" />
                Edit Event
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Event Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          resetNewEvent();
        }}
        title="Edit Event"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Event Title *
            </label>
            <input
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                School ID *
              </label>
              <input
                type="text"
                value={newEvent.school_id}
                onChange={(e) => setNewEvent({...newEvent, school_id: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                value={moment(newEvent.start).format('YYYY-MM-DDTHH:mm')}
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value) : new Date();
                  setNewEvent({...newEvent, start: date});
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                End Date & Time *
              </label>
              <input
                type="datetime-local"
                value={moment(newEvent.end).format('YYYY-MM-DDTHH:mm')}
                onChange={(e) => {
                  const date = e.target.value ? new Date(e.target.value) : new Date();
                  setNewEvent({...newEvent, end: date});
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {newEvent.type === 'class' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Teacher
                </label>
                <input
                  type="text"
                  value={newEvent.teacher}
                  onChange={(e) => setNewEvent({...newEvent, teacher: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Class
                </label>
                <input
                  type="text"
                  value={newEvent.class}
                  onChange={(e) => setNewEvent({...newEvent, class: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={newEvent.description}
              onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowEditModal(false);
                resetNewEvent();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleEditEvent}>
              <CheckSquare className="h-5 w-5 mr-2" />
              Update Event
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Event Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Event"
        size="sm"
      >
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Delete {selectedEvent?.title}?
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Are you sure you want to delete this event? This action cannot be undone.
          </p>
          <div className="flex justify-center space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteEvent}
            >
              <Trash2 className="h-5 w-5 mr-2" />
              Delete Event
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SchoolCalendar;