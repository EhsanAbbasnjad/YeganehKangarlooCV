import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import portrait from './assets/yeganeh.jpg'
import { contact, content, software } from './content'
import type { Language } from './content'
import { useResumeMotion } from './motion'

type Entry = {
  title: string
  context?: string
  subtitle?: string
  description?: string
  date?: string
}

const navigation = ['profile', 'experience', 'projects', 'education', 'skills'] as const
const languages = { en: 'English', fa: 'فارسی' }

function Rule() {
  return <div className="rule" data-rule aria-hidden="true" />
}

function Thread() {
  return (
    <div className="thread" aria-hidden="true">
      <Rule />
      <svg viewBox="0 0 222 46" fill="none">
        <path
          data-thread
          pathLength="1"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
          d="M0 23C48 23 62 42 100 25C143 6 112 -6 99 16C84 43 139 42 158 26"
        />
        <path
          data-needle
          fill="currentColor"
          fillRule="evenodd"
          d="M156 24.7C152 26 153 30 157.5 28.6L169 24.3L222 5L168 20.7ZM157 25.6C154.6 26.4 155.2 28.2 157.6 27.4L166.1 23.7Q167 23 165.5 23Z"
        />
      </svg>
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="resume-section" id={id} aria-labelledby={`${id}-title`}>
      <Rule />
      <div className="section-layout">
        <h2 className="section-title" id={`${id}-title`} data-reveal>{title}</h2>
        <div className="section-content">{children}</div>
      </div>
    </section>
  )
}

function Entries({ items }: { items: Entry[] }) {
  return (
    <ul>
      {items.map(({ title, context, subtitle, description, date }) => (
        <li className="entry" key={title} data-reveal>
          <div className="entry-heading">
            <h3 className="entry-title">
              {title}{context && <> <span className="entry-context">({context})</span></>}
            </h3>
            {subtitle && <p className="entry-subtitle">{subtitle}</p>}
            {date && <span className="entry-date">{date}</span>}
          </div>
          {description && <p className="entry-description prose">{description}</p>}
        </li>
      ))}
    </ul>
  )
}

function Details({ items, english = false }: { items: string[]; english?: boolean }) {
  return (
    <ul className="details prose">
      {items.map((item) => (
        <li key={item} data-reveal>{english ? <bdi dir="ltr" lang="en">{item}</bdi> : item}</li>
      ))}
    </ul>
  )
}

export function App() {
  const [language, setLanguage] = useState<Language>('en')
  const sheet = useRef<HTMLDivElement>(null)
  const cv = content[language]
  const direction = language === 'fa' ? 'rtl' : 'ltr'

  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = direction
    document.title = `${cv.name} | ${cv.role}`
  }, [language, direction, cv.name, cv.role])

  useResumeMotion(sheet, language)

  return (
    <div className="sheet" ref={sheet} id="top">
      <a className="skip-link" href="#resume">{cv.skip}</a>
      <header className="masthead">
        <div className="toolbar">
          <a className="monogram" href="#top" dir="ltr" aria-label={cv.name} data-reveal>YK</a>
          <nav className="navigation" aria-label={cv.navigation}>
            {navigation.map((id) => <a href={`#${id}`} key={id} data-reveal>{cv.titles[id]}</a>)}
          </nav>
          <div className="language-switch" role="group" aria-label={cv.language} dir="ltr" data-reveal>
            {(['en', 'fa'] as const).map((option) => (
              <button
                type="button"
                aria-label={languages[option]}
                aria-pressed={option === language}
                lang={option}
                key={option}
                onClick={() => setLanguage(option)}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <Rule />
      </header>

      <main id="resume" tabIndex={-1}>
        <header className="hero">
          <figure className="portrait" data-portrait>
            <img src={portrait} alt={cv.name} width="1168" height="1524" />
          </figure>
          <div className="hero-copy">
            <div className="role"><p data-role>{cv.role}</p><Thread /></div>
            <h1><span data-name>{cv.name}</span></h1>
          </div>
          <address className="contact">
            <ul>
              <li data-reveal><a href={`mailto:${contact.email}`}><Mail aria-hidden="true" /><bdi dir="ltr">{contact.email}</bdi></a></li>
              <li data-reveal><a href={`tel:${contact.phone}`}><Phone aria-hidden="true" /><bdi dir="ltr">{contact.phoneLabel}</bdi></a></li>
              <li data-reveal><MapPin aria-hidden="true" /><span>{cv.location}</span></li>
            </ul>
          </address>
        </header>

        <Section id="profile" title={cv.titles.profile}><p className="prose" data-reveal>{cv.profile}</p></Section>
        <Section id="experience" title={cv.titles.experience}><Entries items={cv.experience} /></Section>
        <Section id="projects" title={cv.titles.projects}><Entries items={cv.projects} /></Section>
        <Section id="education" title={cv.titles.education}><Entries items={cv.education} /></Section>
        <Section id="skills" title={cv.titles.skills}>
          <div className="detail-lists">
            <div className="detail-group">
              <h3 data-reveal>{cv.design}</h3>
              <Details items={cv.skills} />
            </div>
            <div className="detail-group">
              <h3 data-reveal>{cv.software}</h3>
              <Details items={software} english />
            </div>
          </div>
        </Section>
        <div className="paired-sections">
          <Section id="courses" title={cv.titles.courses}><Details items={cv.courses} /></Section>
          <Section id="languages" title={cv.titles.languages}><Details items={cv.languages} /></Section>
        </div>
        <Section id="strengths" title={cv.titles.strengths}><Details items={cv.strengths} /></Section>
      </main>
    </div>
  )
}
