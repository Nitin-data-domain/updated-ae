const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const { NptelStudent, NptelRecord, NptelSetting } = require('../models');
const { nptelDir, getAllSubDirs } = require('../utils/storageConfig');

const JWT_SECRET = process.env.JWT_SECRET || 'aharada_jwt_secret_key_2026';

const DEFAULT_PROGS = [
  'B.Tech (Aerospace Engineering)',
  'MBA Aviation Management',
  'BBA Data Analytics & Artificial Intelligence',
  'BBA Entrepreneurship and Innovation',
  'BBA Aviation and Travel Management',
  'BSc Aeronautical Science',
];

async function getSetting(key, fallback) {
  const row = await NptelSetting.findByPk(key);
  if (!row || !row.value) return fallback;
  try {
    return JSON.parse(row.value);
  } catch (_) {
    return fallback;
  }
}

async function setSetting(key, value) {
  const json = JSON.stringify(value);
  const existing = await NptelSetting.findByPk(key);
  if (existing) {
    await existing.update({ value: json });
  } else {
    await NptelSetting.create({ key, value: json });
  }
}

function signStudentToken(student) {
  return jwt.sign(
    { type: 'nptel_student', id: student.id, roll: student.roll },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}

// Middleware to authenticate NPTEL student session token
exports.protectStudent = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Student session expired. Please sign in again.' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== 'nptel_student' || !decoded.id) {
      return res.status(401).json({ success: false, message: 'Invalid student session token.' });
    }
    const student = await NptelStudent.findByPk(decoded.id);
    if (!student) {
      return res.status(401).json({ success: false, message: 'Student record not found.' });
    }
    req.nptelStudent = student;
    next();
  } catch (_) {
    return res.status(401).json({ success: false, message: 'Student session expired. Please sign in again.' });
  }
};

