const express = require('express');
const router = express.Router();
const {
  protectStudent,
  getProgrammes,
  studentLogin,
  studentRegister,
  getStudentMe,
  updateStudentProfile,
  createRecord,
  updateRecord,
  deleteRecord,
  serveCertFile,
  getAdminAll,
  verifyRecord,
  rejectRecord,
  updateStudentCredits,
  sendToCoe,
  markErpUpdated,
  saveProgrammes,
  saveReportNotes,
} = require('../controllers/nptelController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissionMiddleware');
const { uploadNptelCert } = require('../middleware/upload');

// Public & Student Routes
router.get('/programmes', getProgrammes);
router.post('/login', studentLogin);
router.post('/register', studentRegister);
router.get('/file/:id', serveCertFile);

router.get('/me', protectStudent, getStudentMe);
router.put('/profile', protectStudent, updateStudentProfile);
router.post('/records', protectStudent, uploadNptelCert.single('cert'), createRecord);
router.put('/records/:id', protectStudent, uploadNptelCert.single('cert'), updateRecord);
router.delete('/records/:id', protectStudent, deleteRecord);

// Admin NPTEL Record Routes (requires 'nptel' permission or superadmin)
router.get('/admin/all', protect, requirePermission('nptel'), getAdminAll);
router.patch('/admin/records/:id/verify', protect, requirePermission('nptel'), verifyRecord);
router.patch('/admin/records/:id/reject', protect, requirePermission('nptel'), rejectRecord);
router.patch('/admin/records/:id/credits', protect, requirePermission('nptel'), updateStudentCredits);
router.patch('/admin/records/:id/erp', protect, requirePermission('nptel'), markErpUpdated);
router.post('/admin/send-coe', protect, requirePermission('nptel'), sendToCoe);
router.put('/admin/programmes', protect, requirePermission('nptel'), saveProgrammes);
router.put('/admin/report-notes', protect, requirePermission('nptel'), saveReportNotes);

module.exports = router;

