import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Lenis from 'lenis';
import '../landing.scss';

const REVEAL_DURATION_MS = 2100;

const PRODUCT_FEATURES = [
    {
        index: '01',
        title: 'Resume Analysis',
        description:
            'Upload your PDF resume to extract your experience, projects, and background into structured context for tailored preparation.',
    },
    {
        index: '02',
        title: 'AI Match Score',
        description:
            'Receive a 0–100 compatibility score measuring how closely your resume and self-description align with the target job description.',
    },
    {
        index: '03',
        title: 'Technical Interview Preparation',
        description:
            'Practice role-specific technical questions paired with interviewer intentions and clear, structured model answers.',
    },
    {
        index: '04',
        title: 'Behavioral Interview Preparation',
        description:
            'Prepare for behavioral rounds with targeted prompts, evaluation intent, and guided response frameworks.',
    },
    {
        index: '05',
        title: 'Skill Gap Analysis',
        description:
            'Surface missing or underdeveloped skills ranked by severity (high, medium, low) so you know what to prioritize.',
    },
    {
        index: '06',
        title: 'Personalized Preparation Roadmap',
        description:
            'Follow a day-by-day 7–14 day preparation plan with focused daily themes and actionable study tasks.',
    },
    {
        index: '07',
        title: 'ATS-Friendly Resume Generation',
        description:
            'Generate and download a tailored, ATS-ready PDF resume aligned with your target role and background.',
    },
];

const WORKFLOW_STEPS = [
    {
        step: '01',
        title: 'Provide Your Context',
        description:
            'Upload your resume PDF, write a brief self-description, and paste the target job description.',
    },
    {
        step: '02',
        title: 'AI Evaluation & Mapping',
        description:
            'PrepMate AI computes your match score, identifies skill gaps, and generates tailored technical and behavioral questions.',
    },
    {
        step: '03',
        title: 'Prepare & Export',
        description:
            'Follow your 7–14 day roadmap, review answers and intentions, and download an ATS-friendly resume PDF.',
    },
];

