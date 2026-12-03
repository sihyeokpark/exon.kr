import { useEffect, useRef, useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import './css/App.css'

type Theme = 'light' | 'dark'
type Lang = 'en' | 'ko'
type Link = { kind: 'site' | 'code' | 'post'; href: string }
type Project = { year: string; title: string; desc: string; tags: string[]; links: Link[]; note?: string }

const SECTION_IDS = ['about', 'projects', 'experience', 'honors', 'writing', 'contact'] as const
const SECTIONS = SECTION_IDS.map((id, i) => ({ id, key: String(i + 1) }))

const BLOG = 'https://blog.exon.kr'
const ext = { target: '_blank', rel: 'noreferrer' } as const

// Projects in progress — add entries here when they ship
const projects: Project[] = []
const YEARS = Array.from(new Set(projects.map((p) => p.year)))

// ── All visible copy, per language ───────────────────────────────────────────
const T = {
    en: {
        nav: { about: 'About', projects: 'Projects', experience: 'Experience', honors: 'Honors', writing: 'Writing', contact: 'Contact' },
        name: <>Sihyeok Park <span className="kr">박시혁</span></>,
        role: <>
            Undergraduate, <a href="https://ece.snu.ac.kr/en" {...ext}>Electrical &amp; Computer Engineering</a><br />
            <a href="https://en.snu.ac.kr" {...ext}>Seoul National University</a><br />
            Goes by <b>EXON</b> online<br />
        </>,
        blog: 'Blog',
        about: 'About',
        bio: <>
            I build across <strong>full-stack web</strong>, <strong>security</strong> and <strong>machine learning</strong>,
            and I like problems where the answer isn’t obvious. I started with CTFs and hackathons in middle school;
            these days I study ECE at SNU.
        </>,
        areas: [
            { h: 'Security', p: <>CTF player since 2022 — web and systems challenges at Codegate, WACON and NUS GreyHats.</> },
            { h: 'Full-stack Products', p: <>Small, fast tools people actually use — <a href="https://todo.exon.kr" {...ext}>todo-lite</a>, <a href="https://github.com/sihyeokpark/dimi6" {...ext}>Dimi6</a>.</> },
            { h: 'ML', p: <>Applied machine learning — from genetic algorithms written from scratch to computer vision.</> },
        ],
        projects: 'Projects',
        moreGithub: 'More on GitHub →',
        building: <>Currently building something new — <b>in progress</b>, coming soon.</>,
        experience: 'Experience',
        exp: [
            { lead: '2026 —', title: 'Seoul National University', sub: 'B.S. student, Electrical & Computer Engineering', trail: 'Seoul' },
            { lead: '2023 — 2026', title: 'Korea Digital Media High School', sub: 'High school diploma · Developer at LUNA, an IT social-venture club solving everyday problems with technology', trail: 'Ansan' },
        ],
        honors: 'Honors & Awards',
        hon: [
            { yr: '2026', text: <><b>Grand Prize</b> (Gyeonggi Governor’s Award), Gyeonggi Virtual Convergence Content Challenge</> },
            { yr: '2026', text: <><b>Excellence Award</b>, SNU School of Transdisciplinary Innovations Startup Competition</> },
            { yr: '', text: <><b>2nd Place</b>, NUS GreyHats CTF</> },
            { yr: '2024', text: <><b>10th Place</b>, Codegate CTF — Junior Division · <a href={`${BLOG}/posts/ctf/2024/codegate_qual/`} {...ext}>review</a></> },
            { yr: '2023', text: <>Finalist, WACON CTF — Junior Division (Team ST3P)</> },
            { yr: '2022', text: <><b>Grand Prize</b> (Minister of Science and ICT Award), Korea CodeFair Hackathon</> },
        ],
        writing: 'Writing',
        allPosts: 'All posts →',
        posts: [
            { date: 'Aug 2024', title: 'Codegate Qual 2024 Writeup and Review', blurb: 'first Codegate finals (10th) and writeups for ShieldOSINT and combination', cat: 'CTF', href: `${BLOG}/posts/ctf/2024/codegate_qual/` },
            { date: 'Jul 2024', title: 'DeadSec CTF 2024 Writeup', blurb: 'web and misc challenge writeups', cat: 'CTF', href: `${BLOG}/posts/ctf/2024/deadsec/` },
        ],
        contact: 'Contact',
        c: { email: 'Email', github: 'GitHub', blog: 'Blog', insta: 'Instagram' },
        egg: {
            h: 'You found the switch.',
            p: <>You typed <b>EXON</b>. That curiosity — poking at things until they open up — is exactly how I build. Security, ML, web: same reflex, different keycaps.</>,
            close: 'Close (Esc)',
        },
        a11y: { light: 'Switch to light mode', dark: 'Switch to dark mode', nav: 'Toggle navigation', lang: '한국어로 보기' },
    },
    ko: {
        nav: { about: '소개', projects: '프로젝트', experience: '경력', honors: '수상', writing: '글', contact: '연락처' },
        name: <>박시혁 <span className="kr">Sihyeok Park</span></>,
        role: <>
            <a href="https://ece.snu.ac.kr" {...ext}>서울대학교 전기·정보공학부</a> 학부생<br />
            온라인에서는 <b>EXON</b><br />
        </>,
        blog: '블로그',
        about: '소개',
        bio: <>
            <strong>풀스택 웹</strong>, <strong>보안</strong>, <strong>머신러닝</strong>을 넘나들며 개발하고,
            답이 뻔하지 않은 문제를 좋아합니다. 중학생 때 CTF와 해커톤으로 시작했고,
            지금은 서울대학교 전기·정보공학부에서 공부하고 있습니다.
        </>,
        areas: [
            { h: '보안', p: <>2022년부터 CTF에 참가하고 있습니다 — Codegate, WACON, NUS GreyHats의 웹·시스템 문제.</> },
            { h: '풀스택 프로덕트', p: <>사람들이 실제로 쓰는 작고 빠른 도구 — <a href="https://todo.exon.kr" {...ext}>todo-lite</a>, <a href="https://github.com/sihyeokpark/dimi6" {...ext}>Dimi6</a>.</> },
            { h: 'ML', p: <>유전 알고리즘을 바닥부터 구현하는 것에서 컴퓨터 비전까지, 응용 머신러닝.</> },
        ],
        projects: '프로젝트',
        moreGithub: 'GitHub에서 더 보기 →',
        building: <>새로운 것을 만들고 있습니다 — <b>개발 중</b>, 곧 공개할게요.</>,
        experience: '경력',
        exp: [
            { lead: '2026 —', title: '서울대학교', sub: '전기·정보공학부 학사과정', trail: '서울' },
            { lead: '2023 — 2026', title: '한국디지털미디어고등학교', sub: '졸업 · IT 소셜벤처 동아리 LUNA에서 개발자로 활동', trail: '안산' },
        ],
        honors: '수상',
        hon: [
            { yr: '2026', text: <><b>대상</b> (경기도지사상), 경기 가상융합 콘텐츠 챌린지</> },
            { yr: '2026', text: <><b>우수상</b>, 서울대학교 첨단융합학부 창업대회</> },
            { yr: '', text: <><b>2위</b>, NUS GreyHats CTF</> },
            { yr: '2024', text: <><b>10위</b>, 코드게이트 CTF 주니어부 · <a href={`${BLOG}/posts/ctf/2024/codegate_qual/`} {...ext}>후기</a></> },
            { yr: '2023', text: <>본선 진출, WACON CTF 주니어부 (Team ST3P)</> },
            { yr: '2022', text: <><b>대상</b> (과학기술정보통신부 장관상), 한국코드페어 해커톤</> },
        ],
        writing: '글',
        allPosts: '전체 글 →',
        posts: [
            { date: '2024.08', title: 'Codegate Qual 2024 Writeup and Review', blurb: '첫 코드게이트 본선(10위) 후기와 ShieldOSINT, combination 풀이', cat: 'CTF', href: `${BLOG}/posts/ctf/2024/codegate_qual/` },
            { date: '2024.07', title: 'DeadSec CTF 2024 Writeup', blurb: '웹·misc 문제 풀이', cat: 'CTF', href: `${BLOG}/posts/ctf/2024/deadsec/` },
        ],
        contact: '연락처',
        c: { email: '이메일', github: 'GitHub', blog: '블로그', insta: '인스타그램' },
        egg: {
            h: '스위치를 찾았네요.',
            p: <><b>EXON</b>을 입력하셨네요. 열릴 때까지 이것저것 건드려 보는 그 호기심이 제가 개발하는 방식입니다. 보안, ML, 웹 — 같은 반사신경, 다른 키캡.</>,
            close: '닫기 (Esc)',
        },
        a11y: { light: '라이트 모드로 전환', dark: '다크 모드로 전환', nav: '메뉴 열기', lang: 'View in English' },
    },
}

const ICONS = {
    site: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>,
    code: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>,
    post: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
}

function SunMoon({ theme }: { theme: Theme }) {
    return theme === 'dark'
        ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" /></svg>
}

const initialTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
const initialLang = (): Lang => {
    try {
        const s = localStorage.getItem('lang')
        if (s === 'en' || s === 'ko') return s
    } catch { /* ignore */ }
    return navigator.language?.toLowerCase().startsWith('ko') ? 'ko' : 'en'
}

function SecHead({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
    return aside ? <div className="h2row"><h2 className="sec">{children}</h2>{aside}</div> : <h2 className="sec">{children}</h2>
}

function App() {
    const [theme, setTheme] = useState<Theme>(initialTheme)
    const [lang, setLang] = useState<Lang>(initialLang)
    const [active, setActive] = useState('')
    const [menu, setMenu] = useState(false)
    const [egg, setEgg] = useState(false)
    const bufRef = useRef('')
    const pinRef = useRef<string | null>(null)   // nav item clicked; kept until the user scrolls by hand
    const t = T[lang]

    const applyTheme = useCallback((th: Theme, persist: boolean) => {
        document.documentElement.dataset.theme = th
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th === 'dark' ? '#0e0e11' : '#ffffff')
        if (persist) { try { localStorage.setItem('theme', th) } catch { /* ignore */ } }
        setTheme(th)
    }, [])
    const toggleTheme = useCallback(() => applyTheme(theme === 'dark' ? 'light' : 'dark', true), [theme, applyTheme])

    const switchLang = useCallback((l: Lang) => {
        setLang(l)
        try { localStorage.setItem('lang', l) } catch { /* ignore */ }
    }, [])
    useEffect(() => {
        document.documentElement.lang = lang
        document.title = lang === 'ko' ? '박시혁 (EXON)' : 'Sihyeok Park (EXON)'
    }, [lang])

    // Follow the OS setting until the user picks a theme explicitly
    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)')
        const onChange = (e: MediaQueryListEvent) => {
            let stored: string | null = null
            try { stored = localStorage.getItem('theme') } catch { /* ignore */ }
            if (!stored) applyTheme(e.matches ? 'dark' : 'light', false)
        }
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [applyTheme])

    const goto = useCallback((id: string) => {
        setMenu(false)
        // Highlight the clicked item right away and hold it while the smooth scroll runs,
        // so short sections (e.g. Projects) don't get overridden by a neighbour.
        pinRef.current = id === 'top' ? null : id
        setActive(id === 'top' ? '' : id)
        if (id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, [])

    // Physical keyboard → section jumps + EXON easter egg
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return
            const el = e.target as HTMLElement
            if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return
            const sec = SECTIONS.find((s) => s.key === e.key)
            if (sec) { goto(sec.id); return }
            if (e.key === '0' || e.key === '`') { goto('top'); return }
            if (e.key === 'Escape') { setEgg(false); setMenu(false); return }
            if (/^[a-zA-Z]$/.test(e.key)) {
                bufRef.current = (bufRef.current + e.key.toUpperCase()).slice(-8)
                if (bufRef.current.includes('EXON')) { setEgg(true); bufRef.current = '' }
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [goto])

    // Scroll spy: the active section is the last one whose top has passed just below the sticky nav
    useEffect(() => {
        const update = () => {
            if (pinRef.current) return
            const doc = document.documentElement
            if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) { setActive(SECTIONS[SECTIONS.length - 1].id); return }
            let cur = ''
            for (const sec of SECTIONS) {
                const el = document.getElementById(sec.id)
                if (el && el.getBoundingClientRect().top <= 120) cur = sec.id
            }
            setActive(cur)
        }
        // Manual scrolling releases the pin (programmatic smooth scroll doesn't fire these)
        const unpin = (e: Event) => {
            if (e.type === 'keydown' && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes((e as KeyboardEvent).key)) return
            if (pinRef.current) { pinRef.current = null; update() }
        }
        update()
        window.addEventListener('scroll', update, { passive: true })
        const manual = ['wheel', 'touchmove', 'keydown', 'mousedown'] as const
        manual.forEach((ev) => window.addEventListener(ev, unpin, { passive: true }))
        return () => {
            window.removeEventListener('scroll', update)
            manual.forEach((ev) => window.removeEventListener(ev, unpin))
        }
    }, [])

    return (
        <>
            <nav className={`topnav ${menu ? 'open' : ''}`}>
                <div className="nav-inner">
                    <a className="nav-name" href="#top" onClick={(e) => { e.preventDefault(); goto('top') }}>{lang === 'ko' ? '박시혁' : 'Sihyeok Park'}</a>
                    <div className="nav-links">
                        {SECTIONS.map((s) => (
                            <a key={s.id} className={active === s.id ? 'active' : ''} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); goto(s.id) }}>{t.nav[s.id]}</a>
                        ))}
                    </div>
                    <div className="nav-tools">
                        <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? t.a11y.light : t.a11y.dark} title={theme === 'dark' ? t.a11y.light : t.a11y.dark}>
                            <SunMoon theme={theme} />
                        </button>
                        <button className="icon-btn nav-toggle" aria-label={t.a11y.nav} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                        <div className="lang-toggle" role="group" aria-label="Language" title={t.a11y.lang}>
                            <button className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => switchLang('en')}>EN</button>
                            <button className={lang === 'ko' ? 'on' : ''} aria-pressed={lang === 'ko'} onClick={() => switchLang('ko')}>한</button>
                        </div>
                    </div>
                </div>
            </nav>

            <main id="top">
                <header className="hero">
                    <h1>{t.name}</h1>
                    <p className="role">
                        {t.role}
                        <a href="mailto:exon.indiv@gmail.com">exon.indiv@gmail.com</a>
                    </p>
                    <div className="hero-links">
                        <a className="chip" href="https://github.com/sihyeokpark" {...ext}>GitHub</a>
                        <a className="chip" href="https://blog.exon.kr/" {...ext}>{t.blog}</a>
                        {/* <a className="chip" href="https://www.instagram.com/exon001/" {...ext}>Instagram</a> */}
                    </div>
                </header>

                <section id="about">
                    <SecHead>{t.about}</SecHead>
                    <p className="bio">{t.bio}</p>
                    <div className="areas">
                        {t.areas.map((a) => (
                            <div className="area" key={a.h}><h3>{a.h}</h3><p>{a.p}</p></div>
                        ))}
                    </div>
                </section>

                <section id="projects">
                    <SecHead aside={<a className="chip" href="https://github.com/sihyeokpark" {...ext}>{t.moreGithub}</a>}>{t.projects}</SecHead>
                    {projects.length === 0 && <p className="placeholder">{t.building}</p>}
                    {YEARS.map((y, i) => (
                        <div key={y}>
                            <div className={`year-head ${i === 0 ? 'first' : ''}`}>{y}</div>
                            {projects.filter((p) => p.year === y).map((p) => (
                                <div className="pub" key={p.title}>
                                    <div className="pub-title"><a href={p.links[0].href} {...ext}>{p.title}</a></div>
                                    <div className="pub-authors">{p.desc}</div>
                                    <div className="pub-meta">
                                        {p.tags.map((tag) => <span className="area-badge" key={tag}>{tag}</span>)}
                                        {p.links.map((l) => (
                                            <a key={l.href} className={`plink ${l.kind}`} href={l.href} {...ext} title={l.kind} aria-label={`${p.title} ${l.kind}`}>{ICONS[l.kind]}</a>
                                        ))}
                                        {p.note && <span className="venue-full">{p.note}</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                </section>

                <section id="experience">
                    <SecHead>{t.experience}</SecHead>
                    {t.exp.map((x) => (
                        <div className="row" key={x.title}>
                            <span className="lead">{x.lead}</span>
                            <span className="grow"><b>{x.title}</b><br /><span className="sub">{x.sub}</span></span>
                            <span className="trail">{x.trail}</span>
                        </div>
                    ))}
                </section>

                <section id="honors">
                    <SecHead>{t.honors}</SecHead>
                    <div className="hl-grid">
                        {t.hon.map((h, i) => (
                            <div className="hl" key={i}><span className="yr">{h.yr}</span><span>{h.text}</span></div>
                        ))}
                    </div>
                </section>

                <section id="writing">
                    <SecHead aside={<a className="chip" href={`${BLOG}/archive/`} {...ext}>{t.allPosts}</a>}>{t.writing}</SecHead>
                    {t.posts.map((p) => (
                        <div className="news-item" key={p.href}>
                            <div className="news-date">{p.date}</div>
                            <div className="news-body">
                                <a href={p.href} {...ext}>{p.title}</a>: {p.blurb} <span className="area-badge">{p.cat}</span>
                            </div>
                        </div>
                    ))}
                </section>

                <section id="contact">
                    <SecHead>{t.contact}</SecHead>
                    <div className="row"><span className="lead">{t.c.email}</span><span className="grow"><a href="mailto:exon.indiv@gmail.com">exon.indiv@gmail.com</a></span></div>
                    <div className="row"><span className="lead">{t.c.github}</span><span className="grow"><a href="https://github.com/sihyeokpark" {...ext}>sihyeokpark</a></span></div>
                    <div className="row"><span className="lead">{t.c.blog}</span><span className="grow"><a href="https://blog.exon.kr/" {...ext}>blog.exon.kr</a></span></div>
                    <div className="row"><span className="lead">{t.c.insta}</span><span className="grow"><a href="https://www.instagram.com/exon001/" {...ext}>@exon001</a></span></div>
                </section>
            </main>

            <footer className="sitefoot">© {new Date().getFullYear()} Sihyeok Park · EXON</footer>

            {egg && (
                <div className="egg" onClick={() => setEgg(false)}>
                    <div className="egg-card" onClick={(e) => e.stopPropagation()}>
                        <span className="egg-tag">{'// unlocked'}</span>
                        <h2>{t.egg.h}</h2>
                        <p>{t.egg.p}</p>
                        <div className="egg-links">
                            <a className="chip" href="https://github.com/sihyeokpark" {...ext}>GitHub →</a>
                            <button className="chip" onClick={() => setEgg(false)}>{t.egg.close}</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default App
