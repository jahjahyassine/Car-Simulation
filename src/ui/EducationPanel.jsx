import { useEffect, useState } from 'react'
import { BookOpen, Play, CheckCircle2, XCircle, Box } from 'lucide-react'
import { PartLab } from './PartLab'
import toursData from '../data/tours.json'

import quizzesData from '../data/quizzes.json'
import { PARTS } from '../modules/assembly'
import { useAssemblyStore } from '../state/useAssemblyStore'
import { useAppStore } from '../store/useAppStore'

const TOURS = toursData.tours
const QUIZZES = quizzesData.quizzes

export function EducationPanel() {
  const showAnnotations = useAssemblyStore((s) => s.showAnnotations)
  const setShowAnnotations = useAssemblyStore((s) => s.setShowAnnotations)
  const requestCamera = useAppStore((s) => s.requestCamera)
  const focusComponent = useAppStore((s) => s.focusComponent)

  const [tab, setTab] = useState('annotations')
  const [labPartId, setLabPartId] = useState(PARTS?.[0]?.id ?? '')
  const [tourId, setTourId] = useState(TOURS[0]?.id ?? '')
  const [tourStep, setTourStep] = useState(0)
  const [quizId, setQuizId] = useState(QUIZZES[0]?.id ?? '')
  const [answers, setAnswers] = useState({})
  const [score, setScore] = useState(null)

  const tour = TOURS.find((t) => t.id === tourId)
  const quiz = QUIZZES.find((q) => q.id === quizId)

  useEffect(() => {
    setTourStep(0)
    setAnswers({})
    setScore(null)
  }, [tourId, quizId])

  // Apply tour step
  useEffect(() => {
    if (tab !== 'tour' || !tour) return
    const step = tour.steps[tourStep]
    if (!step) return
    if (step.camera) requestCamera(step.camera)
    if (step.partId) focusComponent(step.partId)
  }, [tab, tour, tourStep, requestCamera, focusComponent])

  const nextTour = () => {
    if (!tour) return
    setTourStep((i) => Math.min(i + 1, tour.steps.length - 1))
  }
  const prevTour = () => setTourStep((i) => Math.max(i - 1, 0))

  const answerQuestion = (qid, choiceIndex) => {
    setAnswers((prev) => ({ ...prev, [qid]: choiceIndex }))
  }

  const submitQuiz = () => {
    if (!quiz) return
    let s = 0
    for (const q of quiz.questions) {
      if (answers[q.id] === q.correct) s += 1
    }
    setScore({ correct: s, total: quiz.questions.length })
    try {
      localStorage.setItem('auto3d-quiz-' + quiz.id, JSON.stringify({ score: s, total: quiz.questions.length, date: Date.now() }))
    } catch (e) {}
  }

  return (
    <div className="disassembly-panel">
      <div className="panel-content">
        <span className="overline">Module éducatif</span>
        <h3>Apprendre</h3>

        <div className="explorer-tabs" role="tablist">
          <button type="button" className={`explorer-tab ${tab === 'annotations' ? 'is-active' : ''}`} onClick={() => setTab('annotations')}>
            Annotations
          </button>
          <button type="button" className={`explorer-tab ${tab === 'tour' ? 'is-active' : ''}`} onClick={() => setTab('tour')}>
            Visite guidée
          </button>
          <button type="button" className={`explorer-tab ${tab === 'quiz' ? 'is-active' : ''}`} onClick={() => setTab('quiz')}>
            Quiz
          </button>
          <button type="button" className={`explorer-tab ${tab === 'lab' ? 'is-active' : ''}`} onClick={() => setTab('lab')}>
            Lab
          </button>
        </div>

        {tab === 'annotations' ? (
          <section className="config-section">
            <p className="subtle-note">Affiche des étiquettes 3D ancrées aux pièces.</p>
            <button
              type="button"
              className={`primary-button compact-button ${showAnnotations ? 'is-active' : ''}`}
              onClick={() => setShowAnnotations(!showAnnotations)}
            >
              <BookOpen size={15} /> {showAnnotations ? 'Masquer' : 'Afficher'} les annotations
            </button>
          </section>
        ) : null}

        {tab === 'tour' ? (
          <section className="config-section">
            <select value={tourId} onChange={(e) => setTourId(e.target.value)} className="disassembly-select">
              {TOURS.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
            {tour ? (
              <>
                <div className="tour-step">
                  <strong>{tour.steps[tourStep]?.title}</strong>
                  <p>{tour.steps[tourStep]?.text}</p>
                </div>
                <div className="disassembly-actions">
                  <button type="button" className="secondary-button compact-button" onClick={prevTour} disabled={tourStep === 0}>
                    Précédent
                  </button>
                  <button type="button" className="primary-button compact-button" onClick={nextTour} disabled={tourStep >= tour.steps.length - 1}>
                    <Play size={14} /> Suivant
                  </button>
                  <span className="timeline-progress">{tourStep + 1} / {tour.steps.length}</span>
                </div>
              </>
            ) : null}
          </section>
        ) : null}

        {tab === 'lab' ? (
          <section className="config-section">
            <SectionTitle>Pièce isolée</SectionTitle>
            <select value={labPartId} onChange={(e) => setLabPartId(e.target.value)} className="disassembly-select">
              {PARTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <PartLab partId={labPartId} />
            <p className="subtle-note">Turntable automatique. Orbit manuel avec la souris.</p>
          </section>
        ) : null}

        {tab === 'quiz' ? (
          <section className="config-section">
            <select value={quizId} onChange={(e) => setQuizId(e.target.value)} className="disassembly-select">
              {QUIZZES.map((q) => (
                <option key={q.id} value={q.id}>{q.title}</option>
              ))}
            </select>
            {quiz ? (
              <>
                {quiz.questions.map((q) => (
                  <div key={q.id} className="quiz-question">
                    <p><strong>{q.question}</strong></p>
                    {q.choices.map((c, i) => {
                      const chosen = answers[q.id] === i
                      const isCorrect = score && i === q.correct
                      const isWrong = score && chosen && i !== q.correct
                      return (
                        <button
                          key={i}
                          type="button"
                          className={`quiz-choice ${chosen ? 'is-chosen' : ''} ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                          onClick={() => !score && answerQuestion(q.id, i)}
                          disabled={!!score}
                        >
                          {c}
                          {score && i === q.correct ? <CheckCircle2 size={14} /> : null}
                          {score && chosen && i !== q.correct ? <XCircle size={14} /> : null}
                        </button>
                      )
                    })}
                    {score ? <p className="subtle-note">{q.explanation}</p> : null}
                  </div>
                ))}
                {!score ? (
                  <button type="button" className="primary-button compact-button" onClick={submitQuiz} disabled={Object.keys(answers).length < quiz.questions.length}>
                    Valider
                  </button>
                ) : (
                  <p className="quiz-score">
                    Score : {score.correct} / {score.total}
                  </p>
                )}
              </>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}