const Landing = () => {
    const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const navigate = useNavigate();
    const [phase, setPhase] = useState(prefersReducedMotion ? 'revealed' : 'entering');
    const revealKey = 0;
    const landingPageRef = useRef(null);
    const scrollRevealEnabled = !prefersReducedMotion && typeof IntersectionObserver !== 'undefined';
    const timersRef = useRef([]);
    const lenisRef = useRef(null);

    const clearTimers = () => {
        timersRef.current.forEach((id) => clearTimeout(id));
        timersRef.current = [];
    };

    useEffect(() => {
        if (prefersReducedMotion) return undefined;

        const lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });
        lenisRef.current = lenis;

        let rafId = 0;
        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [prefersReducedMotion]);

    useEffect(() => {
        if (!scrollRevealEnabled) return undefined;

        const page = landingPageRef.current;
        if (!page) return undefined;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

        page.querySelectorAll('[data-scroll-reveal]').forEach((element) => {
            observer.observe(element);
        });

        return () => observer.disconnect();
    }, [scrollRevealEnabled]);

    useEffect(() => {
        if (prefersReducedMotion) return undefined;

        if (phase === 'entering') {
            const id = setTimeout(() => {
                setPhase('revealed');
            }, REVEAL_DURATION_MS);
            timersRef.current.push(id);
        }

        return () => clearTimers();
    }, [phase, revealKey, prefersReducedMotion]);

    const scrollToSection = (sectionId) => {
        const target = document.getElementById(sectionId);
        if (!target) return;

        if (lenisRef.current) {
            lenisRef.current.scrollTo(target);
        } else {
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
    };

    const isVisible = phase === 'entering' || phase === 'revealed';

    return (
        <div
            ref={landingPageRef}
            className={`landing-page landing-page--${phase} ${scrollRevealEnabled ? 'landing-page--scroll-reveal-ready' : ''}`}
        >
            {/* Top Navigation */}
            <header
                key={`nav-${revealKey}`}
                className={`landing-nav ${isVisible ? 'landing-nav--visible' : 'landing-nav--hidden'}`}
            >
                <nav className="landing-nav__group" aria-label="Primary">
                    <button
                        type="button"
                        className="landing-nav__link"
                        onClick={() => scrollToSection('hero')}
                    >
                        Home
                    </button>
                    <button
                        type="button"
                        className="landing-nav__link"
                        onClick={() => scrollToSection('features')}
                    >
                        Features
                    </button>
                    <button
                        type="button"
                        className="landing-nav__link"
                        onClick={() => scrollToSection('how-it-works')}
                    >
                        How It Works
                    </button>
                    <button
                        type="button"
                        className="landing-nav__link"
                        onClick={() => scrollToSection('contact')}
                    >
                        Contact Us
                    </button>
                </nav>

                <div className="landing-nav__group landing-nav__group--right">
                    <Link to="/login" className="landing-nav__link">
                        Login
                    </Link>
                    <Link to="/register" className="landing-nav__cta">
                        Get Started
                    </Link>
                </div>
            </header>

            {/* Hero Section */}
            <section id="hero" className="landing-hero">
                <div
                    key={`decor-${revealKey}`}
                    className={`landing-hero__decor ${isVisible ? 'landing-hero__decor--visible' : 'landing-hero__decor--hidden'
                        }`}
                    aria-hidden="true"
                >
                    <span className="landing-hero__decor-item">
                        <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                        </svg>
                        Neural Prep Engine
                    </span>
                    <span className="landing-hero__decor-item">
                        <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                        </svg>
                        Resume &amp; Role Alignment
                    </span>
                </div>

                <div className="landing-hero__stage">
                    <div className="wordmark-lockup" aria-label="PREPMATE AI">
                        <span className="wordmark-half">PREPMATE</span>

                        <div
                            key={`pill-${revealKey}`}
                            className={`hero-pill hero-pill--${phase}`}
                            aria-hidden="true"
                        >
                            {/* Fully opaque futuristic AI neural core revealed through pill clipping */}
                            <div className="ai-visual">
                                <svg
                                    className="ai-visual__svg"
                                    viewBox="0 0 360 140"
                                    preserveAspectRatio="xMidYMid slice"
                                >
                                    <defs>
                                        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="#9cc7ff" stopOpacity="0.95" />
                                            <stop offset="50%" stopColor="#5b7cff" stopOpacity="0.35" />
                                            <stop offset="100%" stopColor="#0d1017" stopOpacity="0" />
                                        </radialGradient>
                                    </defs>

                                    <circle cx="180" cy="70" r="58" fill="url(#coreGlow)" />

                                    {/* Neural network connections */}
                                    <g>
                                        <line className="ai-visual__link" x1="54" y1="36" x2="118" y2="54" />
                                        <line className="ai-visual__link" x1="62" y1="104" x2="118" y2="86" />
                                        <line className="ai-visual__link" x1="118" y1="54" x2="180" y2="70" />
                                        <line className="ai-visual__link" x1="118" y1="86" x2="180" y2="70" />
                                        <line className="ai-visual__link" x1="180" y1="70" x2="242" y2="52" />
                                        <line className="ai-visual__link" x1="180" y1="70" x2="242" y2="88" />
                                        <line className="ai-visual__link" x1="242" y1="52" x2="306" y2="38" />
                                        <line className="ai-visual__link" x1="242" y1="88" x2="298" y2="104" />
                                        <line className="ai-visual__link" x1="118" y1="54" x2="118" y2="86" />
                                        <line className="ai-visual__link" x1="242" y1="52" x2="242" y2="88" />
                                    </g>

                                    {/* Central intelligence core & rings */}
                                    <circle className="ai-visual__ring ai-visual__ring--outer" cx="180" cy="70" r="36" />
                                    <circle className="ai-visual__ring" cx="180" cy="70" r="22" />
                                    <circle className="ai-visual__core" cx="180" cy="70" r="8" />

                                    {/* Connected nodes */}
                                    <circle className="ai-visual__node" cx="54" cy="36" r="3.2" />
                                    <circle className="ai-visual__node" cx="62" cy="104" r="3" />
                                    <circle className="ai-visual__node" cx="118" cy="54" r="4" />
                                    <circle className="ai-visual__node" cx="118" cy="86" r="3.6" />
                                    <circle className="ai-visual__node" cx="242" cy="52" r="4" />
                                    <circle className="ai-visual__node" cx="242" cy="88" r="3.6" />
                                    <circle className="ai-visual__node" cx="306" cy="38" r="3.2" />
                                    <circle className="ai-visual__node" cx="298" cy="104" r="3" />

                                    {/* Floating data particles */}
                                    <circle className="ai-visual__particle" cx="90" cy="28" r="1.5" />
                                    <circle className="ai-visual__particle" cx="146" cy="34" r="1.4" />
                                    <circle className="ai-visual__particle" cx="215" cy="30" r="1.6" />
                                    <circle className="ai-visual__particle" cx="272" cy="68" r="1.4" />
                                    <circle className="ai-visual__particle" cx="148" cy="108" r="1.5" />
                                    <circle className="ai-visual__particle" cx="216" cy="110" r="1.4" />
                                    <circle className="ai-visual__particle" cx="84" cy="74" r="1.3" />
                                    <circle className="ai-visual__particle" cx="282" cy="24" r="1.3" />
                                </svg>
                            </div>
                        </div>

                        <span className="wordmark-half">AI</span>
                    </div>
                </div>

                {/* Hero Footer */}
                <footer
                    key={`footer-${revealKey}`}
                    className={`landing-footer ${isVisible ? 'landing-footer--visible' : 'landing-footer--hidden'
                        }`}
                >
                    <p className="landing-footer__copy">
                        Prepare smarter, not harder. Turn your resume, career goals, and target job
                        description into a personalized interview preparation experience powered by AI.
                    </p>

                    <div
                        className={`landing-footer__line ${isVisible ? 'landing-footer__line--visible' : 'landing-footer__line--hidden'
                            }`}
                        aria-hidden="true"
                    />

                    <button
                        type="button"
                        className="landing-footer__button"
                        onClick={() => navigate('/login')}
                    >
                        Start Preparing
                    </button>
                </footer>
            </section>

            {/* Product Features Section */}
            <section id="features" className="landing-section">
                <div className="landing-section__header">
                    <div>
                        <p className="landing-section__eyebrow" data-scroll-reveal style={{ transitionDelay: '0ms' }}>Capabilities</p>
                        <h2 className="landing-section__title" data-scroll-reveal style={{ transitionDelay: '100ms' }}>
                            Built around your actual interview workflow.
                        </h2>
                    </div>
                    <p className="landing-section__subtitle" data-scroll-reveal style={{ transitionDelay: '200ms' }}>
                        Every report is generated from your resume PDF, self-description, and target
                        job description — giving you focused, actionable preparation.
                    </p>
                </div>

                <div className="features-grid">
                {PRODUCT_FEATURES.map((feature, index) => (
                    <article
                        key={feature.index}
                        className="feature-card"
                        data-scroll-reveal
                        style={{ transitionDelay: `${index * 100}ms` }}
                    >
                            <span className="feature-card__index">{feature.index}</span>
                            <h3 className="feature-card__title">{feature.title}</h3>
                            <p className="feature-card__desc">{feature.description}</p>
                        </article>
                    ))}
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="landing-section">
                <div className="landing-section__header">
                    <div>
                        <p className="landing-section__eyebrow" data-scroll-reveal style={{ transitionDelay: '0ms' }}>How It Works</p>
                        <h2 className="landing-section__title" data-scroll-reveal style={{ transitionDelay: '100ms' }}>
                            From resume upload to interview readiness.
                        </h2>
                    </div>
                    <p className="landing-section__subtitle" data-scroll-reveal style={{ transitionDelay: '200ms' }}>
                        Three straightforward steps to turn a job posting and your background into a
                        structured preparation plan.
                    </p>
                </div>

                <div className="workflow-grid">
                {WORKFLOW_STEPS.map((item, index) => (
                    <div
                        key={item.step}
                        className="workflow-step"
                        data-scroll-reveal
                        style={{ transitionDelay: `${index * 140}ms` }}
                    >
                            <span className="workflow-step__num">STEP {item.step}</span>
                            <h3 className="workflow-step__title">{item.title}</h3>
                            <p className="workflow-step__desc">{item.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Contact / CTA Section */}
            <section id="contact" className="landing-section">
                <div className="contact-band" data-scroll-reveal>
                    <div>
                        <h2 className="contact-band__title" data-scroll-reveal style={{ transitionDelay: '100ms' }}>Ready to prepare for your next role?</h2>
                        <p className="contact-band__copy" data-scroll-reveal style={{ transitionDelay: '200ms' }}>
                            Create an account or sign in to upload your resume, generate your
                            personalized interview report, and export an ATS-friendly PDF.
                        </p>
                    </div>
                    <div className="contact-band__actions" data-scroll-reveal style={{ transitionDelay: '300ms' }}>
                        <Link to="/login" className="contact-band__secondary">
                            Login
                        </Link>
                        <Link to="/register" className="contact-band__primary">
                            Get Started
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Landing;