// GET /api/nptel/programmes
exports.getProgrammes = async (req, res) => {
  try {
    const progs = await getSetting('progs', DEFAULT_PROGS);
    res.json({ success: true, data: progs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/nptel/login
exports.studentLogin = async (req, res) => {
  try {
    const roll = String(req.body.roll || '').trim().toUpperCase();
    const dob = String(req.body.dob || '').trim();
    if (!roll || !dob) {
      return res.status(400).json({ success: false, message: 'Roll number and date of birth are required.' });
    }

    const student = await NptelStudent.findOne({ where: { roll } });
    if (!student) {
      return res.json({ success: true, isNew: true, roll, dob });
    }

    if (student.dob !== dob) {
      return res.status(401).json({ success: false, message: 'Date of birth does not match this roll number.' });
    }

    const records = await NptelRecord.findAll({
      where: { studentId: student.id },
      order: [['createdAt', 'DESC']],
    });
    const progs = await getSetting('progs', DEFAULT_PROGS);
    const token = signStudentToken(student);

    res.json({
      success: true,
      isNew: false,
      token,
      student,
      records,
      progs,
    });
  } catch (err) {
    console.error('nptel studentLogin error:', err);
    res.status(500).json({ success: false, message: 'Failed to sign in.' });
  }
};

// POST /api/nptel/register
exports.studentRegister = async (req, res) => {
  try {
    const roll = String(req.body.roll || '').trim().toUpperCase();
    const dob = String(req.body.dob || '').trim();
    const { name, adm, prog, batch, sem, mobile, email } = req.body;

    if (!roll || !dob || !name || !adm || !prog || prog === 'Select programme' || !batch || !mobile || !email) {
      return res.status(400).json({ success: false, message: 'Please complete all required registration fields.' });
    }

    const existing = await NptelStudent.findOne({ where: { roll } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Roll number is already registered. Please sign in.' });
    }

    const student = await NptelStudent.create({
      roll,
      dob,
      name: name.trim(),
      adm: String(adm).trim(),
      prog: String(prog).trim(),
      batch: String(batch).trim(),
      sem: String(sem || '1st Semester').trim(),
      mobile: String(mobile).trim(),
      email: String(email).trim(),
      cb: 0,
    });

    const progs = await getSetting('progs', DEFAULT_PROGS);
    const token = signStudentToken(student);

    res.status(201).json({
      success: true,
      token,
      student,
      records: [],
      progs,
    });
  } catch (err) {
    console.error('nptel studentRegister error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/nptel/me
exports.getStudentMe = async (req, res) => {
  try {
    const student = req.nptelStudent;
    const records = await NptelRecord.findAll({
      where: { studentId: student.id },
      order: [['createdAt', 'DESC']],
    });
    const progs = await getSetting('progs', DEFAULT_PROGS);
    res.json({ success: true, student, records, progs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/nptel/profile
exports.updateStudentProfile = async (req, res) => {
  try {
    const student = req.nptelStudent;
    const { name, adm, prog, batch, sem, mobile, email } = req.body;
    await student.update({
      name: name ? String(name).trim() : student.name,
      adm: adm !== undefined ? String(adm).trim() : student.adm,
      prog: prog ? String(prog).trim() : student.prog,
      batch: batch !== undefined ? String(batch).trim() : student.batch,
      sem: sem ? String(sem).trim() : student.sem,
      mobile: mobile !== undefined ? String(mobile).trim() : student.mobile,
      email: email !== undefined ? String(email).trim() : student.email,
    });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/nptel/records
exports.createRecord = async (req, res) => {
  try {
    const student = req.nptelStudent;
    const { platform, nreg, course, enrId, examDate, examStatus, score, result, credits } = req.body;

    if (!platform || !course) {
      return res.status(400).json({ success: false, message: 'Certificate provider and course name are required.' });
    }

    const today = new Date().toISOString().slice(0, 10);
    let certUrl = '';
    let certName = '';
    if (req.file) {
      certUrl = `/uploads/nptel/${req.file.filename}`;
      certName = req.file.originalname || req.file.filename;
    }

    const record = await NptelRecord.create({
      studentId: student.id,
      roll: student.roll,
      platform: String(platform).trim(),
      nreg: String(nreg || 'Yes').trim(),
      course: String(course).trim(),
      enrId: String(enrId || '').trim(),
      examDate: String(examDate || '').trim(),
      examStatus: String(examStatus || 'Appeared').trim(),
      score: score !== undefined && score !== null ? String(score).trim() : '',
      result: String(result || 'Pending').trim(),
      credits: credits !== '' && credits !== undefined ? Number(credits) || 0 : 0,
      certUrl,
      certName,
      upAt: req.file ? today : '',
      verified: false,
      emailed: false,
      rejected: false,
      remark: '',
      erpSt: '',
    });

    res.status(201).json({ success: true, data: record });
  } catch (err) {
    console.error('nptel createRecord error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/nptel/records/:id
exports.updateRecord = async (req, res) => {
  try {
    const student = req.nptelStudent;
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record || record.studentId !== student.id) {
      return res.status(404).json({ success: false, message: 'Course entry not found.' });
    }
    if (record.verified) {
      return res.status(403).json({ success: false, message: 'Verified entries are locked and cannot be edited.' });
    }

    const { platform, nreg, course, enrId, examDate, examStatus, score, result, credits } = req.body;
    const updates = {
      platform: platform !== undefined ? String(platform).trim() : record.platform,
      nreg: nreg !== undefined ? String(nreg).trim() : record.nreg,
      course: course !== undefined ? String(course).trim() : record.course,
      enrId: enrId !== undefined ? String(enrId).trim() : record.enrId,
      examDate: examDate !== undefined ? String(examDate).trim() : record.examDate,
      examStatus: examStatus !== undefined ? String(examStatus).trim() : record.examStatus,
      score: score !== undefined ? String(score).trim() : record.score,
      result: result !== undefined ? String(result).trim() : record.result,
      credits: credits !== undefined && credits !== '' ? Number(credits) || 0 : record.credits,
      rejected: false,
    };

    if (req.file) {
      updates.certUrl = `/uploads/nptel/${req.file.filename}`;
      updates.certName = req.file.originalname || req.file.filename;
      updates.upAt = new Date().toISOString().slice(0, 10);
    }

    await record.update(updates);
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/nptel/records/:id
exports.deleteRecord = async (req, res) => {
  try {
    const student = req.nptelStudent;
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record || record.studentId !== student.id) {
      return res.status(404).json({ success: false, message: 'Course entry not found.' });
    }
    if (record.verified) {
      return res.status(403).json({ success: false, message: 'Verified entries are locked and cannot be deleted.' });
    }
    await record.destroy();
    res.json({ success: true, message: 'Entry deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/nptel/file/:id
exports.serveCertFile = async (req, res) => {
  try {
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record || !record.certUrl) {
      return res.status(404).send('Certificate file not found');
    }
    const filename = path.basename(record.certUrl);
    const dirs = [
      nptelDir,
      ...getAllSubDirs('nptel'),
      path.join(__dirname, '../uploads/nptel'),
      path.join(process.cwd(), 'uploads/nptel'),
    ];
    for (const d of dirs) {
      const fullPath = path.join(d, filename);
      if (fs.existsSync(fullPath)) {
        return res.sendFile(fullPath);
      }
    }
    return res.status(404).send('Certificate file missing on server');
  } catch (err) {
    console.error('serveCertFile error:', err);
    return res.status(500).send('Server error');
  }
};

// ── Admin Endpoints ──────────────────────────────────────────────────────────

// GET /api/nptel/admin/all
exports.getAdminAll = async (req, res) => {
  try {
    const [students, records, progs, rep] = await Promise.all([
      NptelStudent.findAll({ order: [['name', 'ASC']] }),
      NptelRecord.findAll({
        include: [{ model: NptelStudent, as: 'student' }],
        order: [['createdAt', 'DESC']],
      }),
      getSetting('progs', DEFAULT_PROGS),
      getSetting('rep', {}),
    ]);
    res.json({ success: true, students, records, progs, rep });
  } catch (err) {
    console.error('getAdminAll nptel error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/nptel/admin/records/:id/verify
exports.verifyRecord = async (req, res) => {
  try {
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    if (req.body.cb !== undefined && record.studentId) {
      await NptelStudent.update(
        { cb: Number(req.body.cb) || 0 },
        { where: { id: record.studentId } }
      );
    }

    await record.update({
      verified: true,
      rejected: false,
      remark: '',
      vby: req.user?.name || 'Faculty Admin',
    });

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/nptel/admin/records/:id/reject
exports.rejectRecord = async (req, res) => {
  try {
    const remark = String(req.body.remark || '').trim();
    if (!remark) {
      return res.status(400).json({ success: false, message: 'Add a remark to reject this certificate.' });
    }
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    if (req.body.cb !== undefined && record.studentId) {
      await NptelStudent.update(
        { cb: Number(req.body.cb) || 0 },
        { where: { id: record.studentId } }
      );
    }

    await record.update({
      rejected: true,
      verified: false,
      remark,
    });

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/nptel/admin/records/:id/credits
exports.updateStudentCredits = async (req, res) => {
  try {
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record || !record.studentId) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }
    const cb = Number(req.body.cb) || 0;
    await NptelStudent.update({ cb }, { where: { id: record.studentId } });
    res.json({ success: true, cb });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/nptel/admin/send-coe
exports.sendToCoe = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
    if (!ids.length) {
      return res.status(400).json({ success: false, message: 'No verified certificates selected.' });
    }
    const dt = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    await NptelRecord.update(
      { emailed: true, sent: dt },
      { where: { id: ids, verified: true } }
    );
    res.json({ success: true, message: `${ids.length} certificate(s) marked as sent to COE`, sent: dt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/nptel/admin/records/:id/erp
exports.markErpUpdated = async (req, res) => {
  try {
    const record = await NptelRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    const erpDate = new Date().toISOString().slice(0, 10);
    await record.update({
      erpSt: 'Updated',
      erpDate,
      updBy: req.user?.name || record.updBy || 'Faculty Admin',
    });

    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/nptel/admin/programmes
exports.saveProgrammes = async (req, res) => {
  try {
    const progs = Array.isArray(req.body.progs)
      ? req.body.progs.map((p) => String(p).trim()).filter(Boolean)
      : [];
    await setSetting('progs', progs);
    res.json({ success: true, data: progs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/nptel/admin/report-notes
exports.saveReportNotes = async (req, res) => {
  try {
    const rep = req.body.rep && typeof req.body.rep === 'object' ? req.body.rep : {};
    await setSetting('rep', rep);
    res.json({ success: true, data: rep });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

