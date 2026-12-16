import { useState } from 'react'
import '../style/interview.scss'
import { useInterview } from '../hooks/useInterview.js'
import { Link, useParams } from 'react-router'
import DotSpinnerScreen from '../../../components/DotSpinnerScreen'
import LoadingScreen from '../../../components/LoadingScreen'

const NAV_ITEMS = [
    { id: 'technical', label: 'Technical Questions', icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>) },
    { id: 'behavioral', label: 'Behavioral Questions', icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>) },
    { id: 'roadmap', label: 'Preparation Roadmap', icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>) },
]

const QuestionCard = ({ item, index }) => {
    const [open, setOpen] = useState(false)
    return (
        <article className={`q-card ${open ? 'q-card--open' : ''}`}>
            <button
                type="button"
                className='q-card__header'
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
            >
                <span className='q-card__index'>Q{String(index + 1).padStart(2, '0')}</span>
                <p className='q-card__question'>{item.question}</p>
                <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                </span>
            </button>
            {open && (
                <div className='q-card__body'>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--intention'>Interviewer Intention</span>
                        <p>{item.intention}</p>
                    </div>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--answer'>Model Answer</span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </article>
    )
}

const RoadMapDay = ({ day }) => (
    <li className='roadmap-day'>
        <div className='roadmap-day__header'>
            <span className='roadmap-day__badge'>Day {day.day}</span>
            <h3 className='roadmap-day__focus'>{day.focus}</h3>
        </div>
        <ul className='roadmap-day__tasks'>
            {day.tasks.map((task, index) => (
                <li key={index}>
                    <span className='roadmap-day__bullet' />
                    <span>{task}</span>
                </li>
            ))}
        </ul>
    </li>
)

// ── Main Component ────────────────────────────────────────────────────────────
const Interview = () => {
    const [activeNav, setActiveNav] = useState('technical')
    const { report, loading, downloadingResume, error, downloadResume } = useInterview()
    const { interviewId } = useParams()

    if (loading) {
        return <DotSpinnerScreen />
    }

    if (!report) {
        return (
            <main className='uiverse-dot-screen'>
                <p className='error-message' role='alert'>{error || "Interview plan not found."}</p>
            </main>
        )
    }

    const technicalQuestions = Array.isArray(report.technicalQuestions) ? report.technicalQuestions : []
    const behavioralQuestions = Array.isArray(report.behavioralQuestions) ? report.behavioralQuestions : []
    const skillGaps = Array.isArray(report.skillGaps) ? report.skillGaps : []
    const preparationPlan = Array.isArray(report.preparationPlan)
        ? report.preparationPlan
        : Array.isArray(report.preperationPlan)
            ? report.preperationPlan
            : []
    const scoreColor =
        report.matchScore >= 80 ? 'score--high' :
            report.matchScore >= 60 ? 'score--mid' : 'score--low'

    const scoreLabel =
        report.matchScore >= 80 ? 'Strong role alignment' :
            report.matchScore >= 60 ? 'Moderate role alignment' : 'Needs targeted prep'

    return (
        <div className='interview-page'>
            {downloadingResume && (
                <LoadingScreen overlay />
            )}

            {/* Top Navigation Bar */}
            <header className='interview-topbar'>
                <div className='interview-topbar__left'>
                    <Link to='/landing' className='interview-topbar__brand' aria-label='PrepMate AI'>
                        <span>PREPMATE</span>
                        <span className='interview-topbar__pill' aria-hidden='true' />
                        <span>AI</span>
                    </Link>
                    <Link to='/home' className='interview-topbar__back'>
                        &larr; All Plans
                    </Link>
                </div>

            </header>

            <div className='interview-shell'>
                {error && <p className='error-message' role='alert'>{error}</p>}

                <section className='interview-hero'>
                    <div className='interview-hero__info'>
                        <span className='interview-hero__eyebrow'>Interview Strategy Report</span>
                        <h1 className='interview-hero__title'>
                            {report.title || 'Custom'} <span className='decorative-title'>Preparation Plan</span>
                        </h1>
                        <div className='interview-hero__stats'>
                            <span>{technicalQuestions.length} Technical</span>
                            <span className='dot-sep'>&bull;</span>
                            <span>{behavioralQuestions.length} Behavioral</span>
                            <span className='dot-sep'>&bull;</span>
                            <span>{preparationPlan.length}-Day Roadmap</span>
                        </div>
                    </div>

                    <div className='interview-hero__metrics'>
                        <section className='skill-gap-panel' aria-labelledby='skill-gap-panel-title'>
                            <div className='skill-gap-panel__header'>
                                <div className='skill-gap-panel__heading'>
                                    <h2 id='skill-gap-panel-title'>Skill Gaps</h2>
                                    <span>{skillGaps.length}</span>
                                </div>
                                <div className='skill-gap-panel__score'>
                                    <div className='skill-gap-panel__score-meta'>
                                        <span>AI Match Score</span>
                                        <p className={`match-score__sub ${scoreColor}`}>{scoreLabel}</p>
                                    </div>
                                    <div className={`match-score__ring ${scoreColor}`}>
                                        <span className='match-score__value'>{report.matchScore}</span>
                                        <span className='match-score__pct'>%</span>
                                    </div>
                                </div>
                            </div>
                            {skillGaps.length > 0 ? (
                                <ul className='skill-gap-panel__list'>
                                    {skillGaps.map((gap, index) => {
                                        const severity = ['low', 'medium', 'high'].includes(gap.severity)
                                            ? gap.severity
                                            : 'unknown'
                                        const segmentCount = { low: 1, medium: 2, high: 3 }[severity] || 0

                                        return (
                                            <li className='skill-gap-panel__item' key={`${gap.skill}-${index}`}>
                                                <span className='skill-gap-panel__skill'>{gap.skill}</span>
                                                <span className='skill-gap-panel__indicator'>
                                                    <span className={`skill-gap-panel__severity skill-gap-panel__severity--${severity}`}>
                                                        {severity}
                                                    </span>
                                                    <span
                                                        className={`skill-gap-panel__meter skill-gap-panel__meter--${severity}`}
                                                        role='img'
                                                        aria-label={`${severity} severity`}
                                                    >
                                                        {[1, 2, 3].map(segment => (
                                                            <span
                                                                key={segment}
                                                                className={segment <= segmentCount ? 'skill-gap-panel__segment skill-gap-panel__segment--filled' : 'skill-gap-panel__segment'}
                                                            />
                                                        ))}
                                                    </span>
                                                </span>
                                            </li>
                                        )
                                    })}
                                </ul>
                            ) : (
                                <p className='skill-gap-panel__empty'>No skill gaps listed.</p>
                            )}
                        </section>
                    </div>
                </section>

                <div className='interview-workspace'>
                    <aside className='interview-sidebar' aria-label='Interview plan navigation'>
                        <nav className='interview-tabs' aria-label='Report sections'>
                            {NAV_ITEMS.map(item => {
                                const count =
                                    item.id === 'technical' ? technicalQuestions.length :
                                        item.id === 'behavioral' ? behavioralQuestions.length :
                                            preparationPlan.length
                                return (
                                    <button
                                        key={item.id}
                                        type='button'
                                        className={`interview-tabs__item ${activeNav === item.id ? 'interview-tabs__item--active' : ''}`}
                                        onClick={() => setActiveNav(item.id)}
                                        aria-current={activeNav === item.id ? 'page' : undefined}
                                    >
                                        <span className='interview-tabs__icon'>{item.icon}</span>
                                        <span>{item.label}</span>
                                        <span className='interview-tabs__count'>{count}</span>
                                    </button>
                                )
                            })}
                        </nav>
                        <button
                            type='button'
                            onClick={() => { downloadResume(interviewId) }}
                            disabled={downloadingResume}
                            className='download-resume-btn'
                        >
                            <svg width="15" height="15" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                            {downloadingResume ? 'Generating PDF...' : 'Download Resume'}
                        </button>
                    </aside>

                    <main className='interview-content'>
                        {activeNav === 'technical' && (
                            <section>
                                <div className='content-header'>
                                    <h2>Technical Questions</h2>
                                    <span className='content-header__count'>{technicalQuestions.length} questions</span>
                                </div>
                                <div className='q-list'>
                                    {technicalQuestions.map((question, index) => (
                                        <QuestionCard key={index} item={question} index={index} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeNav === 'behavioral' && (
                            <section>
                                <div className='content-header'>
                                    <h2>Behavioral Questions</h2>
                                    <span className='content-header__count'>{behavioralQuestions.length} questions</span>
                                </div>
                                <div className='q-list'>
                                    {behavioralQuestions.map((question, index) => (
                                        <QuestionCard key={index} item={question} index={index} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeNav === 'roadmap' && (
                            <section>
                                <div className='content-header'>
                                    <h2>Preparation Roadmap</h2>
                                    <span className='content-header__count'>{preparationPlan.length}-day plan</span>
                                </div>
                                {preparationPlan.length > 0 ? (
                                    <ol className='roadmap-list'>
                                        {preparationPlan.map(day => (
                                            <RoadMapDay key={day.day} day={day} />
                                        ))}
                                    </ol>
                                ) : (
                                    <p className='roadmap-empty'>No preparation roadmap is available for this report.</p>
                                )}
                            </section>
                        )}
                    </main>
                </div>
            </div>
        </div>
    )
}

export default Interview
