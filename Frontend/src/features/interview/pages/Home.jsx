import { useEffect, useRef, useState } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { Link, useNavigate } from 'react-router'
import Lenis from 'lenis'
import DotSpinnerScreen from '../../../components/DotSpinnerScreen'

const Home = () => {

    const { loading, generateReport, reports, error, deleteReport } = useInterview()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const [ deletingReportId, setDeletingReportId ] = useState(null)
    const [ showRecentSidebar, setShowRecentSidebar ] = useState(false)

    const navigate = useNavigate()
    const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const scrollRevealEnabled = !prefersReducedMotion && typeof IntersectionObserver !== 'undefined'
    const homePageRef = useRef(null)
    const lenisRef = useRef(null)

    useEffect(() => {
        if (prefersReducedMotion) return undefined

        const lenis = new Lenis({
            duration: 1.1,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        })
        lenisRef.current = lenis

        let rafId = 0
        const raf = (time) => {
            lenis.raf(time)
            rafId = requestAnimationFrame(raf)
        }
        rafId = requestAnimationFrame(raf)

        return () => {
            cancelAnimationFrame(rafId)
            lenis.destroy()
            lenisRef.current = null
        }
    }, [prefersReducedMotion])

    useEffect(() => {
        if (!scrollRevealEnabled || loading) return undefined

        const page = homePageRef.current
        if (!page) return undefined

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed')
                    observer.unobserve(entry.target)
                }
            })
        }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' })

        page.querySelectorAll('[data-scroll-reveal]').forEach((element) => {
            observer.observe(element)
        })

        return () => observer.disconnect()
    }, [loading, scrollRevealEnabled])

    const scrollToSection = (sectionId) => {
        const target = document.getElementById(sectionId)
        if (!target) return

        if (lenisRef.current) {
            lenisRef.current.scrollTo(target)
        } else {
            target.scrollIntoView({ behavior: 'smooth' })
        }
    }

    const handleGenerateReport = async () => {
        const data = await generateReport({ jobDescription, selfDescription, resumeFile })
        if (data) {
            navigate(`/interview/${data._id}`)
        }
    }

    const handleDeleteReport = async (event, interviewReportId) => {
        event.stopPropagation()
        if (!window.confirm("Delete this interview plan? This action cannot be undone.")) {
            return
        }

        setDeletingReportId(interviewReportId)
        await deleteReport(interviewReportId)
        setDeletingReportId(null)
    }

    if (loading) {
        return <DotSpinnerScreen />
    }

    return (
        <div
            ref={homePageRef}
            className={`home-page ${scrollRevealEnabled ? 'home-page--scroll-reveal-ready' : ''}`}
        >

            {/* Fixed Top Bar */}
            <nav className='home-topbar'>
                <Link to='/landing' className='home-topbar__brand' aria-label='PrepMate AI'>
                    <span>PREPMATE</span>
                    <span className='home-topbar__pill' aria-hidden='true' />
                    <span>AI</span>
                </Link>

                <button
                    type='button'
                    className='recent-toggle-btn'
                    onClick={() => setShowRecentSidebar(true)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                    Recent Plans
                    <span className='recent-toggle-btn__count'>{reports.length}</span>
                </button>
            </nav>

            {/* Stage 1: Full-Viewport Job Description Section */}
            <section id='job-section' className='home-stage home-stage--job'>
                <header className='page-header'>
                    <span className='page-header__eyebrow' data-scroll-reveal style={{ transitionDelay: '0ms' }}>Step 01 &mdash; Target Role</span>
                    <h1 className='page-header__title' data-scroll-reveal style={{ transitionDelay: '100ms' }}>
                        Create Your <span className='decorative-title'>Custom Interview Plan</span>
                    </h1>
                    <p className='page-header__subtitle' data-scroll-reveal style={{ transitionDelay: '200ms' }}>
                        Paste your target job description below, then scroll to upload your resume and self-description.
                    </p>
                </header>

                {error && <p className="error-message home-error" role="alert">{error}</p>}

                <div className='stage-card stage-card--job' data-scroll-reveal style={{ transitionDelay: '300ms' }}>
                    <div className='panel__header'>
                        <span className='panel__icon'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                        </span>
                        <h2>Paste Your Job Description</h2>
                        <span className='badge badge--required'>Required</span>
                    </div>

                    <textarea
                        value={jobDescription}
                        onChange={(e) => { setJobDescription(e.target.value) }}
                        className='panel__textarea panel__textarea--hero'
                        placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer requires proficiency in React, TypeScript, and large-scale system design...'`}
                        maxLength={5000}
                    />

                    <div className='stage-card__bottom'>
                        <span className='char-counter'>{jobDescription.length} / 5000 chars</span>
                        <button
                            type='button'
                            className='continue-btn'
                            onClick={() => scrollToSection('profile-section')}
                        >
                            Continue to Your Profile
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" /></svg>
                        </button>
                    </div>
                </div>
            </section>

            {/* Stage 2: Full-Viewport Profile Section */}
            <section id='profile-section' className='home-stage home-stage--profile'>
                <header className='stage-header'>
                    <span className='page-header__eyebrow' data-scroll-reveal style={{ transitionDelay: '0ms' }}>Step 02 &mdash; Your Profile</span>
                    <h2 className='stage-header__title' data-scroll-reveal style={{ transitionDelay: '100ms' }}>
                        Upload Resume &amp; <span className='decorative-title'>Self Description</span>
                    </h2>
                    <p className='stage-header__subtitle' data-scroll-reveal style={{ transitionDelay: '200ms' }}>
                        Provide your PDF resume and a quick summary of your experience so our AI can map your fit and skill gaps.
                    </p>
                </header>

                <div className='stage-card stage-card--profile'>
                    <div className='profile-grid'>
                        {/* Upload Resume */}
                        <div className='profile-col' data-scroll-reveal style={{ transitionDelay: '0ms' }}>
                            <div className='panel__header'>
                                <span className='panel__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                </span>
                                <h2>Upload Resume</h2>
                                <span className='badge badge--best'>Best Results</span>
                            </div>

                            <label className='dropzone dropzone--tall' htmlFor='resume'>
                                <span className='dropzone__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                </span>
                                <p className='dropzone__title'>{resumeFile ? 'Resume PDF Selected' : 'Click to upload your resume'}</p>
                                <p className='dropzone__subtitle' aria-live='polite'>{resumeFile ? resumeFile.name : 'PDF format (Max 3MB)'}</p>
                                <input
                                    hidden
                                    type='file'
                                    id='resume'
                                    name='resume'
                                    accept='.pdf,application/pdf'
                                    onChange={(event) => setResumeFile(event.target.files?.[ 0 ] || null)}
                                />
                            </label>
                        </div>

                        {/* Quick Self-Description */}
                        <div className='profile-col' data-scroll-reveal style={{ transitionDelay: '140ms' }}>
                            <div className='panel__header'>
                                <span className='panel__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                                </span>
                                <h2>Self Description</h2>
                            </div>

                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--profile'
                                placeholder="Briefly describe your experience, key skills, projects, and years of experience..."
                            />

                            <div className='info-box'>
                                <span className='info-box__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#141418" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#141418" strokeWidth="2" /></svg>
                                </span>
                                <p>Your <strong>Job Description</strong> plus your <strong>Resume</strong> or <strong>Self Description</strong> powers your personalized plan.</p>
                            </div>
                        </div>
                    </div>

                    <div className='interview-card__footer'>
                        <button
                            type='button'
                            className='back-btn'
                            data-scroll-reveal
                            style={{ transitionDelay: '0ms' }}
                            onClick={() => scrollToSection('job-section')}
                        >
                            &larr; Back to Job Description
                        </button>

                        <button
                            type='button'
                            onClick={handleGenerateReport}
                            className='generate-btn'
                            data-scroll-reveal
                            style={{ transitionDelay: '120ms' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                            Generate My Interview Strategy
                        </button>
                    </div>
                </div>

                {/* Page Footer */}
                <footer className='page-footer' data-scroll-reveal>
                    <a href='#'>Privacy Policy</a>
                    <a href='#'>Terms of Service</a>
                    <a href='#'>Help Center</a>
                </footer>
            </section>

            {/* Recent Reports Sidebar Drawer */}
            {showRecentSidebar && (
                <div
                    className='recent-drawer__backdrop'
                    onClick={() => setShowRecentSidebar(false)}
                    role='presentation'
                >
                    <aside
                        className='recent-drawer'
                        aria-label='Recent Interview Plans'
                        data-lenis-prevent
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className='recent-drawer__header'>
                            <div>
                                <h2>Recent Plans</h2>
                                <p>{reports.length} saved interview {reports.length === 1 ? 'report' : 'reports'}</p>
                            </div>
                            <button
                                type='button'
                                className='recent-drawer__close'
                                aria-label='Close recent plans sidebar'
                                onClick={() => setShowRecentSidebar(false)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                        </div>

                        {reports.length === 0 ? (
                            <div className='recent-drawer__empty'>
                                <p>No interview plans yet. Generate your first strategy to see it here.</p>
                            </div>
                        ) : (
                            <ul className='recent-drawer__list'>
                                {reports.map(report => (
                                    <li key={report._id} className='report-item'>
                                        <button
                                            type='button'
                                            className='report-item__open'
                                            onClick={() => {
                                                setShowRecentSidebar(false)
                                                navigate(`/interview/${report._id}`)
                                            }}>
                                            <div className='report-item__top'>
                                                <h3>{report.title || 'Untitled Position'}</h3>
                                                <span className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>
                                                    {report.matchScore}%
                                                </span>
                                            </div>
                                            <p className='report-meta'>Generated on {new Date(report.createdAt).toLocaleDateString()}</p>
                                        </button>
                                        <div className='report-item__actions'>
                                            <button
                                                type='button'
                                                className='report-item__view'
                                                onClick={() => {
                                                    setShowRecentSidebar(false)
                                                    navigate(`/interview/${report._id}`)
                                                }}
                                            >
                                                Open Plan
                                            </button>
                                            <button
                                                type='button'
                                                className='report-item__delete'
                                                aria-label={`Delete ${report.title || 'interview plan'}`}
                                                disabled={deletingReportId === report._id}
                                                onClick={(event) => handleDeleteReport(event, report._id)}>
                                                {deletingReportId === report._id ? 'Deleting…' : 'Delete'}
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </aside>
                </div>
            )}
        </div>
    )
}

export default Home
