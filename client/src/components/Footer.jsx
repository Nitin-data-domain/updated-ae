import { Link } from 'react-router-dom'
import { FiPhone, FiMail, FiMapPin } from 'react-icons/fi'
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa'
import aeLogoWhite from '../assets/ae-logo-white.png'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer" id="footer" role="contentinfo">
      <div className="footer-wave" aria-hidden="true">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="var(--navy)"/>
        </svg>
      </div>

      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <Link to="/" className="footer-brand" aria-label="Aharada Education Home">
                <img
                  src={aeLogoWhite}
                  alt="Aharada Education"
                  width="220"
                  height="109"
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: '220px',
                    height: 'auto',
                    display: 'block',
                  }}
                />
              </Link>
              <p className="footer-desc">
                Empowering the next generation of aviation professionals, aerospace engineers, and innovative entrepreneurs through industry-integrated education across partner universities.
              </p>
              <p className="footer-tagline-text">Educate . Empower . Excel</p>
              <div className="footer-socials">
                <a href="https://www.facebook.com/aharadaeducation" className="social-link" aria-label="Follow Aharada Education on Facebook" target="_blank" rel="noopener noreferrer"><FaFacebookF /></a>
                <a href="https://www.instagram.com/aharadaeducation?igsh=dDRhNzd5dTAyY2tk" className="social-link" aria-label="Follow Aharada Education on Instagram" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
                <a href="https://www.linkedin.com/company/aharadaeducation/" className="social-link" aria-label="Connect with Aharada Education on LinkedIn" target="_blank" rel="noopener noreferrer"><FaLinkedinIn /></a>
              </div>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Our Programs</h4>
              <ul className="footer-links">
                <li><Link to="/programs/bba-aviation-travel">BBA Aviation & Travel</Link></li>
                <li><Link to="/programs/btech-aerospace-engineering">B.Tech Aerospace Engineering</Link></li>
                <li><Link to="/programs/mba-aviation-management">MBA Aviation Management</Link></li>
                <li><Link to="/programs/bba-data-analytics-ai">MBA Data Analytics & Artificial Intelligence</Link></li>
                <li><Link to="/programs/bsc-aeronautical-science">B.Sc Aeronautical Science</Link></li>
                <li><Link to="/programs/bba-entrepreneurship-innovation">BBA Entrepreneurship & Innovation</Link></li>
                <li><Link to="/programs/bachelor-fashion-design">Bachelor in Fashion Design</Link></li>
                <li><Link to="/programs/bba-data-analytics-ai">BBA Data Analytics & Artificial Intelligence</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                <li><Link to="/library">Digital Library (Books)</Link></li>
                <li><Link to="/nptel-upload">Students NPTEL Upload</Link></li>
                <li><Link to="/feedback">Student Feedback Form</Link></li>
                <li><Link to="/grievance">Student Grievance</Link></li>
                <li><Link to="/admissions">Admission Enquiry</Link></li>
                <li><Link to="/faculty">Our Faculty</Link></li>
                <li><Link to="/faculty-roles">Faculty Roles & Responsibilities</Link></li>
                <li><Link to="/events">Events</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
              <h4 className="footer-heading" style={{ marginTop: '24px' }}>Partner Universities</h4>
              <ul className="footer-links">
                <li><span>IIMT University</span></li>
                <li><span>Subharti University</span></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Contact Info</h4>
              <ul className="footer-contact">
                <li>
                  <FiMapPin className="contact-icon" />
                  <span>Aharada Education (Unit of Prabhu Drone Research and Development LLP), Atrara, Hapur-Meerut, 245206</span>
                </li>
                <li>
                  <FiPhone className="contact-icon" />
                  <a href="tel:+919259870433" aria-label="Call +91 92598 70433">+91 92598 70433</a>
                </li>
                <li>
                  <FiMail className="contact-icon" />
                  <a href="mailto:info@aharadaedu.in" aria-label="Email info@aharadaedu.in">info@aharadaedu.in</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} AHARADA EDUCATION (A UNIT OF PRABHU DRONE RESEARCH AND DEVELOPMENT LLP). All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/library">Digital Library</Link>
            <Link to="/nptel-upload">Students NPTEL Upload</Link>
            <Link to="/feedback">Student Feedback</Link>
            <Link to="/grievance">Student Grievance</Link>
            <Link to="/faculty-roles">Faculty Roles</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/privacy-policy">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
