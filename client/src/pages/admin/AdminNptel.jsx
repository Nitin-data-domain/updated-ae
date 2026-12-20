import { useState, useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'
import {
  FiUsers,
  FiBookOpen,
  FiClock,
  FiMail,
  FiSearch,
  FiDownload,
  FiCheck,
  FiEye,
  FiTrash2,
  FiArrowLeft,
  FiCopy,
  FiGrid,
  FiX,
  FiAward,
} from 'react-icons/fi'
import {
  getAdminNptelAll,
  verifyNptelRecord,
  rejectNptelRecord,
  updateNptelCredits,
  markNptelErpUpdated,
  sendNptelToCoe,
  saveNptelProgrammes,
  saveNptelReportNotes,
  getNptelCertUrl,
} from '../../api'
import './AdminNptel.css'

const CURRENT_YEAR = 2026

const STATUS_CLASS = {
  'Certificate pending': 'nptel-badge-pending',
  'Awaiting verification': 'nptel-badge-awaiting',
  Verified: 'nptel-badge-verified',
  'Sent to COE': 'nptel-badge-coe',
  Rejected: 'nptel-badge-rejected',
  'ERP updated': 'nptel-badge-verified',
}

const SMH = [
  'Student Name', 'Roll No.', 'Admission No.', 'Programme', 'Batch', 'Year/Semester',
  'Mobile No.', 'Email ID', 'Registered for Certification', 'Course / Certification',
  'Enrollment ID', 'Exam Date', 'Exam Status', 'Score', 'Result', 'Certificate Received',
  'Total credits required by college', 'Credits obtained so far', 'Certificate File/Link',
  'Certificate Verified', 'ERP Updated', 'ERP Update Date', 'Pending Action', 'Remarks',
]

const TRH = [
  'Date', 'Programme', 'Batch/Semester', 'Total Eligible Students', 'Registered',
  'Exam Registered', 'Appeared', 'Absent', 'Passed', 'Failed', 'Certificates Received',
  'ERP Updated', 'Pending ERP', 'Registration %', 'Appearance %', 'ERP Completion %',
]

const ERH = [
  'Student Name', 'Admission No.', 'Programme', 'Certificate Type', 'Course / Certification',
  'Certificate Received Date', 'Certificate Verified', 'ERP Update Required',
  'ERP Update Status', 'ERP Update Date', 'Updated By', 'Verification Checked By',
]

const ER2 = ['Issue / Error', 'Escalated To', 'Closure Date', 'Remarks']
const ERS = ['Registered', 'Appeared', 'Absent', 'Result Declared']

const getPassingYear = (b) => Number((/\d{4}\D+(\d{4})/.exec(b || '') || [])[1]) || 0
const getReqCredits = (b) => {
  const m = /(\d{4})\D+(\d{4})/.exec(b || '')
  return m ? (Number(m[2]) - Number(m[1])) * 2 : 0
}
const getStatus = (r) =>
  r.rejected
    ? 'Rejected'
    : r.erpSt === 'Updated'
      ? 'ERP updated'
      : r.emailed
        ? 'Sent to COE'
        : r.verified
          ? 'Verified'
          : r.certName || r.certUrl
            ? 'Awaiting verification'
            : 'Certificate pending'
const getStage = (r) =>
  r.erpSt === 'Updated' ? 'erp' : r.emailed ? 'fwd' : r.verified ? 'ver' : 'new'
const getPendingAction = (r) =>
  !r.course
    ? 'Register for certification'
    : !(r.certName || r.certUrl)
      ? 'Certificate upload pending'
      : r.rejected
        ? 'Re-upload certificate'
        : !r.verified
          ? 'Verification pending'
          : !r.emailed
            ? 'Send to COE'
            : r.erpSt !== 'Updated'
              ? 'ERP update pending'
              : 'None'

export default function AdminNptel() {
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('dash') // 'dash' | 'rep'
  const [tab, setTab] = useState('new') // 'new' | 'ver' | 'fwd' | 'erp'

  const [students, setStudents] = useState([])
  const [records, setRecords] = useState([])
  const [progs, setProgs] = useState([])
  const [rep, setRep] = useState({})

  // Filters
  const [q, setQ] = useState('')
  const [fProv, setFProv] = useState('')
  const [fStat, setFStat] = useState('')
  const [fProg, setFProg] = useState('')
  const [fYear, setFYear] = useState('')
  const [showPassedOut, setShowPassedOut] = useState(true)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [padRows, setPadRows] = useState(60)

  // Modals
  const [previewRec, setPreviewRec] = useState(null)
  const [modalCb, setModalCb] = useState(0)
  const [modalRemark, setModalRemark] = useState('')
  const [showProgModal, setShowProgModal] = useState(false)
  const [newProgInput, setNewProgInput] = useState('')
  const [draftProgs, setDraftProgs] = useState([])

  useEffect(() => {
    document.title = 'NPTEL Record | Aharada Admin'
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await getAdminNptelAll()
      if (res.data?.success) {
        setStudents(res.data.students || [])
        setRecords(res.data.records || [])
        setProgs(res.data.progs || [])
        setRep(res.data.rep || {})
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load NPTEL records')
    } finally {
      setLoading(false)
    }
  }

  // Enrich records with student fields
  const studentMap = useMemo(() => {
    const map = {}
    students.forEach((s) => {
      map[s.id] = s
      map[s.roll] = s
    })
    return map
  }, [students])

  const enriched = useMemo(() => {
    return records.map((r) => {
      const st = r.student || studentMap[r.studentId] || studentMap[r.roll] || {}
      return {
        ...r,
        name: st.name || '',
        adm: st.adm || '',
        prog: st.prog || '',
        batch: st.batch || '',
        sem: st.sem || '',
        mobile: st.mobile || '',
        email: st.email || '',
        cb: Number(st.cb) || 0,
      }
    })
  }, [records, studentMap])

  const doneCreditsByRoll = useMemo(() => {
    const map = {}
    students.forEach((s) => {
      map[s.roll] = Number(s.cb) || 0
    })
    enriched.forEach((r) => {
      if (r.verified) {
        map[r.roll] = (map[r.roll] || 0) + (Number(r.credits) || 0)
      }
    })
    return map
  }, [students, enriched])

  const providers = useMemo(
    () => Array.from(new Set(enriched.map((r) => r.platform).filter(Boolean))).sort(),
    [enriched]
  )

  const passingYears = useMemo(
    () => Array.from(new Set(enriched.map((r) => getPassingYear(r.batch)).filter(Boolean))).sort(),
    [enriched]
  )

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return enriched.filter((r) => {
      if (!r.course) return false
      if (needle && !`${r.name} ${r.roll} ${r.course}`.toLowerCase().includes(needle)) return false
      if (fProv && r.platform !== fProv) return false
      if (fStat && getStatus(r) !== fStat) return false
      if (fProg && r.prog !== fProg) return false
      if (fYear && String(getPassingYear(r.batch)) !== String(fYear)) return false
      if (!showPassedOut && getPassingYear(r.batch) <= CURRENT_YEAR) return false
      return true
    })
  }, [enriched, q, fProv, fStat, fProg, fYear, showPassedOut])

  const tabCounts = useMemo(() => {
    const c = { new: 0, ver: 0, fwd: 0, erp: 0 }
    enriched.forEach((r) => {
      if (r.course) c[getStage(r)]++
    })
    return c
  }, [enriched])

  const tabRows = useMemo(() => filtered.filter((r) => getStage(r) === tab), [filtered, tab])

  const selectedVerifiedIds = useMemo(
    () => Array.from(selectedIds).filter((id) => enriched.find((r) => r.id === id && r.verified)),
    [selectedIds, enriched]
  )

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openPreview = (r) => {
    setPreviewRec(r)
    setModalCb(r.cb || 0)
    setModalRemark(r.remark || '')
  }

  const handleVerify = async (r, cbVal) => {
    try {
      await verifyNptelRecord(r.id, cbVal !== undefined ? cbVal : r.cb)
      toast.success('Marked as verified')
      setPreviewRec(null)
      await loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to verify')
    }
  }

  const handleReject = async () => {
    if (!previewRec) return
    if (!modalRemark.trim()) {
      toast.error('Add a remark to reject')
      return
    }
    try {
      await rejectNptelRecord(previewRec.id, modalRemark.trim(), modalCb)
      toast.success('Entry rejected')
      setPreviewRec(null)
      await loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject')
    }
  }

  const handleSaveCredits = async () => {
    if (!previewRec) return
    try {
      await updateNptelCredits(previewRec.id, modalCb)
      toast.success('Credits saved')
      await loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save credits')
    }
  }

  const handleSendCoe = async (ids) => {
    if (!ids.length) return
    try {
      const res = await sendNptelToCoe(ids)
      toast.success(res.data?.message || `${ids.length} certificate(s) sent to COE`)
      setSelectedIds(new Set())
      await loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark sent to COE')
    }
  }

  const handleMarkErp = async (id) => {
    try {
      await markNptelErpUpdated(id)
      toast.success('Marked as ERP updated')
      await loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update ERP status')
    }
  }

  const openProgModal = () => {
    setDraftProgs([...progs])
    setNewProgInput('')
    setShowProgModal(true)
  }

  const handleAddDraftProg = () => {
    const v = newProgInput.trim()
    if (v && !draftProgs.includes(v)) {
      setDraftProgs((prev) => [...prev, v])
      setNewProgInput('')
    }
  }

  const handleSaveProgs = async () => {
    try {
      const cleaned = draftProgs.map((p) => p.trim()).filter(Boolean)
      await saveNptelProgrammes(cleaned)
      setProgs(cleaned)
      setShowProgModal(false)
      toast.success('Programmes saved')
    } catch (err) {
      toast.error('Failed to save programmes')
    }
  }

  const handleExportCsv = () => {
    const h = [
      'roll', 'name', 'adm', 'prog', 'batch', 'sem', 'mobile', 'email',
      'platform', 'course', 'enrId', 'examDate', 'examStatus', 'score',
      'result', 'credits', 'verified', 'emailed', 'remark',
    ]
    const lines = [h.join(',')].concat(
      enriched
        .filter((r) => r.course)
        .map((r) => h.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))
    )
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'nptel_certificate_report.csv'
    a.click()
  }

  // Report export builders
  const latestByStudent = useMemo(() => {
    const g = {}
    enriched.forEach((r) => {
      g[r.roll] = g[r.roll] || []
      g[r.roll].push(r)
    })
    return Object.values(g).map((rs) => {
      const c = rs.filter((x) => x.course)
      const p = c.length ? c : rs
      const r = [...p].sort(
        (a, b) => (b.examDate || '').localeCompare(a.examDate || '') || b.id - a.id
      )[0]
      return { r, o: c.filter((x) => x !== r) }
    })
  }, [enriched])

  const smRows = useMemo(
    () =>
      latestByStudent.map(({ r, o }) => {
        const rem = [
          r.remark,
          o.length ? `Other courses: ${o.map((x) => x.course).join('; ')}` : '',
        ]
          .filter(Boolean)
          .join(' | ')
        return [
          r.name, r.roll, r.adm, r.prog, r.batch, r.sem, r.mobile, r.email,
          r.nreg || (r.course ? 'Yes' : 'No'), r.course, r.enrId, r.examDate,
          r.course ? r.examStatus : 'Not Registered', r.score, r.result,
          r.certName || r.certUrl
            ? 'Yes'
            : r.course && ['Registered', 'Appeared', 'Result Declared'].includes(r.examStatus)
              ? 'Pending'
              : 'No',
          getReqCredits(r.batch),
          doneCreditsByRoll[r.roll] || 0,
          r.certName || r.certUrl || '',
          r.verified ? 'Yes' : r.certName || r.certUrl ? 'Pending' : 'No',
          r.erpSt === 'Updated' ? 'Yes' : r.emailed ? 'Pending' : 'No',
          r.erpSt === 'Updated' ? r.erpDate || '' : '',
          getPendingAction(r),
          rem,
        ]
      }),
    [latestByStudent, doneCreditsByRoll]
  )

  const trRows = useMemo(() => {
    const g = {}
    const t = new Date().toISOString().slice(0, 10)
    latestByStudent.forEach(({ r }) => {
      const k = [r.prog, r.batch, r.sem].join('|')
      g[k] = g[k] || []
      g[k].push(r)
    })
    return Object.entries(g).map(([k, a]) => {
      const [p, b, s] = k.split('|')
      const c = (fn) => a.filter(fn).length
      const reg = c((r) => (r.nreg || (r.course ? 'Yes' : 'No')) === 'Yes')
      const exReg = c((r) => r.course && ERS.includes(r.examStatus))
      const app = c((r) => r.course && ['Appeared', 'Result Declared'].includes(r.examStatus))
      const abs = c((r) => r.examStatus === 'Absent')
      const pass = c((r) => r.result === 'Pass')
      const fail = c((r) => r.result === 'Fail')
      const certR = c((r) => r.certName || r.certUrl)
      const erpU = c((r) => r.erpSt === 'Updated')
      const div = (x, y) => (y ? Math.round((x / y) * 1e4) / 1e4 : 0)
      return {
        k,
        row: [
          t, p, `${b} / ${s}`, a.length, reg, exReg, app, abs, pass, fail, certR, erpU,
          Math.max(certR - erpU, 0), div(reg, a.length), div(app, exReg), div(erpU, certR),
        ],
      }
    })
  }, [latestByStudent])

  const erRows = useMemo(() => {
    const erv = (r) => [
      r.name, r.adm, r.prog, r.platform, r.course, r.upAt || '',
      r.verified ? 'Yes' : r.certName || r.certUrl ? 'Pending' : 'No',
      r.verified ? 'Yes' : 'Pending',
      r.erpSt || (r.verified ? 'Pending' : ''),
      r.erpDate || '', r.updBy || '', r.vby || '',
      r.issue || '', r.esc || '', r.closeDate || '',
      [r.erpRemark, r.remark].filter(Boolean).join(' | '),
    ]
    return latestByStudent.flatMap(({ r, o }) => {
      const es = [r, ...o].filter((x) => x.course)
      return es.length ? es.map(erv) : [[r.name, r.adm, r.prog, '', '', '', 'No', 'No', '', '', '', '', '', '', '', '']]
    })
  }, [latestByStudent])

  const getSectionRows = (k) => {
    if (k === 'sm') return smRows
    if (k === 'tr1') return trRows.map((x) => x.row)
    if (k === 'tr0') return trRows.map((x) => x.row.slice(0, 12))
    if (k === 'tr2')
      return trRows.map((x) => {
        const o = rep[x.k] || {}
        return [o.q || '', o.r || '', o.d || '']
      })
    if (k === 'er1') return erRows.map((r) => r.slice(0, 12))
    return erRows.map((r) => r.slice(12))
  }

  const copySection = (k) => {
    const real = getSectionRows(k)
    const PW = { sm: 24, tr0: 12, tr2: 3, er1: 12, er2: 4 }
    const n = Number(padRows) || 0
    const rows =
      PW[k] && real.length < n
        ? real.concat(Array.from({ length: n - real.length }, () => Array(PW[k]).fill('')))
        : real
    const tx = rows
      .map((r) => r.map((v) => String(v ?? '').replace(/[\t\r\n]+/g, ' ')).join('\t'))
      .join('\n')
    const ok = () =>
      toast.success(
        `${real.length} rows copied${rows.length > real.length ? ` + ${rows.length - real.length} blank rows` : ''}. Paste into your sheet.`
      )
    if (navigator.clipboard) {
      navigator.clipboard.writeText(tx).then(ok, () => {
        const ta = document.createElement('textarea')
        ta.value = tx
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
        ok()
      })
    }
  }

  const handleRepChange = (k, field, val) => {
    setRep((prev) => {
      const next = { ...prev, [k]: { ...(prev[k] || {}), [field]: val } }
      saveNptelReportNotes(next).catch(() => {})
      return next
    })
  }

  const isImageCert = (name = '') => /\.(jpg|jpeg|png|webp|gif)$/i.test(name)

  if (loading) {
    return (
      <div className="admin-page">
        <div className="loading-container"><div className="spinner" /></div>
      </div>
    )
  }

  if (view === 'rep') {
    const sections = [
      ['sm', 'Student Master', 'paste at A2', SMH],
      ['tr1', 'Tracking sheet, columns A to P (includes Pending ERP and the three % columns)', 'paste at A2', TRH],
      ['tr0', 'Tracking sheet, columns A to L only (keeps your M to P formulas)', 'paste at A2', TRH.slice(0, 12)],
      ['tr2', 'Tracking sheet, columns Q to S', 'paste at Q2', ['Issue / Action Required', 'Reported To', 'Report Date']],
      ['er1', 'ERP Updates, columns A to L', 'paste at A2', ERH],
      ['er2', 'ERP Updates, columns N to Q', 'paste at N2', ER2],
    ]

    return (
      <div className="admin-page nptel-admin-page">
        <div className="admin-page-header">
          <div>
            <h1 className="admin-page-title">NPTEL Report Export</h1>
            <p className="admin-page-desc">
              Copy rows directly into matching sheets (header rows are not copied). Tracking sheet
              columns A–L keep M–P formulas intact; A–P fills values as decimals.
            </p>
          </div>
          <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setView('dash')}>
            <FiArrowLeft /> Back to NPTEL Record
          </button>
        </div>

        <div className="admin-card" style={{ padding: '18px 20px', marginBottom: '20px' }}>
          <label className="nptel-admin-label" style={{ maxWidth: '380px' }}>
            Rows to paste (blank rows clear old data; ignored for A to P copy)
            <input
              type="number"
              min="0"
              max="500"
              className="admin-form-input"
              value={padRows}
              onChange={(e) => setPadRows(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>

        {sections.map(([key, title, pasteAt, headers]) => {
          const rows = getSectionRows(key)
          return (
            <div key={key} className="admin-card" style={{ padding: '20px', marginBottom: '20px' }}>
              <div className="nptel-rep-head">
                <div>
                  <h3>{title}</h3>
                  <p>{rows.length} rows · {pasteAt}</p>
                </div>
                <button type="button" className="admin-btn admin-btn-primary" onClick={() => copySection(key)}>
                  <FiCopy /> Copy rows
                </button>
              </div>

              {key === 'tr2' ? (
                <div className="admin-table-wrap">
                  <table className="admin-table nptel-compact-table">
                    <thead>
                      <tr>
                        <th>Programme · batch</th>
                        {headers.map((h) => <th key={h}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {trRows.map((x) => {
                        const o = rep[x.k] || {}
                        return (
                          <tr key={x.k}>
                            <td style={{ whiteSpace: 'nowrap' }}>{x.row[1]} · {x.row[2]}</td>
                            <td>
                              <input
                                className="admin-form-input"
                                value={o.q || ''}
                                onChange={(e) => handleRepChange(x.k, 'q', e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                className="admin-form-input"
                                value={o.r || ''}
                                onChange={(e) => handleRepChange(x.k, 'r', e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="date"
                                className="admin-form-input"
                                value={o.d || ''}
                                onChange={(e) => handleRepChange(x.k, 'd', e.target.value)}
                              />
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <>
                  <div className="admin-table-wrap">
                    <table className="admin-table nptel-compact-table">
                      <thead>
                        <tr>
                          {headers.map((h) => <th key={h} style={{ whiteSpace: 'nowrap' }}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.slice(0, 5).map((r, ri) => (
                          <tr key={ri}>
                            {r.map((v, ci) => (
                              <td key={ci} style={{ whiteSpace: 'nowrap' }}>{String(v ?? '')}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="nptel-preview-note">Preview of first 5 rows</p>
                </>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  const tabs = [
    ['new', 'Newly updated', 'nptel-badge-awaiting'],
    ['ver', 'Verified', 'nptel-badge-verified'],
    ['fwd', 'Forwarded to COE', 'nptel-badge-coe'],
    ['erp', 'ERP updated', 'nptel-badge-verified'],
  ]

  return (
    <div className="admin-page nptel-admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">NPTEL Record</h1>
          <p className="admin-page-desc">
            Review, verify, forward to COE, and export student NPTEL &amp; certification records.
          </p>
        </div>
        <div className="nptel-header-btns">
          <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setView('rep')}>
            <FiGrid /> Report export
          </button>
          <button type="button" className="admin-btn admin-btn-secondary" onClick={openProgModal}>
            <FiAward /> Manage programmes
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={handleExportCsv}>
            <FiDownload /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="admin-stats-grid" style={{ marginBottom: '20px' }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <FiUsers />
          </div>
          <div>
            <div className="admin-stat-value">{students.length}</div>
            <div className="admin-stat-label">Students</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#f1f5f9', color: '#334155' }}>
            <FiBookOpen />
          </div>
          <div>
            <div className="admin-stat-value">{enriched.filter((r) => r.course).length}</div>
            <div className="admin-stat-label">Entries</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
            <FiClock />
          </div>
          <div>
            <div className="admin-stat-value">{tabCounts.new}</div>
            <div className="admin-stat-label">To verify</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#dbeafe', color: '#1e40af' }}>
            <FiMail />
          </div>
          <div>
            <div className="admin-stat-value">{enriched.filter((r) => r.emailed).length}</div>
            <div className="admin-stat-label">Sent to COE</div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="admin-card nptel-filter-card">
        <div className="nptel-filter-grid">
          <div className="nptel-search-wrap">
            <FiSearch className="nptel-search-icon" />
            <input
              type="search"
              placeholder="Search name, roll no., or course"
              className="admin-form-input nptel-search-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select className="admin-form-select" value={fProv} onChange={(e) => setFProv(e.target.value)}>
            <option value="">All providers</option>
            {providers.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="admin-form-select" value={fStat} onChange={(e) => setFStat(e.target.value)}>
            <option value="">All statuses</option>
            {Object.keys(STATUS_CLASS).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="admin-form-select" value={fProg} onChange={(e) => setFProg(e.target.value)}>
            <option value="">All programmes</option>
            {progs.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="admin-form-select" value={fYear} onChange={(e) => setFYear(e.target.value)}>
            <option value="">Passing year: All</option>
            {passingYears.map((y) => <option key={y} value={y}>Passing: {y}</option>)}
          </select>
        </div>

        <div className="nptel-filter-foot">
          <label className="nptel-checkbox-label">
            <input
              type="checkbox"
              checked={showPassedOut}
              onChange={(e) => setShowPassedOut(e.target.checked)}
            />
            Show passed-out batches
          </label>
          <div className="nptel-bulk-row">
            <span>{selectedVerifiedIds.length} verified rows selected</span>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              disabled={!selectedVerifiedIds.length}
              onClick={() => handleSendCoe(selectedVerifiedIds)}
            >
              <FiMail /> Bulk Email COE
            </button>
          </div>
        </div>
      </div>

      {/* Tabs + Table */}
      <div className="admin-card">
        <div className="nptel-tabs" role="tablist">
          {tabs.map(([key, label, badgeCls]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`nptel-tab ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
              <span className={`nptel-tab-count ${badgeCls}`}>{tabCounts[key]}</span>
            </button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th />
                <th>Student</th>
                <th>Prog / Sem</th>
                <th>Passing yr</th>
                <th>Course</th>
                <th>Result</th>
                <th>Credits</th>
                <th>Verified / Req</th>
                <th>Certificate</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tabRows.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No entries match these filters.
                  </td>
                </tr>
              ) : (
                tabRows.map((r) => {
                  const st = getStatus(r)
                  const hasCert = !!(r.certName || r.certUrl)
                  return (
                    <tr key={r.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(r.id)}
                          onChange={() => toggleSelect(r.id)}
                        />
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong>{r.name}</strong>
                        <div className="nptel-subtext">{r.roll}</div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {r.prog} · {r.sem}
                      </td>
                      <td>{getPassingYear(r.batch) || '—'}</td>
                      <td>
                        <strong>{r.course}</strong>
                        <div className="nptel-subtext">{r.platform}</div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {r.result}
                        {r.score ? ` (${r.score}%)` : ''}
                      </td>
                      <td>{r.credits}</td>
                      <td style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                        {doneCreditsByRoll[r.roll] || 0} / {getReqCredits(r.batch)}
                      </td>
                      <td>
                        {hasCert ? (
                          <button type="button" className="nptel-link-btn" onClick={() => openPreview(r)}>
                            <FiEye size={14} /> Preview
                          </button>
                        ) : (
                          <span className="nptel-subtext">Not uploaded</span>
                        )}
                      </td>
                      <td>
                        <span className={`nptel-badge ${STATUS_CLASS[st] || ''}`}>{st}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {r.emailed ? (
                          r.erpSt === 'Updated' ? (
                            <span className="nptel-subtext">ERP updated {r.erpDate}</span>
                          ) : (
                            <div>
                              <button
                                type="button"
                                className="admin-btn admin-btn-primary nptel-xs-btn"
                                onClick={() => handleMarkErp(r.id)}
                              >
                                <FiCheck /> ERP updated
                              </button>
                              <div className="nptel-subtext" style={{ marginTop: '4px' }}>
                                Sent {r.sent}
                              </div>
                            </div>
                          )
                        ) : r.verified ? (
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary nptel-xs-btn"
                            onClick={() => handleSendCoe([r.id])}
                          >
                            <FiMail /> Email COE
                          </button>
                        ) : hasCert && !r.rejected ? (
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary nptel-xs-btn"
                            onClick={() => handleVerify(r)}
                          >
                            <FiCheck /> Tick verified
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview & Verify Modal */}
      {previewRec && (
        <div className="admin-modal-overlay" onClick={() => setPreviewRec(null)}>
          <div className="admin-modal nptel-modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Verify Certificate</h2>
              <button type="button" className="admin-btn-icon" onClick={() => setPreviewRec(null)}>
                <FiX />
              </button>
            </div>
            <div className="nptel-preview-grid">
              <div className="nptel-preview-pane">
                {previewRec.certUrl ? (
                  isImageCert(previewRec.certName || previewRec.certUrl) ? (
                    <img
                      src={getNptelCertUrl(previewRec.id)}
                      alt={previewRec.certName || 'Certificate'}
                      className="nptel-preview-img"
                    />
                  ) : (
                    <iframe
                      title="Certificate Preview"
                      src={getNptelCertUrl(previewRec.id)}
                      className="nptel-preview-iframe"
                    />
                  )
                ) : (
                  <p className="nptel-subtext" style={{ padding: '24px', textAlign: 'center' }}>
                    Demo entry: no real file attached ({previewRec.certName || 'none'}).
                  </p>
                )}
              </div>

              <div>
                <h3 className="nptel-modal-name">{previewRec.name}</h3>
                <p className="nptel-subtext">
                  {previewRec.roll} · {previewRec.prog} · {previewRec.sem}
                </p>

                <dl className="nptel-dl">
                  <dt>Course</dt><dd>{previewRec.course}</dd>
                  <dt>Provider</dt><dd>{previewRec.platform}</dd>
                  <dt>Result</dt><dd>{previewRec.result}{previewRec.score ? ` (${previewRec.score}%)` : ''}</dd>
                  <dt>Credits</dt><dd>{previewRec.credits}</dd>
                  <dt>Status</dt>
                  <dd>
                    <span className={`nptel-badge ${STATUS_CLASS[getStatus(previewRec)] || ''}`}>
                      {getStatus(previewRec)}
                    </span>
                  </dd>
                </dl>

                <label className="nptel-admin-label">
                  Credits earned before portal (applies to this student)
                  <input
                    type="number"
                    min="0"
                    className="admin-form-input"
                    value={modalCb}
                    onChange={(e) => setModalCb(e.target.value)}
                  />
                </label>

                <label className="nptel-admin-label" style={{ marginTop: '12px' }}>
                  Remark (needed to reject)
                  <input
                    className="admin-form-input"
                    value={modalRemark}
                    onChange={(e) => setModalRemark(e.target.value)}
                  />
                </label>

                <div className="nptel-modal-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary"
                    onClick={() => handleVerify(previewRec, modalCb)}
                  >
                    <FiCheck /> Verify
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    style={{ color: '#dc2626', borderColor: '#fecaca' }}
                    onClick={handleReject}
                  >
                    Reject
                  </button>
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={handleSaveCredits}>
                    Save credits
                  </button>
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setPreviewRec(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Programmes Modal */}
      {showProgModal && (
        <div className="admin-modal-overlay" onClick={() => setShowProgModal(false)}>
          <div className="admin-modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Manage programmes</h2>
              <button type="button" className="admin-btn-icon" onClick={() => setShowProgModal(false)}>
                <FiX />
              </button>
            </div>
            <p className="nptel-subtext" style={{ marginBottom: '12px' }}>
              Options shown on student registration and profile.
            </p>
            <div className="nptel-prog-add-row">
              <input
                className="admin-form-input"
                placeholder="e.g. BBA FinTech"
                value={newProgInput}
                onChange={(e) => setNewProgInput(e.target.value)}
              />
              <button type="button" className="admin-btn admin-btn-primary" onClick={handleAddDraftProg}>
                Add
              </button>
            </div>
            <ul className="nptel-prog-list">
              {draftProgs.map((p, i) => (
                <li key={i} className="nptel-prog-item">
                  <input
                    className="admin-form-input"
                    value={p}
                    onChange={(e) => {
                      const next = [...draftProgs]
                      next[i] = e.target.value
                      setDraftProgs(next)
                    }}
                  />
                  <button
                    type="button"
                    className="admin-btn-icon danger"
                    onClick={() => setDraftProgs(draftProgs.filter((_, idx) => idx !== i))}
                    aria-label="Delete programme"
                  >
                    <FiTrash2 />
                  </button>
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', gap: '8px' }}>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setShowProgModal(false)}>
                Cancel
              </button>
              <button type="button" className="admin-btn admin-btn-primary" onClick={handleSaveProgs}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

