import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FileText, Video, Type, Hash, BookOpen, Plus, Edit, Trash2,
  Eye, Download, Upload, Filter, Search, Calendar, Clock, Users,
  CheckCircle, XCircle, AlertCircle, BarChart3, Share2, Copy,
  Archive, ArchiveRestore, Globe, Lock, Zap, Star, Tag, Folder,
  ChevronDown, ChevronUp, Maximize2, Minimize2, RefreshCw,
  Grid, List, Layout, MoreVertical, ExternalLink, Paperclip,
  Mic, Image, Code, FileCode, FileSpreadsheet, FileAudio, Play, X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
// API Base URL
const API_BASE_URL = 'https://smartedubackend-1.onrender.com/api/content';

// Types
interface ContentItem {
  id: string;
  _id?: string;
  type: 'lesson' | 'video' | 'assignment' | 'quiz' | 'note' | 'document' | 'audio' | 'image' | 'presentation' | 'spreadsheet';
  title: string;
  description: string;
  subject: string;
  topic: string;
  uploaded_at: string;
  updated_at?: string;
  status: 'draft' | 'published' | 'archived' | 'scheduled';
  views: number;
  completion_rate: number;
  likes: number;
  shares: number;
  downloads: number;
  duration?: number;
  file_size: number;
  file_size_formatted?: string;
  tags: string[];
  author: string;
  access: 'public' | 'private' | 'restricted';
  folder: string;
  assigned_to: string[];
  original_filename: string;
  stored_filename: string;
  mime_type: string;
  file_path: string;
  // ADD THIS
  school_id?: string;
}

interface Folder {
  id: string;
  name: string;
  description: string;
  item_count: number;
  size: number;
  size_formatted?: string;
  color: string;
  last_updated: string;
}

interface Subject {
  id: string;
  name: string;
  color: string;
  content_count: number;
}

interface Class {
  id: string;
  name: string;
  subject: string;
}

interface Stats {
  total_content: number;
  published_content: number;
  total_views: number;
  total_likes: number;
  total_downloads: number;
  avg_completion: number;
  type_distribution: Record<string, number>;
}

