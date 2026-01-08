import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Users, BookOpen, Target, Bell, Plus, ChevronLeft, ChevronRight, MapPin, AlertCircle } from 'lucide-react';
import axios from 'axios';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useAuth } from '../../contexts/AuthContext';

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  startTime: string;
  endTime: string;
  type: 'class' | 'exam' | 'assignment' | 'study' | 'personal' | 'meeting' | 'event' | 'holiday';
  course?: string;
  location?: string;
  color: string;
  start?: Date;
  end?: Date;
}

const StudentCalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  // Fetch events on mount
  useEffect(() => {
    fetchEvents();
  }, [currentDate, viewMode]);

  // Fetch events from backend - READ ONLY
const fetchEvents = async () => {
  try {
    setLoading(true);
    setError(null);

    // Get school_id from user context or localStorage
    const getSchoolId = () => {
      // Try from user context first
      if (user?.school_id || user?.schoolId) {
        return user.school_id || user.schoolId;
      }
      
      // Fallback to localStorage
      try {
        const userData = localStorage.getItem('user_data');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          return parsedUser.school_id || parsedUser.schoolId || '';
        }
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
      
      return '';
    };

    const schoolId = getSchoolId();
    
    if (!schoolId) {
      setError('School information not found. Please log in again.');
      setLoading(false);
      return;
    }

    const params: any = {
      school_id: schoolId, // ✅ Add school_id to params
    };
    
    if (viewMode === 'month') {
      const month = moment(currentDate).format('YYYY-MM');
      params.month = month;
    } else {
      const start = moment(currentDate).startOf(viewMode as any).format('YYYY-MM-DD');
      const end = moment(currentDate).endOf(viewMode as any).format('YYYY-MM-DD');
      params.start = start;
      params.end = end;
    }
    
    // Students can see all events except maybe some restricted ones
    // The backend will handle audience filtering
    params.audience = 'all'; // Show all events available to students

    console.log('Fetching events with params:', params); // Debug log

    // Create axios instance with auth header and school_id
    const apiInstance = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'X-School-ID': schoolId // ✅ Also add to headers
      }
    });

    const response = await apiInstance.get('/api/calendar/events', { params });
    
    if (response.data.success) {
      const formattedEvents = response.data.events.map((event: any) => {
        const startDate = new Date(event.start);
        const endDate = new Date(event.end);
        
        return {
          id: event._id || event.id,
          title: event.title,
          description: event.description,
          date: startDate,
          startTime: moment(startDate).format('HH:mm'),
          endTime: moment(endDate).format('HH:mm'),
          type: event.type,
          course: event.class || event.course,
          location: event.location,
          color: getEventColor(event.type),
          start: startDate,
          end: endDate
        };
      });
      
      setEvents(formattedEvents);
      setLoading(false);
    }
  } catch (err: any) {
    console.error('Error fetching events:', err);
    console.error('Response error details:', err.response?.data); // More detailed error log
    setError(err.response?.data?.error || 'Failed to load calendar events. Please try again.');
    setLoading(false);
  }
};

  const getEventColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'class': return 'bg-blue-500';
      case 'exam': return 'bg-red-500';
      case 'assignment': return 'bg-orange-500';
      case 'study': return 'bg-green-500';
      case 'personal': return 'bg-purple-500';
      case 'meeting': return 'bg-teal-500';
      case 'event': return 'bg-yellow-500';
      case 'holiday': return 'bg-indigo-500';
      default: return 'bg-gray-500';
    }
  };

  const getEventIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'class': return <BookOpen className="w-4 h-4" />;
      case 'exam': return <AlertCircle className="w-4 h-4" />;
      case 'assignment': return <Target className="w-4 h-4" />;
      case 'study': return <Users className="w-4 h-4" />;
      case 'personal': return <CalendarIcon className="w-4 h-4" />;
      case 'meeting': return <Users className="w-4 h-4" />;
      case 'event': return <Bell className="w-4 h-4" />;
      case 'holiday': return <CalendarIcon className="w-4 h-4" />;
      default: return <CalendarIcon className="w-4 h-4" />;
    }
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => 
      event.date.getDate() === date.getDate() &&
      event.date.getMonth() === date.getMonth() &&
      event.date.getFullYear() === date.getFullYear()
    );
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Day headers
    dayNames.forEach(day => {
      days.push(
        <div key={`header-${day}`} className="text-center font-semibold text-gray-500 py-2">
          {day}
        </div>
      );
    });

    // Empty cells for first week
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-32 p-2" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayEvents = getEventsForDate(date);
      const isToday = new Date().getDate() === day && 
                     new Date().getMonth() === month && 
                     new Date().getFullYear() === year;
      const isSelected = selectedDate.getDate() === day && 
                        selectedDate.getMonth() === month && 
                        selectedDate.getFullYear() === year;

      days.push(
        <div 
          key={day}
          onClick={() => setSelectedDate(date)}
          className={`h-32 p-2 border rounded-lg cursor-pointer transition-all ${
            isSelected 
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
              : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
          } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className={`font-semibold ${
              isToday ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'
            }`}>
              {day}
            </span>
            {dayEvents.length > 0 && (
              <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 rounded-full">
                {dayEvents.length}
              </span>
            )}
          </div>
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map(event => (
              <div 
                key={event.id}
                className={`${getEventColor(event.type)} text-white text-xs p-1 rounded truncate`}
                title={event.title}
              >
                {event.title}
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const selectedDateEvents = getEventsForDate(selectedDate);

  // Get event statistics
  const eventStats = {
    total: events.length,
    classes: events.filter(e => e.type === 'class').length,
    exams: events.filter(e => e.type === 'exam').length,
    assignments: events.filter(e => e.type === 'assignment').length,
    study: events.filter(e => e.type === 'study').length,
    meetings: events.filter(e => e.type === 'meeting').length
  };

  // Get upcoming events for the next 7 days
  const upcomingEvents = events
    .filter(event => 
      event.start! > new Date() && 
      event.start! < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    )
    .sort((a, b) => a.start!.getTime() - b.start!.getTime())
    .slice(0, 5);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading calendar events...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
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

      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Calendar</h1>
            <p className="text-gray-600 dark:text-gray-400">Track your classes, assignments, and events</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Welcome, {user?.name || 'Student'} • {events.length} events scheduled
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={fetchEvents}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Refresh
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-md transition-all flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              Add Personal Event
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => navigateMonth('prev')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setCurrentDate(new Date())}
                    className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Today
                  </button>
                  <button 
                    onClick={() => navigateMonth('next')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="flex space-x-2">
                {(['month', 'week', 'day'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      viewMode === mode
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {renderCalendar()}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Upcoming Events (Next 7 Days)</h2>
              <CalendarIcon className="w-6 h-6 text-blue-500" />
            </div>
            
            <div className="space-y-4">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map(event => (
                  <div 
                    key={event.id}
                    className="flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className={`w-3 h-12 ${getEventColor(event.type)} rounded mr-4`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{event.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          event.type === 'exam' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                          event.type === 'assignment' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' :
                          event.type === 'study' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                          event.type === 'class' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                          'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                        }`}>
                          {event.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{event.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <CalendarIcon className="w-4 h-4 mr-1" />
                          {moment(event.start).format('MMM D, YYYY')}
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {event.startTime} - {event.endTime}
                        </div>
                        {event.course && (
                          <div className="flex items-center">
                            <BookOpen className="w-4 h-4 mr-1" />
                            {event.course}
                          </div>
                        )}
                        {event.location && (
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {event.location}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No upcoming events in the next 7 days</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Selected Date & Event Details */}
        <div className="space-y-8">
          {/* Selected Date Details */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Selected Day</h2>
              <Bell className="w-6 h-6 text-blue-500" />
            </div>
            
            <div className="text-center mb-6">
              <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
                {selectedDate.getDate()}
              </div>
              <div className="text-xl text-gray-600 dark:text-gray-400 mb-1">
                {selectedDate.toLocaleDateString('default', { weekday: 'long' })}
              </div>
              <div className="text-gray-500">
                {selectedDate.toLocaleDateString('default', { month: 'long', year: 'numeric' })}
              </div>
            </div>

            {/* Events for Selected Day */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Events ({selectedDateEvents.length})
              </h3>
              {selectedDateEvents.length > 0 ? (
                selectedDateEvents.map(event => (
                  <div 
                    key={event.id}
                    className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="mt-1">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getEventColor(event.type)} text-white`}>
                          {getEventIcon(event.type)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white">{event.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{event.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {event.startTime} - {event.endTime}
                          </div>
                          {event.location && (
                            <div className="flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {event.location}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                  No events scheduled for this day
                </p>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-cyan-500 rounded-2xl p-6 text-white">
            <h3 className="text-xl font-bold mb-4">Schedule Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white/20 rounded-xl">
                <div className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-3" />
                  <span>Classes</span>
                </div>
                <span className="text-xl font-bold">{eventStats.classes}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/20 rounded-xl">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 mr-3" />
                  <span>Exams</span>
                </div>
                <span className="text-xl font-bold">{eventStats.exams}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/20 rounded-xl">
                <div className="flex items-center">
                  <Target className="w-5 h-5 mr-3" />
                  <span>Assignments</span>
                </div>
                <span className="text-xl font-bold">{eventStats.assignments}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white/20 rounded-xl">
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-3" />
                  <span>Study Sessions</span>
                </div>
                <span className="text-xl font-bold">{eventStats.study}</span>
              </div>
            </div>
          </div>

          {/* Event Type Legend */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Event Types</h3>
            <div className="space-y-3">
              {[
                { type: 'class', label: 'Classes', color: 'bg-blue-500' },
                { type: 'exam', label: 'Exams', color: 'bg-red-500' },
                { type: 'assignment', label: 'Assignments', color: 'bg-orange-500' },
                { type: 'study', label: 'Study', color: 'bg-green-500' },
                { type: 'meeting', label: 'Meetings', color: 'bg-teal-500' },
                { type: 'event', label: 'Events', color: 'bg-yellow-500' },
                { type: 'holiday', label: 'Holidays', color: 'bg-indigo-500' }
              ].map((item) => (
                <div key={item.type} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 ${item.color} rounded mr-3`} />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {events.filter(e => e.type === item.type).length}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentCalendarPage;