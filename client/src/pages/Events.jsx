import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  FiCalendar,
  FiMapPin,
  FiTag,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiBookOpen,
  FiMousePointer,
  FiMail,
} from 'react-icons/fi'
import { getEvents } from '../api'
import { getMediaUrl, getFallbackEventImage } from '../utils/mediaUrl'
import aeLogoWhite from '../assets/ae-logo-white.png'
import './Events.css'

const categoryLabels = {
  seminar: 'Seminar',
  workshop: 'Workshop',
  conference: 'Conference',
  cultural: 'Cultural',
  placement: 'Placement Drive',
  other: 'Event',
}

const categoryColors = {
  seminar: '#6C63FF',
  workshop: '#E05A47',
  conference: '#2B7BBB',
  cultural: '#D99B16',
  placement: '#1E8A4A',
  other: '#5D738A',
}

const SCROLL_PER_PAGE_DESKTOP = 340
const SCROLL_PER_PAGE_MOBILE = 280

function FrontCoverPage({ eventCount }) {
  return (
    <div className="book-hardcover-face book-front-cover-face">
      <div className="hardcover-ornate-border">
        <div className="hardcover-top-tag">OFFICIAL EDITION • 2026</div>

        <div className="hardcover-center-emblem">
          <div className="hardcover-logo-wrap">
            <img
              src={aeLogoWhite}
              alt="Aharada Education"
              className="hardcover-logo"
            />
          </div>
          <div className="hardcover-gold-rule" />
          <span className="hardcover-kicker">Campus Chronicle</span>
          <h1 className="hardcover-main-title">Events &amp; Activities</h1>
          <p className="hardcover-subtitle">
            {eventCount > 0
              ? `${eventCount} Featured Chronicles • Seminars, Aerospace Workshops & Placement Drives`
              : 'Seminars • Aerospace Workshops • Career Fairs • Campus Milestones'}
          </p>
        </div>

        <div className="hardcover-bottom-cta">
          <span className="hardcover-open-pill">
            Scroll or Click to Open <FiArrowRight size={14} />
          </span>
        </div>
      </div>
      <div className="book-corner-curl book-corner-curl-dark" aria-hidden="true" />
    </div>
  )
}

function BackCoverPage() {
  return (
    <div className="book-hardcover-face book-back-cover-face">
      <div className="hardcover-ornate-border">
        <div className="hardcover-top-tag">END OF CHRONICLE</div>

        <div className="hardcover-center-emblem">
          <div className="hardcover-logo-wrap">
            <img
              src={aeLogoWhite}
              alt="Aharada Education"
              className="hardcover-logo"
            />
          </div>
          <div className="hardcover-gold-rule" />
          <span className="hardcover-kicker">Aharada Education</span>
          <h2 className="hardcover-back-title">Educate . Empower . Excel</h2>
          <p className="hardcover-subtitle">
            Join our next campus milestone in Aviation, Aerospace Engineering, Data Analytics &amp;
            Entrepreneurship.
          </p>

          <div className="hardcover-back-actions" onClick={(e) => e.stopPropagation()}>
            <Link to="/admissions" className="hardcover-open-pill">
              Apply Now <FiArrowRight size={14} />
            </Link>
            <Link to="/programs" className="hardcover-outline-pill">
              Explore Programs
            </Link>
          </div>
        </div>

        <div className="hardcover-back-footer">
          <span className="hardcover-footer-meta">
            <FiMail size={13} /> info@aharadaedu.in
          </span>
          <span className="hardcover-reopen-hint">
            <FiChevronLeft size={14} /> Click or scroll up to reopen
          </span>
        </div>
      </div>
    </div>
  )
}