const ContentManagement: React.FC = () => {
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'all' | 'lesson' | 'video' | 'assignment' | 'quiz' | 'document' | 'audio' | 'image'>('all');
  const [showEditor, setShowEditor] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [sortBy, setSortBy] = useState<'uploaded_at' | 'title' | 'views' | 'completion'>('uploaded_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingContent, setEditingContent] = useState<Partial<ContentItem>>({});
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showMediaPlayer, setShowMediaPlayer] = useState(false);
  const [showFilePreview, setShowFilePreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>('');
const { user } = useAuth();
  // Fetch initial data
  useEffect(() => {
    fetchAllData();
  }, []);

  // Fetch data when filters change
  useEffect(() => {
    fetchContent();
  }, [activeTab, selectedFolder, selectedSubject, selectedStatus, selectedClass, searchTerm, sortBy, sortOrder]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchContent(),
        fetchFolders(),
        fetchSubjects(),
        fetchClasses(),
        fetchStats()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (content: ContentItem) => {
    setEditingContent(content);
    setShowEditor(true);
  };

 // In your ContentManagement.tsx, update the fetchContent function

// Update fetchContent function in ContentManagement.tsx
const fetchContent = async () => {
  try {
    const params = new URLSearchParams({
      ...(activeTab !== 'all' && { type: activeTab }),
      ...(selectedFolder !== 'all' && { folder: selectedFolder }),
      ...(selectedSubject !== 'all' && { subject: selectedSubject }),
      ...(selectedStatus !== 'all' && { status: selectedStatus }),
      ...(selectedClass !== 'all' && { class_id: selectedClass }),
      ...(searchTerm && { search: searchTerm }),
      sort_by: sortBy === 'completion' ? 'completion_rate' : sortBy,
      sort_order: sortOrder
    });
    
    // ADD THIS: Include school_id if user has one
    if (user?.schoolId && user.schoolId !== 'all') {
      params.append('school_id', user.schoolId);
      console.log(`🏫 Fetching content for school_id: ${user.schoolId}`);
    }
    
    // ADD trailing slash to URL
    const response = await axios.get(`${API_BASE_URL}/?${params}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
      }
    });
    
    const content = response.data.map((item: ContentItem) => ({
      ...item,
      id: item.id || item._id,
      file_size_formatted: item.file_size_formatted || formatFileSize(item.file_size)
    }));
    setContentItems(content);
  } catch (error) {
    console.error('Error fetching content:', error);
  }
};
  const fetchFolders = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/folders`, {
        headers: { 'Content-Type': 'application/json' }
      });
      const foldersData = response.data.map((folder: Folder) => ({
        ...folder,
        size_formatted: folder.size_formatted || formatFileSize(folder.size)
      }));
      setFolders(foldersData);
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/subjects`, {
        headers: { 'Content-Type': 'application/json' }
      });
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/classes`, {
        headers: { 'Content-Type': 'application/json' }
      });
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stats`, {
        headers: { 'Content-Type': 'application/json' }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    setUploadedFiles(files);
    
    if (showUploadModal) {
      await uploadFiles(files);
    }
  };

const uploadFiles = async (files: File[]) => {
    setUploading(true);
    const formData = new FormData();
    
    files.forEach(file => {
      formData.append('files', file);
    });

    // Add metadata
    if (editingContent.subject) {
      formData.append('subject', editingContent.subject);
    }
    if (editingContent.folder) {
      formData.append('folder', editingContent.folder);
    }
    if (editingContent.tags) {
      formData.append('tags', JSON.stringify(editingContent.tags));
    }
    if (editingContent.assigned_to) {
      formData.append('assigned_to', JSON.stringify(editingContent.assigned_to));
    }
    
    // ADD THIS: Include school_id if user has one
    if (user?.schoolId) {
      formData.append('school_id', user.schoolId);
      console.log(`📚 Including school_id: ${user.schoolId} for user: ${user.fullName}`);
    } else {
      console.warn('⚠️ No school_id found for user');
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          // Add authorization header if needed
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress({ overall: progress });
          }
        }
      });

      if (response.data.success) {
        setShowUploadModal(false);
        setUploadedFiles([]);
        setUploadProgress({});
        fetchAllData(); // Refresh all data
      }
    } catch (error) {
      console.error('Error uploading files:', error);
      alert('Error uploading files. Please try again.');
    } finally {
      setUploading(false);
    }
  };


  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this content?')) {
      try {
        await axios.delete(`${API_BASE_URL}/${id}`, {
          headers: { 'Content-Type': 'application/json' }
        });
        fetchAllData();
        if (selectedContent?.id === id) {
          setSelectedContent(null);
        }
      } catch (error) {
        console.error('Error deleting content:', error);
        alert('Error deleting content. Please try again.');
      }
    }
  };

  const handleDownload = async (content: ContentItem) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${content.id}/download`, {
        responseType: 'blob',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', content.original_filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      // Refresh content to update download count
      fetchContent();
    } catch (error: any) {
      console.error('Error downloading file:', error);
      if (error.response?.status === 404) {
        alert('File not found on server. It may have been deleted.');
      } else {
        alert('Error downloading file. Please try again.');
      }
    }
  };

  // UPDATED: Handle viewing files with better error handling
  const handleViewFile = async (content: ContentItem) => {
    try {
      // For images, PDFs, videos, and audio - use preview endpoint
      if (content.mime_type?.startsWith('image/')) {
        // For images, use preview endpoint
        try {
          const previewUrl = `${API_BASE_URL}/${content.id}/preview`;
          window.open(previewUrl, '_blank');
        } catch (previewError) {
          console.log('Preview failed, trying download:', previewError);
          handleDownload(content);
        }
        
      } else if (content.mime_type === 'application/pdf') {
        // For PDFs, use preview endpoint
        try {
          const previewUrl = `${API_BASE_URL}/${content.id}/preview`;
          window.open(previewUrl, '_blank');
        } catch (previewError) {
          console.log('Preview failed, trying download:', previewError);
          handleDownload(content);
        }
        
      } else if (content.mime_type?.startsWith('video/') || content.mime_type?.startsWith('audio/')) {
        // For media files, open in media player
        setSelectedContent(content);
        setShowMediaPlayer(true);
        
      } else {
        // For other files, fall back to download
        handleDownload(content);
      }
      
      // Increment view count
      try {
        await axios.get(`${API_BASE_URL}/${content.id}`, {
          headers: { 'Content-Type': 'application/json' }
        });
        fetchContent();
      } catch (error) {
        console.error('Error incrementing view count:', error);
      }
      
    } catch (error: any) {
      console.error('Error viewing file:', error);
      
      // Show specific error message
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          alert('File not found on server. It may have been deleted.');
        } else if (error.response?.status === 500) {
          alert('Server error. Please check if the file exists on the server.');
        } else {
          alert('Unable to open file. Trying download instead...');
        }
      } else {
        alert('Unable to open file. Trying download instead...');
      }
      
      // Try download as fallback
      handleDownload(content);
    }
  };

  const handleLike = async (contentId: string) => {
    try {
      await axios.post(`${API_BASE_URL}/${contentId}/like`, {
        action: 'like'
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
      fetchContent();
    } catch (error) {
      console.error('Error liking content:', error);
    }
  };

  const handleSaveContent = async () => {
    try {
      if (editingContent.id) {
        // Update existing content
        await axios.put(`${API_BASE_URL}/${editingContent.id}`, editingContent, {
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          }
        });
      } else {
        // For creating new content without files
        if (uploadedFiles.length > 0) {
          await uploadFiles(uploadedFiles);
        } else {
          // Create content without file (like a lesson or quiz)
          const newContent = {
            type: editingContent.type || 'lesson',
            title: editingContent.title || '',
            description: editingContent.description || '',
            subject: editingContent.subject || 'General',
            topic: editingContent.topic || '',
            status: editingContent.status || 'draft',
            access: editingContent.access || 'private',
            folder: editingContent.folder || 'Drafts',
            assigned_to: editingContent.assigned_to || [],
            tags: editingContent.tags || [],
            author: 'Current Teacher',
            // ADD school_id here too
            school_id: user?.schoolId || null
          };
          
          await axios.post(`${API_BASE_URL}/create`, newContent, {
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
            }
          });
        }
      }
      
      setShowEditor(false);
      setEditingContent({});
      setUploadedFiles([]);
      fetchAllData();
    } catch (error) {
      console.error('Error saving content:', error);
      alert('Error saving content. Please try again.');
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await axios.post(`${API_BASE_URL}/folders`, {
        name: newFolderName,
        description: 'New folder for organizing content',
        color: 'blue'
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      setNewFolderName('');
      setShowNewFolderModal(false);
      fetchFolders();
    } catch (error) {
      console.error('Error creating folder:', error);
      alert('Error creating folder. Please try again.');
    }
  };

  const getContentIcon = (type: ContentItem['type']) => {
    switch (type) {
      case 'lesson': return <FileText className="w-5 h-5" />;
      case 'video': return <Video className="w-5 h-5" />;
      case 'assignment': return <Type className="w-5 h-5" />;
      case 'quiz': return <Hash className="w-5 h-5" />;
      case 'note': return <BookOpen className="w-5 h-5" />;
      case 'document': return <FileText className="w-5 h-5" />;
      case 'presentation': return <FileText className="w-5 h-5" />;
      case 'spreadsheet': return <FileSpreadsheet className="w-5 h-5" />;
      case 'audio': return <Mic className="w-5 h-5" />;
      case 'image': return <Image className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getContentTypeColor = (type: ContentItem['type']) => {
    switch (type) {
      case 'lesson': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'video': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'assignment': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'quiz': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'note': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'document': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400';
      case 'presentation': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'spreadsheet': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'audio': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400';
      case 'image': return 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getFileTypeFromMime = (mimeType: string): ContentItem['type'] => {
    if (mimeType.includes('video')) return 'video';
    if (mimeType.includes('audio')) return 'audio';
    if (mimeType.includes('image')) return 'image';
    if (mimeType.includes('pdf')) return 'document';
    if (mimeType.includes('presentation')) return 'presentation';
    if (mimeType.includes('spreadsheet')) return 'spreadsheet';
    if (mimeType.includes('document')) return 'document';
    return 'document';
  };

  // Content tabs
  const contentTabs = [
    { id: 'all', label: 'All Content', icon: <Layout className="w-4 h-4" /> },
    { id: 'lesson', label: 'Lessons', icon: <FileText className="w-4 h-4" /> },
    { id: 'video', label: 'Videos', icon: <Video className="w-4 h-4" /> },
    { id: 'assignment', label: 'Assignments', icon: <Type className="w-4 h-4" /> },
    { id: 'quiz', label: 'Quizzes', icon: <Hash className="w-4 h-4" /> },
    { id: 'document', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'audio', label: 'Audio', icon: <Mic className="w-4 h-4" /> },
    { id: 'image', label: 'Images', icon: <Image className="w-4 h-4" /> },
  ];

  const renderFilters = () => (
    <div className="flex flex-col lg:flex-row gap-4 mb-6">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search content by title, description, or tags..."
          className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <select
          className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={selectedFolder}
          onChange={(e) => setSelectedFolder(e.target.value)}
        >
          <option value="all">All Folders</option>
          {folders.map(folder => (
            <option key={folder.id} value={folder.name}>{folder.name}</option>
          ))}
        </select>
        <select
          className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
        >
          <option value="all">All Subjects</option>
          {subjects.map(subject => (
            <option key={subject.id} value={subject.name}>{subject.name}</option>
          ))}
        </select>
        <select
          className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
        >
          <option value="all">All Classes</option>
          {classes.map(cls => (
            <option key={cls.id} value={cls.id}>{cls.name}</option>
          ))}
        </select>
        <select
          className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
          <option value="scheduled">Scheduled</option>
        </select>
      </div>
    </div>
  );

  const renderUploadModal = () => (
    showUploadModal && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Upload Files</h3>
              <button 
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadedFiles([]);
                  setUploadProgress({});
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="p-6">
            {uploading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-700 dark:text-gray-300">Uploading files...</p>
                {uploadProgress.overall && (
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress.overall}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {uploadProgress.overall}% complete
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center mb-6">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-700 dark:text-gray-300 mb-2">Drag and drop files here</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">or</p>
                  <label className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg cursor-pointer hover:opacity-90 transition-opacity inline-block">
                    Browse Files
                    <input 
                      type="file" 
                      className="hidden" 
                      multiple 
                      onChange={handleFileUpload}
                      accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx,.mp4,.avi,.mov,.mkv,.mp3,.wav,.ogg,.jpg,.jpeg,.png,.gif,.webp"
                    />
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                    Supports: PDF, DOC, PPT, XLS, MP4, MP3, JPG, PNG, GIF (Max 200MB each)
                  </p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                      Selected Files ({uploadedFiles.length})
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-gray-400" />
                            <div className="truncate max-w-xs">
                              <div className="font-medium text-gray-900 dark:text-white truncate">
                                {file.name}
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {formatFileSize(file.size)} • {getFileTypeFromMime(file.type)}
                              </div>
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              const newFiles = [...uploadedFiles];
                              newFiles.splice(index, 1);
                              setUploadedFiles(newFiles);
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Subject
                      </label>
                      <select 
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                        value={editingContent.subject || ''}
                        onChange={(e) => setEditingContent({...editingContent, subject: e.target.value})}
                      >
                        <option value="">Select Subject</option>
                        {subjects.map(subject => (
                          <option key={subject.id} value={subject.name}>{subject.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Folder
                      </label>
                      <div className="flex gap-2">
                        <select 
                          className="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                          value={editingContent.folder || ''}
                          onChange={(e) => setEditingContent({...editingContent, folder: e.target.value})}
                        >
                          <option value="">Select Folder</option>
                          {folders.map(folder => (
                            <option key={folder.id} value={folder.name}>{folder.name}</option>
                          ))}
                        </select>
                        <button 
                          onClick={() => setShowNewFolderModal(true)}
                          className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Assign to Classes
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {classes.map(cls => (
                        <label key={cls.id} className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-pointer">
                          <input 
                            type="checkbox"
                            checked={editingContent.assigned_to?.includes(cls.id) || false}
                            onChange={(e) => {
                              const assigned = editingContent.assigned_to || [];
                              if (e.target.checked) {
                                setEditingContent({
                                  ...editingContent,
                                  assigned_to: [...assigned, cls.id]
                                });
                              } else {
                                setEditingContent({
                                  ...editingContent,
                                  assigned_to: assigned.filter(id => id !== cls.id)
                                });
                              }
                            }}
                            className="rounded"
                          />
                          <span>{cls.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Tags (comma separated)
                    </label>
                    <input 
                      type="text"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                      placeholder="e.g., algebra, math, fundamentals"
                      value={editingContent.tags?.join(', ') || ''}
                      onChange={(e) => setEditingContent({
                        ...editingContent,
                        tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                      })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Access Level
                    </label>
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                      value={editingContent.access || 'private'}
                      onChange={(e) => setEditingContent({...editingContent, access: e.target.value as any})}
                    >
                      <option value="private">Private (Only you)</option>
                      <option value="restricted">Restricted (Assigned classes only)</option>
                      <option value="public">Public (All users)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button 
                    onClick={() => {
                      setShowUploadModal(false);
                      setUploadedFiles([]);
                    }}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => uploadFiles(uploadedFiles)}
                    disabled={uploadedFiles.length === 0 || uploading}
                    className={`px-6 py-2 rounded-lg flex items-center gap-2 ${
                      uploadedFiles.length === 0 || uploading
                        ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:opacity-90 transition-opacity'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    Upload {uploadedFiles.length > 0 ? `(${uploadedFiles.length})` : ''}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    )
  );

  const renderNewFolderModal = () => (
    showNewFolderModal && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-md">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Folder</h3>
            <input
              type="text"
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg mb-4"
              placeholder="Enter folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowNewFolderModal(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim()}
                className={`px-4 py-2 rounded-lg ${
                  !newFolderName.trim()
                    ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Create Folder
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  );

  // UPDATED: Media Player Modal - Uses preview endpoint
  const MediaPlayerModal: React.FC<{
    content: ContentItem;
    onClose: () => void;
  }> = ({ content, onClose }) => {
    const mediaUrl = `${API_BASE_URL}/${content.id}/preview`;
    
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
        <div className="relative w-full max-w-6xl">
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
          >
            <X className="w-8 h-8" />
          </button>
          
          {content.mime_type?.startsWith('video/') ? (
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              <video
                src={mediaUrl}
                controls
                autoPlay
                className="w-full h-full"
                controlsList="nodownload"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : (
            <div className="bg-gray-900 rounded-xl p-8">
              <div className="text-center mb-8">
                <div className="p-6 bg-blue-500/10 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                  <Mic className="w-12 h-12 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{content.title}</h3>
                <p className="text-gray-400">{content.author} • {content.subject}</p>
              </div>
              <div className="max-w-md mx-auto">
                <audio
                  src={mediaUrl}
                  controls
                  autoPlay
                  className="w-full"
                  controlsList="nodownload"
                >
                  Your browser does not support the audio element.
                </audio>
              </div>
            </div>
          )}
          
          <div className="mt-4 text-center text-white">
            <p className="font-medium">{content.title}</p>
            <p className="text-sm text-gray-400">
              {content.file_size_formatted} • {content.mime_type}
            </p>
            <button
              onClick={() => handleDownload(content)}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 mx-auto"
            >
              <Download className="w-4 h-4" />
              Download File
            </button>
          </div>
        </div>
      </div>
    );
  };

  // NEW: Simple Preview Modal for images
  const FilePreviewModal: React.FC<{
    content: ContentItem;
    onClose: () => void;
  }> = ({ content, onClose }) => {
    const previewUrl = `${API_BASE_URL}/${content.id}/preview`;
    
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
        <div className="relative w-full max-w-6xl">
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors z-10"
          >
            <X className="w-8 h-8" />
          </button>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden">
            <div className="p-4 bg-gray-100 dark:bg-gray-900 border-b border-gray-300 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {content.original_filename}
              </h3>
            </div>
            <div className="max-h-[70vh] overflow-auto flex items-center justify-center">
              <img 
                src={previewUrl} 
                alt={content.title}
                className="max-w-full max-h-[60vh] object-contain"
              />
            </div>
            <div className="p-4 bg-gray-100 dark:bg-gray-900 border-t border-gray-300 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {content.file_size_formatted} • {content.mime_type}
                  </p>
                </div>
                <button
                  onClick={() => handleDownload(content)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Content Management</h3>
            <p className="text-gray-600 dark:text-gray-400">Create and manage learning materials</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowUploadModal(true)}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
            <button 
              onClick={() => {
                setEditingContent({});
                setShowEditor(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Create New
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Loading content...</p>
          </div>
        )}

        {/* Content Stats */}
        {stats && !loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">{stats.total_content}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Items</div>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">{stats.published_content}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Published</div>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">{stats.total_views}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Views</div>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">{stats.avg_completion.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Avg Completion</div>
            </div>
            <div className="bg-pink-50 dark:bg-pink-900/20 rounded-lg p-4">
              <div className="text-2xl font-bold text-pink-600 dark:text-pink-400 mb-1">{stats.total_likes}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Likes</div>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4">
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">{stats.total_downloads}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Downloads</div>
            </div>
          </div>
        )}

        {/* Content Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {contentTabs.map((tab) => {
            const count = tab.id === 'all' 
              ? contentItems.length 
              : contentItems.filter(c => c.type === tab.id).length;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {tab.icon}
                {tab.label}
                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                  activeTab === tab.id
                    ? 'bg-white/20'
                    : 'bg-gray-200 dark:bg-gray-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search and Filters */}
        {renderFilters()}

        {/* Sort Controls */}
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Showing {contentItems.length} items
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Sort by:</span>
            <select
              className="px-3 py-1 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="uploaded_at">Date Uploaded</option>
              <option value="title">Title</option>
              <option value="views">Views</option>
              <option value="completion">Completion Rate</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={fetchAllData}
              className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Content Grid/List */}
        {!loading && (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contentItems.map((item) => (
                <ContentCard 
                  key={item.id}
                  item={item}
                  onView={() => handleViewFile(item)}
                  onEdit={() => handleEdit(item)}
                  onDelete={() => handleDelete(item.id)}
                  onDownload={() => handleDownload(item)}
                  onLike={() => handleLike(item.id)}
                  getContentIcon={getContentIcon}
                  getContentTypeColor={getContentTypeColor}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {contentItems.map((item) => (
                <ContentListItem 
                  key={item.id}
                  item={item}
                  onView={() => handleViewFile(item)}
                  onEdit={() => handleEdit(item)}
                  onDelete={() => handleDelete(item.id)}
                  onDownload={() => handleDownload(item)}
                  getContentIcon={getContentIcon}
                  getContentTypeColor={getContentTypeColor}
                />
              ))}
            </div>
          )
        )}

        {!loading && contentItems.length === 0 && (
          <div className="py-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No content found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {searchTerm ? `No content matches "${searchTerm}"` : 'No content matches the selected filters'}
            </p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedFolder('all');
                setSelectedSubject('all');
                setSelectedStatus('all');
                setSelectedClass('all');
              }}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Content Details Modal */}
      {showDetails && selectedContent && (
        <ContentDetailsModal
          content={selectedContent}
          onClose={() => setShowDetails(false)}
          onEdit={() => {
            setShowDetails(false);
            handleEdit(selectedContent);
          }}
          onDownload={() => handleDownload(selectedContent)}
          onView={() => {
            setShowDetails(false);
            handleViewFile(selectedContent);
          }}
          getContentIcon={getContentIcon}
          getContentTypeColor={getContentTypeColor}
          getStatusColor={getStatusColor}
          getAccessColor={getAccessColor}
          getFolderColor={getFolderColor}
          classes={classes}
        />
      )}

      {/* Upload Modal */}
      {renderUploadModal()}

      {/* New Folder Modal */}
      {renderNewFolderModal()}

      {/* Content Editor Modal */}
      {showEditor && (
        <ContentEditorModal
          editingContent={editingContent}
          setEditingContent={setEditingContent}
          handleSaveContent={handleSaveContent}
          setShowEditor={setShowEditor}
          subjects={subjects}
          folders={folders}
          classes={classes}
        />
      )}

      {/* Media Player Modal */}
      {showMediaPlayer && selectedContent && (
        <MediaPlayerModal
          content={selectedContent}
          onClose={() => {
            setShowMediaPlayer(false);
            setSelectedContent(null);
          }}
        />
      )}

      {/* File Preview Modal for images */}
      {showFilePreview && selectedContent && selectedContent.mime_type?.startsWith('image/') && (
        <FilePreviewModal
          content={selectedContent}
          onClose={() => {
            setShowFilePreview(false);
            setSelectedContent(null);
          }}
        />
      )}
    </div>
  );
};

// Helper components remain the same...
const ContentCard: React.FC<{
  item: ContentItem;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDownload: () => void;
  onLike: () => void;
  getContentIcon: (type: ContentItem['type']) => JSX.Element;
  getContentTypeColor: (type: ContentItem['type']) => string;
}> = ({ item, onView, onEdit, onDelete, onDownload, onLike, getContentIcon, getContentTypeColor }) => {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors group">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${getContentTypeColor(item.type)}`}>
            {getContentIcon(item.type)}
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {item.title}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">{item.subject} • {item.topic}</div>
          </div>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(item.status)}`}>
          {item.status}
        </span>
      </div>
      
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {item.description || 'No description'}
      </p>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {item.tags.slice(0, 3).map((tag, index) => (
          <span key={index} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
            {tag}
          </span>
        ))}
        {item.tags.length > 3 && (
          <span className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
            +{item.tags.length - 3}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{item.views}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Views</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{item.downloads}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Downloads</div>
        </div>
      </div>

      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-4">
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(item.uploaded_at).toLocaleDateString()}
        </div>
        <div className="flex items-center gap-1">
          <Folder className="w-3 h-3" />
          {item.folder}
        </div>
      </div>

      <div className="flex gap-2">
        <button 
          onClick={onView}
          className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors"
        >
          {item.mime_type?.startsWith('video/') || item.mime_type?.startsWith('audio/') ? (
            <Play className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
          View
        </button>
        <button 
          onClick={onDownload}
          className="flex-1 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
        <button 
          onClick={onEdit}
          className="p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button 
          onClick={onDelete}
          className="p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const ContentListItem: React.FC<{
  item: ContentItem;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDownload: () => void;
  getContentIcon: (type: ContentItem['type']) => JSX.Element;
  getContentTypeColor: (type: ContentItem['type']) => string;
}> = ({ item, onView, onEdit, onDelete, onDownload, getContentIcon, getContentTypeColor }) => {
  return (
    <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group">
      <div className={`p-3 rounded-lg ${getContentTypeColor(item.type)} mr-4`}>
        {getContentIcon(item.type)}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <h4 className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {item.title}
          </h4>
          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(item.status)}`}>
            {item.status}
          </span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 truncate mb-2">
          {item.description || 'No description'}
        </p>
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          <span>{item.subject} • {item.topic}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Folder className="w-3 h-3" />
            {item.folder}
          </span>
          <span>•</span>
          <span>{item.file_size_formatted}</span>
          <span>•</span>
          <span>{new Date(item.uploaded_at).toLocaleDateString()}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2 ml-4">
        <div className="text-right mr-4">
          <div className="text-lg font-bold text-gray-900 dark:text-white">{item.views}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Views</div>
        </div>
        
        <button 
          onClick={onView}
          className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors"
          title={item.mime_type?.startsWith('video/') || item.mime_type?.startsWith('audio/') ? "Play" : "View"}
        >
          {item.mime_type?.startsWith('video/') || item.mime_type?.startsWith('audio/') ? (
            <Play className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
        </button>
        <button 
          onClick={onDownload}
          className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Download"
        >
          <Download className="w-4 h-4" />
        </button>
        <button 
          onClick={onEdit}
          className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-colors"
          title="Edit"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button 
          onClick={onDelete}
          className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 rounded-lg transition-colors"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const ContentDetailsModal: React.FC<{
  content: ContentItem;
  onClose: () => void;
  onEdit: () => void;
  onDownload: () => void;
  onView: () => void;
  getContentIcon: (type: ContentItem['type']) => JSX.Element;
  getContentTypeColor: (type: ContentItem['type']) => string;
  getStatusColor: (status: string) => string;
  getAccessColor: (access: string) => string;
  getFolderColor: (color: string) => string;
  classes: Class[];
}> = ({ 
  content, 
  onClose, 
  onEdit, 
  onDownload, 
  onView,
  getContentIcon, 
  getContentTypeColor,
  getStatusColor,
  getAccessColor,
  getFolderColor,
  classes
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Content Details</h3>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex items-start gap-6 mb-6">
            <div className={`p-4 rounded-xl ${getContentTypeColor(content.type)}`}>
              {getContentIcon(content.type)}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{content.title}</h2>
              <p className="text-gray-600 dark:text-gray-400">{content.description}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Basic Information</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <span className="font-medium">{content.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Subject:</span>
                  <span className="font-medium">{content.subject}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Topic:</span>
                  <span className="font-medium">{content.topic || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status:</span>
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(content.status)}`}>
                    {content.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Access:</span>
                  <span className={`px-2 py-1 rounded text-xs ${getAccessColor(content.access)}`}>
                    {content.access}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">File Information</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">File Name:</span>
                  <span className="font-medium">{content.original_filename}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">File Size:</span>
                  <span className="font-medium">{content.file_size_formatted}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Uploaded:</span>
                  <span className="font-medium">
                    {new Date(content.uploaded_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Folder:</span>
                  <span className="font-medium">{content.folder}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Author:</span>
                  <span className="font-medium">{content.author}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Assigned Classes</h4>
            <div className="flex flex-wrap gap-2">
              {content.assigned_to.map(classId => {
                const classInfo = classes.find(c => c.id === classId);
                return classInfo ? (
                  <span key={classId} className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded-lg text-sm">
                    {classInfo.name}
                  </span>
                ) : null;
              })}
              {content.assigned_to.length === 0 && (
                <span className="text-gray-500 dark:text-gray-400">Not assigned to any classes</span>
              )}
            </div>
          </div>
          
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {content.tags.map((tag, index) => (
                <span key={index} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm">
                  {tag}
                </span>
              ))}
              {content.tags.length === 0 && (
                <span className="text-gray-500 dark:text-gray-400">No tags</span>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{content.views}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Views</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{content.downloads}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Downloads</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{content.likes}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Likes</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{content.completion_rate}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Completion</div>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button 
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
            <button 
              onClick={onView}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {content.mime_type?.startsWith('video/') || content.mime_type?.startsWith('audio/') ? (
                <Play className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              View File
            </button>
            <button 
              onClick={onDownload}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button 
              onClick={onEdit}
              className="px-4 py-2 bg-gray-800 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-900 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ContentEditorModal: React.FC<{
  editingContent: Partial<ContentItem>;
  setEditingContent: React.Dispatch<React.SetStateAction<Partial<ContentItem>>>;
  handleSaveContent: () => void;
  setShowEditor: (show: boolean) => void;
  subjects: Subject[];
  folders: Folder[];
  classes: Class[];
}> = ({ editingContent, setEditingContent, handleSaveContent, setShowEditor, subjects, folders, classes }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {editingContent.id ? 'Edit Content' : 'Create New Content'}
            </h3>
            <button 
              onClick={() => {
                setShowEditor(false);
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={editingContent.title || ''}
                  onChange={(e) => setEditingContent({...editingContent, title: e.target.value})}
                  placeholder="Enter content title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Type
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={editingContent.type || 'lesson'}
                  onChange={(e) => setEditingContent({...editingContent, type: e.target.value as ContentItem['type']})}
                >
                  <option value="lesson">Lesson</option>
                  <option value="video">Video</option>
                  <option value="assignment">Assignment</option>
                  <option value="quiz">Quiz</option>
                  <option value="document">Document</option>
                  <option value="audio">Audio</option>
                  <option value="image">Image</option>
                  <option value="presentation">Presentation</option>
                  <option value="spreadsheet">Spreadsheet</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg min-h-[100px]"
                value={editingContent.description || ''}
                onChange={(e) => setEditingContent({...editingContent, description: e.target.value})}
                placeholder="Enter content description"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Subject
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={editingContent.subject || ''}
                  onChange={(e) => setEditingContent({...editingContent, subject: e.target.value})}
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.name}>{subject.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Folder
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={editingContent.folder || ''}
                  onChange={(e) => setEditingContent({...editingContent, folder: e.target.value})}
                >
                  <option value="">Select Folder</option>
                  {folders.map(folder => (
                    <option key={folder.id} value={folder.name}>{folder.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Assign to Classes
              </label>
              <div className="flex flex-wrap gap-2">
                {classes.map(cls => (
                  <label key={cls.id} className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingContent.assigned_to?.includes(cls.id) || false}
                      onChange={(e) => {
                        const assigned = editingContent.assigned_to || [];
                        if (e.target.checked) {
                          setEditingContent({
                            ...editingContent,
                            assigned_to: [...assigned, cls.id]
                          });
                        } else {
                          setEditingContent({
                            ...editingContent,
                            assigned_to: assigned.filter(id => id !== cls.id)
                          });
                        }
                      }}
                      className="rounded"
                    />
                    <span>{cls.name}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                value={editingContent.tags?.join(', ') || ''}
                onChange={(e) => setEditingContent({
                  ...editingContent,
                  tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                })}
                placeholder="e.g., algebra, math, fundamentals"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={editingContent.status || 'draft'}
                  onChange={(e) => setEditingContent({...editingContent, status: e.target.value as ContentItem['status']})}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Access Level
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg"
                  value={editingContent.access || 'private'}
                  onChange={(e) => setEditingContent({...editingContent, access: e.target.value as ContentItem['access']})}
                >
                  <option value="private">Private (Only you)</option>
                  <option value="restricted">Restricted (Assigned classes only)</option>
                  <option value="public">Public (All users)</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setShowEditor(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveContent}
              disabled={!editingContent.title?.trim()}
              className={`px-6 py-2 rounded-lg flex items-center gap-2 ${
                !editingContent.title?.trim()
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600 transition-colors'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {editingContent.id ? 'Update Content' : 'Create Content'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper functions for colors
const getStatusColor = (status: string) => {
  switch (status) {
    case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    case 'published': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'archived': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

const getAccessColor = (access: string) => {
  switch (access) {
    case 'public': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'private': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'restricted': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

const getFolderColor = (color: string) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    indigo: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
    pink: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  };
  return colorMap[color] || colorMap.gray;
};

export default ContentManagement;