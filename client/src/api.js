import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 30000, // 30s — generous enough for Render cold starts
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('aharada_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiry
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isLoginUrl = error.config?.url?.includes('/auth/login');
      if (!isLoginUrl) {
        localStorage.removeItem('aharada_token');
        localStorage.removeItem('aharada_user');
        if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
          window.location.href = '/admin/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginAdmin = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Programs
export const getPrograms = () => api.get('/programs');
export const getProgram = (slug) => api.get(`/programs/${slug}`);
export const getProgramBySlug = (slug) => api.get(`/programs/${slug}`);
export const createProgram = (data) => api.post('/programs', data);
export const updateProgram = (id, data) => api.put(`/programs/${id}`, data);
export const deleteProgram = (id) => api.delete(`/programs/${id}`);
export const uploadProgramImage = (formData) =>
  api.post('/programs/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const fetchProgramImage = (url) =>
  api.post('/programs/fetch-image', { url });

// Faculty
export const getFaculty = () => api.get('/faculty');
export const createFaculty = (data) => api.post('/faculty', data);
export const updateFaculty = (id, data) => api.put(`/faculty/${id}`, data);
export const deleteFaculty = (id) => api.delete(`/faculty/${id}`);
export const uploadFacultyImage = (formData) =>
  api.post('/faculty/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const fetchFacultyImage = (url) =>
  api.post('/faculty/fetch-image', { url });

// Events
export const getEvents = () => api.get('/events');
export const createEvent = (data) => api.post('/events', data);
export const uploadEventImage = (formData) =>
  api.post('/events/upload-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const fetchEventImage = (url) => api.post('/events/fetch-image', { url });
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);

// Enquiries
export const submitEnquiry = (data) => api.post('/enquiries', data);
export const getEnquiries = (params) => api.get('/enquiries', { params });
export const getAdmissionLeads = (params) => api.get('/enquiries', { params: { ...params, type: 'admission_lead' } });
export const getContactEnquiries = (params) => api.get('/enquiries', { params: { ...params, type: 'enquiry' } });
export const getEnquiryStats = (type) => api.get('/enquiries/stats', { params: type ? { type } : {} });
export const getProgramLeadStats = () => api.get('/enquiries/program-stats');
export const updateEnquiry = (id, data) => api.put(`/enquiries/${id}`, data);
export const deleteEnquiry = (id) => api.delete(`/enquiries/${id}`);

// OTP
export const sendOTP   = (phone) => api.post('/otp/send',   { phone });
export const verifyOTP = (phone, otp) => api.post('/otp/verify', { phone, otp });


// Brochures
export const getBrochures = (params) => api.get('/brochures', { params });
export const uploadBrochure = (data) => api.post('/brochures', data);
export const getAllBrochures = () => api.get('/brochures/admin');
export const updateBrochure = (id, data) => api.put(`/brochures/${id}`, data);
export const deleteBrochure = (id) => api.delete(`/brochures/${id}`);
export const downloadBrochure = (id) => `${API_BASE}/api/brochures/download/${id}`;

// Placements
export const getPlacements = (page = 1, limit = 15) => api.get('/placements', { params: { page, limit } });
export const getAllPlacementsAdmin = () => api.get('/placements/admin');
export const getPlacement = (id) => api.get(`/placements/${id}`);
export const createPlacement = (data) => api.post('/placements', data);
export const updatePlacement = (id, data) => api.put(`/placements/${id}`, data);
export const deletePlacement = (id) => api.delete(`/placements/${id}`);
export const uploadPlacementImage = (formData) =>
  api.post('/placements/upload-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const fetchPlacementImage = (url) => api.post('/placements/fetch-image', { url });

// Site Content — Campus Photos
export const getCampusPhotos = () => api.get('/site-content/campus-photos');
export const getCampusPhotosAdmin = () => api.get('/site-content/campus-photos/admin');
export const createCampusPhoto = (data) => api.post('/site-content/campus-photos', data);
export const updateCampusPhoto = (id, data) => api.put(`/site-content/campus-photos/${id}`, data);
export const deleteCampusPhoto = (id) => api.delete(`/site-content/campus-photos/${id}`);

// Site Content — Company Partners
export const getCompanyPartners = () => api.get('/site-content/company-partners');
export const getCompanyPartnersAdmin = () => api.get('/site-content/company-partners/admin');
export const createCompanyPartner = (data) => api.post('/site-content/company-partners', data);
export const updateCompanyPartner = (id, data) => api.put(`/site-content/company-partners/${id}`, data);
export const deleteCompanyPartner = (id) => api.delete(`/site-content/company-partners/${id}`);

// Site Content — shared image upload
export const uploadSiteImage = (formData) =>
  api.post('/site-content/upload-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const fetchSiteImage = (url) => api.post('/site-content/fetch-image', { url });

// Digital Library / Books
export const getBooks = (params) => api.get('/books', { params });
export const getBookOptions = (params) => api.get('/books/options', { params });
export const recordBookDownload = (id) => api.get(`/books/download/${id}`);
export const getAllBooksAdmin = () => api.get('/books/admin');
export const createBook = (data) => {
  if (data instanceof FormData) {
    return api.post('/books', data, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
  return api.post('/books', data);
};
export const updateBook = (id, data) => {
  if (data instanceof FormData) {
    return api.put(`/books/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
  return api.put(`/books/${id}`, data);
};
export const deleteBook = (id) => api.delete(`/books/${id}`);

// Student Feedback
export const submitFeedback = (data) => api.post('/feedback', data);
export const getFeedbacks = (params) => api.get('/feedback', { params });
export const getFeedbackStats = () => api.get('/feedback/stats');
export const updateFeedbackStatus = (id, status) => api.put(`/feedback/${id}/status`, { status });
export const deleteFeedback = (id) => api.delete(`/feedback/${id}`);

// Faculty Roles & Responsibilities
export const getFacultyRoles = () => api.get('/faculty-roles');
export const getAllFacultyRolesAdmin = () => api.get('/faculty-roles/admin');
export const createFacultyRole = (data) => api.post('/faculty-roles', data);
export const updateFacultyRole = (id, data) => api.put(`/faculty-roles/${id}`, data);
export const deleteFacultyRole = (id) => api.delete(`/faculty-roles/${id}`);

// Storage Diagnostic
export const getStorageStatus = () => api.get('/storage/status');

// Admin Users & Granular Permission Management (Super Admin)
export const getAdminUsers = () => api.get('/admin-users');
export const createAdminUser = (data) => api.post('/admin-users', data);
export const updateAdminUser = (id, data) => api.put(`/admin-users/${id}`, data);
export const toggleAdminUserStatus = (id) => api.patch(`/admin-users/${id}/status`);
export const deleteAdminUser = (id) => api.delete(`/admin-users/${id}`);

// Book & Notes Approval Workflow (Super Admin)
export const approveBook = (id, isApproved = true, approvalNotes = '') =>
  api.patch(`/books/${id}/approve`, { isApproved, approvalNotes });

// NPTEL Certificate Portal — Students NPTEL Upload & Admin NPTEL Record
const nptelStudentAuth = () => {
  const token = localStorage.getItem('nptel_student_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getNptelProgrammes = () => api.get('/nptel/programmes');
export const nptelStudentLogin = (roll, dob) => api.post('/nptel/login', { roll, dob });
export const nptelStudentRegister = (data) => api.post('/nptel/register', data);
export const getNptelStudentMe = () => api.get('/nptel/me', { headers: nptelStudentAuth() });
export const updateNptelStudentProfile = (data) =>
  api.put('/nptel/profile', data, { headers: nptelStudentAuth() });
export const createNptelRecord = (formData) =>
  api.post('/nptel/records', formData, {
    headers: { ...nptelStudentAuth(), 'Content-Type': 'multipart/form-data' },
  });
export const updateNptelRecord = (id, formData) =>
  api.put(`/nptel/records/${id}`, formData, {
    headers: { ...nptelStudentAuth(), 'Content-Type': 'multipart/form-data' },
  });
export const deleteNptelRecord = (id) =>
  api.delete(`/nptel/records/${id}`, { headers: nptelStudentAuth() });
export const getNptelCertUrl = (id) => `${API_BASE}/api/nptel/file/${id}`;

// Admin NPTEL Record
export const getAdminNptelAll = () => api.get('/nptel/admin/all');
export const verifyNptelRecord = (id, cb) =>
  api.patch(`/nptel/admin/records/${id}/verify`, { cb });
export const rejectNptelRecord = (id, remark, cb) =>
  api.patch(`/nptel/admin/records/${id}/reject`, { remark, cb });
export const updateNptelCredits = (id, cb) =>
  api.patch(`/nptel/admin/records/${id}/credits`, { cb });
export const markNptelErpUpdated = (id) =>
  api.patch(`/nptel/admin/records/${id}/erp`);
export const sendNptelToCoe = (ids) => api.post('/nptel/admin/send-coe', { ids });
export const saveNptelProgrammes = (progs) => api.put('/nptel/admin/programmes', { progs });
export const saveNptelReportNotes = (rep) => api.put('/nptel/admin/report-notes', { rep });

export default api;