function EventPhotosPage({ event }) {
  const images = event.images && event.images.length > 0 ? event.images.slice(0, 2) : []
  const eventDate = new Date(event.date)
  const day = Number.isNaN(eventDate.getTime()) ? '' : eventDate.getDate()
  const monthYear = Number.isNaN(eventDate.getTime())
    ? ''
    : eventDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

  return (
    <div className="book-page-inner book-left-page-inner">
      <div className="book-running-header">
        <span>AHARADA EDUCATION</span>
        <span>CAMPUS CHRONICLE</span>
      </div>

      <div className={`book-photo-stage ${images.length === 2 ? 'two-photos' : 'one-photo'}`}>
        {images.length > 0 ? (
          images.map((img, idx) => (
            <div key={idx} className={`book-photo-frame frame-${idx + 1}`}>
              <img
                src={getMediaUrl(img)}
                alt={`${event.title} photo ${idx + 1}`}
                className="book-photo-img"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = getFallbackEventImage(event.category)
                }}
              />
              <span className="book-photo-tag">
                {idx === 0 ? 'Highlight Moment' : 'Campus Snapshot'}
              </span>
            </div>
          ))
        ) : (
          <div className="book-photo-frame frame-1">
            <img
              src={getFallbackEventImage(event.category)}
              alt={event.title}
              className="book-photo-img"
            />
            <span className="book-photo-tag">Featured Event</span>
          </div>
        )}

        {day && (
          <div className="book-date-seal" aria-hidden="true">
            <span className="seal-day">{day}</span>
            <span className="seal-month">{monthYear}</span>
          </div>
        )}
      </div>

      <div className="book-left-caption">
        <div className="book-caption-line">
          <FiMapPin size={14} />
          <span>{event.location || 'Aharada Campus'}</span>
        </div>
      </div>
    </div>
  )
}

function EventDetailsPage({ event }) {
  const eventDate = new Date(event.date)
  const fullDate = Number.isNaN(eventDate.getTime())
    ? ''
    : eventDate.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })

  return (
    <div className="book-page-inner book-right-page-inner">
      <div className="book-running-header">
        <span>{categoryLabels[event.category] || 'Event'}</span>
        <span>ARCHIVE // {Number.isNaN(eventDate.getTime()) ? '2026' : eventDate.getFullYear()}</span>
      </div>

      <div className="book-editorial-content">
        <div className="book-badges-row">
          <span
            className="event-category"
            style={{ background: categoryColors[event.category] || categoryColors.other }}
          >
            <FiTag size={11} /> {categoryLabels[event.category] || 'Event'}
          </span>
          {event.isUpcoming && <span className="event-upcoming">Upcoming Event</span>}
        </div>

        <h2 className="book-event-title">{event.title}</h2>

        {fullDate && (
          <div className="book-event-date-row">
            <FiCalendar size={15} />
            <span>{fullDate}</span>
          </div>
        )}

        <div className="book-divider" />

        <p className="book-event-desc">{event.description}</p>
      </div>

      <div className="book-right-footer">
        <div className="book-meta-venue">
          <FiMapPin size={14} />
          <span>{event.location || 'Aharada Education Campus'}</span>
        </div>

        <div className="book-footer-actions">
          <Link
            to="/admissions"
            className="book-enquire-link"
            onClick={(e) => e.stopPropagation()}
          >
            Register / Enquire <FiArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="book-corner-curl" aria-hidden="true" />
    </div>
  )
}

function BookSheet({
  index,
  totalSheets,
  frontContent,
  backContent,
  isFrontCover,
  isBackCover,
  smoothProgress,
  onFlipForward,
  onFlipBackward,
}) {
  const t = useTransform(smoothProgress, [index, index + 1], [0, 1], { clamp: true })
  const rotateY = useTransform(t, [0, 1], [0, -180])
  const zIndex = useTransform(t, (val) =>
    val < 0.5 ? totalSheets * 2 - index : totalSheets + index
  )
  const frontShadow = useTransform(t, [0, 0.48, 0.52, 1], [0, 0.35, 0.35, 0])
  const backShadow = useTransform(t, [0, 0.48, 0.52, 1], [0, 0.35, 0.35, 0])

  return (
    <motion.div className="book-sheet" style={{ rotateY, zIndex }}>
      <div
        className={`book-sheet-face book-sheet-front ${isFrontCover ? 'is-hardcover-sheet' : ''}`}
        onClick={onFlipForward}
        role="button"
        tabIndex={-1}
        title={isFrontCover ? 'Click or scroll to open book' : 'Click or scroll down to turn page'}
      >
        {frontContent}
        <motion.div
          className="book-turn-shadow"
          style={{ opacity: frontShadow }}
          aria-hidden="true"
        />
      </div>

      <div
        className={`book-sheet-face book-sheet-back ${isBackCover ? 'is-hardcover-sheet' : ''}`}
        onClick={onFlipBackward}
        role="button"
        tabIndex={-1}
        title={isBackCover ? 'Click or scroll up to reopen book' : 'Click or scroll up to turn back'}
      >
        {backContent}
        <motion.div
          className="book-turn-shadow"
          style={{ opacity: backShadow }}
          aria-hidden="true"
        />
      </div>
    </motion.div>
  )
}

function MobileFlipPage({
  index,
  totalStates,
  slide,
  eventCount,
  smoothProgress,
  onFlipForward,
  onFlipBackward,
}) {
  const t = useTransform(smoothProgress, [index, index + 1], [0, 1], { clamp: true })
  const rotateY = useTransform(t, [0, 1], [0, -125])
  const opacity = useTransform(t, [0, 0.55, 0.85, 1], [1, 1, 0, 0])
  const pointerEvents = useTransform(t, (val) => (val < 0.5 ? 'auto' : 'none'))
  const shadowOpacity = useTransform(t, [0, 0.5, 1], [0, 0.35, 0])

  if (slide.type === 'cover') {
    return (
      <motion.article
        className="mobile-book-page mobile-book-cover-page"
        style={{ rotateY, opacity, pointerEvents, zIndex: totalStates - index }}
        onClick={onFlipForward}
      >
        <FrontCoverPage eventCount={eventCount} />
        <motion.div
          className="book-turn-shadow"
          style={{ opacity: shadowOpacity }}
          aria-hidden="true"
        />
      </motion.article>
    )
  }

  if (slide.type === 'back') {
    return (
      <motion.article
        className="mobile-book-page mobile-book-cover-page"
        style={{ rotateY, opacity, pointerEvents, zIndex: totalStates - index }}
        onClick={onFlipBackward}
      >
        <BackCoverPage />
      </motion.article>
    )
  }

  const event = slide.event
  const images = event.images && event.images.length > 0 ? event.images.slice(0, 2) : []
  const eventDate = new Date(event.date)
  const fullDate = Number.isNaN(eventDate.getTime())
    ? ''
    : eventDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <motion.article
      className="mobile-book-page"
      style={{
        rotateY,
        opacity,
        pointerEvents,
        zIndex: totalStates - index,
      }}
      onClick={onFlipForward}
    >
      <div className="mobile-book-media">
        {images.length > 0 ? (
          <img
            src={getMediaUrl(images[0])}
            alt={event.title}
            className="mobile-book-img"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = getFallbackEventImage(event.category)
            }}
          />
        ) : (
          <img
            src={getFallbackEventImage(event.category)}
            alt={event.title}
            className="mobile-book-img"
          />
        )}
        <div className="mobile-book-badges">
          <span
            className="event-category"
            style={{ background: categoryColors[event.category] || categoryColors.other }}
          >
            <FiTag size={11} /> {categoryLabels[event.category] || 'Event'}
          </span>
          {event.isUpcoming && <span className="event-upcoming">Upcoming</span>}
        </div>
      </div>

      <div className="mobile-book-body">
        <div className="mobile-book-top-meta">
          <span className="mobile-book-date">
            <FiCalendar size={13} /> {fullDate}
          </span>
        </div>

        <h2 className="mobile-book-title">{event.title}</h2>
        <p className="mobile-book-desc">{event.description}</p>

        <div className="mobile-book-footer">
          <div className="book-meta-venue">
            <FiMapPin size={13} />
            <span>{event.location || 'Aharada Campus'}</span>
          </div>
          <Link
            to="/admissions"
            className="book-enquire-link"
            onClick={(e) => e.stopPropagation()}
          >
            Enquire <FiArrowRight size={12} />
          </Link>
        </div>
      </div>

      <motion.div
        className="book-turn-shadow"
        style={{ opacity: shadowOpacity }}
        aria-hidden="true"
      />
    </motion.article>
  )
}

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 860 : false
  )

  const trackRef = useRef(null)
  const lastScrollYRef = useRef(0)
  const lastDirectionRef = useRef(1)
  const snapTimerRef = useRef(null)
  const isAutoSnappingRef = useRef(false)
  const snapTargetYRef = useRef(0)

  const rawProgress = useMotionValue(0)
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 210,
    damping: 28,
    mass: 0.65,
  })

  // States: 0 = Closed Front Cover, 1..E = Events 1..E, E+1 = Closed Back Cover
  const totalStates = events.length > 0 ? events.length + 2 : 0
  const maxProgress = Math.max(1, totalStates - 1)
  const maxProgressRef = useRef(1)
  maxProgressRef.current = maxProgress

  // Desktop closed -> open -> closed centering & cover board visibility
  const bookTranslateX = useTransform(
    smoothProgress,
    (val) => {
      const maxP = maxProgressRef.current
      if (maxP < 2) return '0%'
      if (val <= 0.85) {
        const ratio = Math.max(0, val / 0.85)
        return `${-25 * (1 - ratio)}%`
      }
      if (val >= maxP - 0.85) {
        const ratio = Math.min(1, (val - (maxP - 0.85)) / 0.85)
        return `${25 * ratio}%`
      }
      return '0%'
    }
  )

  const leftBoardOpacity = useTransform(smoothProgress, (val) =>
    Math.min(1, Math.max(0, val / 0.35))
  )

  const rightBoardOpacity = useTransform(smoothProgress, (val) => {
    const maxP = maxProgressRef.current
    if (val <= maxP - 0.35) return 1
    return Math.max(0, 1 - (val - (maxP - 0.35)) / 0.35)
  })

  const spineGutterOpacity = useTransform(smoothProgress, (val) => {
    const maxP = maxProgressRef.current
    if (val < 0.35) return Math.max(0, val / 0.35)
    if (val > maxP - 0.35) return Math.max(0, 1 - (val - (maxP - 0.35)) / 0.35)
    return 1
  })

  const progressBarWidth = useTransform(smoothProgress, (val) => {
    const maxP = maxProgressRef.current
    if (maxP <= 0) return '100%'
    return `${Math.min(100, Math.max(0, (val / maxP) * 100))}%`
  })

  useEffect(() => {
    document.title = 'Events | Aharada Education'
    getEvents()
      .then((res) => setEvents(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)')
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Build double-sided physical sheets (length = events.length + 1)
  // Sheet 0: Front = Front Cover, Back = Event[0] Photos
  // Sheet k (1..E-1): Front = Event[k-1] Details, Back = Event[k] Photos
  // Sheet E: Front = Event[E-1] Details, Back = Closed Back Cover
  const sheets = useMemo(() => {
    if (events.length === 0) return []
    const list = []
    for (let i = 0; i <= events.length; i++) {
      const isFrontCover = i === 0
      const isBackCover = i === events.length
      list.push({
        id: `sheet-${i}`,
        isFrontCover,
        isBackCover,
        frontContent: isFrontCover ? (
          <FrontCoverPage eventCount={events.length} />
        ) : (
          <EventDetailsPage event={events[i - 1]} />
        ),
        backContent: isBackCover ? (
          <BackCoverPage />
        ) : (
          <EventPhotosPage event={events[i]} />
        ),
      })
    }
    return list
  }, [events])

  const mobileSlides = useMemo(() => {
    if (events.length === 0) return []
    return [
      { id: 'mobile-cover', type: 'cover' },
      ...events.map((ev, i) => ({
        id: ev._id || ev.id || `mobile-ev-${i}`,
        type: 'event',
        event: ev,
      })),
      { id: 'mobile-back', type: 'back' },
    ]
  }, [events])

  const scrollPerPage = isMobile ? SCROLL_PER_PAGE_MOBILE : SCROLL_PER_PAGE_DESKTOP

  const getTrackGeometry = useCallback(() => {
    const el = trackRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const maxTravel = Math.max(0, el.offsetHeight - window.innerHeight)
    const trackStartTop = window.scrollY + rect.top
    const scrolledIntoTrack = -rect.top
    return { rect, maxTravel, trackStartTop, scrolledIntoTrack }
  }, [])

  const goToPage = useCallback(
    (targetIdx) => {
      if (totalStates <= 1) return
      const clamped = Math.max(0, Math.min(totalStates - 1, targetIdx))
      const geo = getTrackGeometry()
      if (!geo || geo.maxTravel <= 0) {
        rawProgress.set(clamped)
        setActiveIndex(clamped)
        return
      }

      if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
      const targetY = geo.trackStartTop + (clamped / (totalStates - 1)) * geo.maxTravel
      isAutoSnappingRef.current = true
      snapTargetYRef.current = targetY
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    },
    [totalStates, getTrackGeometry, rawProgress]
  )

  useEffect(() => {
    const cancelSnap = () => {
      isAutoSnappingRef.current = false
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    }
    window.addEventListener('wheel', cancelSnap, { passive: true })
    window.addEventListener('touchstart', cancelSnap, { passive: true })
    window.addEventListener('pointerdown', cancelSnap, { passive: true })
    return () => {
      window.removeEventListener('wheel', cancelSnap)
      window.removeEventListener('touchstart', cancelSnap)
      window.removeEventListener('pointerdown', cancelSnap)
    }
  }, [])

  useEffect(() => {
    if (totalStates <= 1) {
      rawProgress.set(0)
      setActiveIndex(0)
      return
    }

    let rafId = null

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        const currentY = window.scrollY
        const delta = currentY - lastScrollYRef.current
        if (Math.abs(delta) > 0.5) {
          lastDirectionRef.current = delta > 0 ? 1 : -1
        }
        lastScrollYRef.current = currentY

        const geo = getTrackGeometry()
        if (!geo || geo.maxTravel <= 0) return

        const normalized = Math.max(0, Math.min(1, geo.scrolledIntoTrack / geo.maxTravel))
        const progress = normalized * (totalStates - 1)
        rawProgress.set(progress)

        const rounded = Math.round(progress)
        setActiveIndex((prev) => (prev !== rounded ? rounded : prev))

        if (isAutoSnappingRef.current) {
          if (Math.abs(currentY - snapTargetYRef.current) < 3) {
            isAutoSnappingRef.current = false
          }
          return
        }

        if (geo.scrolledIntoTrack > 6 && geo.scrolledIntoTrack < geo.maxTravel - 6) {
          if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
          snapTimerRef.current = setTimeout(() => {
            const frac = progress - Math.floor(progress)
            if (frac < 0.03 || frac > 0.97) return

            let targetIdx
            if (lastDirectionRef.current > 0) {
              targetIdx = frac > 0.12 ? Math.ceil(progress) : Math.floor(progress)
            } else {
              targetIdx = frac < 0.88 ? Math.floor(progress) : Math.ceil(progress)
            }
            targetIdx = Math.max(0, Math.min(totalStates - 1, targetIdx))

            const targetY = geo.trackStartTop + (targetIdx / (totalStates - 1)) * geo.maxTravel
            if (Math.abs(window.scrollY - targetY) > 4) {
              isAutoSnappingRef.current = true
              snapTargetYRef.current = targetY
              window.scrollTo({ top: targetY, behavior: 'smooth' })
            }
          }, 150)
        }
      })
    }

    lastScrollYRef.current = window.scrollY
    handleScroll()

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [totalStates, getTrackGeometry, rawProgress])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        goToPage(activeIndex + 1)
      } else if (e.key === 'ArrowLeft') {
        goToPage(activeIndex - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, goToPage])

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    )
  }

  const trackMinHeight =
    totalStates > 1 ? `calc(100vh + ${(totalStates - 1) * scrollPerPage}px)` : 'auto'

  return (
    <div className="events-page">
      <section
        ref={trackRef}
        className={`book-scroll-track ${totalStates <= 1 ? 'book-scroll-track-static' : ''}`}
        style={{ minHeight: trackMinHeight }}
        aria-label="Campus Events Interactive Book"
      >
        <div className="book-sticky-stage">
          <div className="book-stage-container">
            {totalStates === 0 ? (
              <div className="book-empty-state">
                <FiBookOpen size={42} />
                <h1>Events &amp; Activities</h1>
                <p>Check back soon for upcoming campus seminars, workshops, and activities.</p>
              </div>
            ) : isMobile ? (
              <div className="mobile-book-stage">
                <div className="mobile-book-cover">
                  <div className="mobile-book-spine" aria-hidden="true" />
                  <div className="mobile-book-deck">
                    {mobileSlides.map((slide, idx) => (
                      <MobileFlipPage
                        key={slide.id}
                        index={idx}
                        totalStates={totalStates}
                        slide={slide}
                        eventCount={events.length}
                        smoothProgress={smoothProgress}
                        onFlipForward={() => goToPage(idx + 1)}
                        onFlipBackward={() => goToPage(idx - 1)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Desktop Book: Closed Front Cover -> Open Spreads -> Closed Back Cover */
              <div className="book-viewport">
                <motion.div
                  className="book-shell"
                  style={{ x: bookTranslateX }}
                >
                  {/* Left Hardcover Board (hidden when closed on Front Cover, visible once open & on Back Cover) */}
                  <motion.div
                    className="book-cover-board book-cover-board-left"
                    style={{ opacity: leftBoardOpacity }}
                    aria-hidden="true"
                  >
                    <div className="book-edge-stack book-edge-left" />
                  </motion.div>

                  {/* Right Hardcover Board (visible on Front Cover & when open, hidden when closed on Back Cover) */}
                  <motion.div
                    className="book-cover-board book-cover-board-right"
                    style={{ opacity: rightBoardOpacity }}
                    aria-hidden="true"
                  >
                    <div className="book-edge-stack book-edge-right" />
                  </motion.div>

                  {/* Gold Bookmark Ribbon */}
                  <motion.div
                    className="book-ribbon-bookmark"
                    style={{ opacity: spineGutterOpacity }}
                    aria-hidden="true"
                  />

                  <div className="book-spread">
                    {/* Center Spine Crease Shadow (only when open) */}
                    <motion.div
                      className="book-spine-gutter"
                      style={{ opacity: spineGutterOpacity }}
                      aria-hidden="true"
                    />

                    {/* Flipping Double-Sided Sheets */}
                    {sheets.map((sheet, idx) => (
                      <BookSheet
                        key={sheet.id}
                        index={idx}
                        totalSheets={sheets.length}
                        frontContent={sheet.frontContent}
                        backContent={sheet.backContent}
                        isFrontCover={sheet.isFrontCover}
                        isBackCover={sheet.isBackCover}
                        smoothProgress={smoothProgress}
                        onFlipForward={() => goToPage(idx + 1)}
                        onFlipBackward={() => goToPage(idx)}
                      />
                    ))}
                  </div>
                </motion.div>
              </div>
            )}

            {/* Bottom Controls Bar (No Page Numbers) */}
            {totalStates > 0 && (
              <div className="book-controls-bar">
                <button
                  type="button"
                  className="book-nav-btn"
                  onClick={() => goToPage(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous page"
                >
                  <FiChevronLeft size={17} /> {activeIndex === totalStates - 1 ? 'Reopen Book' : 'Prev Page'}
                </button>

                <div className="book-progress-rail" aria-hidden="true">
                  <motion.div
                    className="book-progress-fill"
                    style={{
                      width: totalStates <= 1 ? '100%' : progressBarWidth,
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="book-nav-btn"
                  onClick={() => goToPage(activeIndex + 1)}
                  disabled={activeIndex >= totalStates - 1}
                  aria-label="Next page"
                >
                  {activeIndex === 0 ? 'Open Book' : activeIndex === totalStates - 2 ? 'Close Book' : 'Next Page'}{' '}
                  <FiChevronRight size={17} />
                </button>

                {totalStates > 1 && (
                  <div className="book-scroll-cue">
                    <FiMousePointer size={13} />
                    <span>
                      {activeIndex === 0
                        ? 'Scroll to open book'
                        : activeIndex < totalStates - 1
                          ? 'Scroll to turn page'
                          : 'Book closed — scroll to continue'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
