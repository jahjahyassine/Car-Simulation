import { describe, it, expect } from 'vitest'
import scenariosData from '../../data/scenarios'
import * as engine from './engine'

const sc = scenariosData[0]

describe('maintenance engine', () => {
  it('creates session in idle', () => {
    const s = engine.createSession(sc)
    expect(s.state).toBe('idle')
    expect(s.score).toBe(0)
  })

  it('diagnosis correct gives points', () => {
    let s = engine.createSession(sc)
    s = engine.startDiagnosis(s)
    s = engine.submitDiagnosis(s, sc.diagnosis.correct)
    expect(s.diagnosisCorrect).toBe(true)
    expect(s.state).toBe('in_progress')
    expect(s.score).toBeGreaterThan(0)
  })

  it('diagnosis wrong gives penalty', () => {
    let s = engine.createSession(sc)
    s = engine.startDiagnosis(s)
    const wrong = (sc.diagnosis.correct + 1) % sc.diagnosis.choices.length
    s = engine.submitDiagnosis(s, wrong)
    expect(s.diagnosisCorrect).toBe(false)
    expect(s.score).toBeLessThan(0)
  })

  it('attemptStep validates correct action/target', () => {
    let s = engine.createSession(sc)
    s = engine.startDiagnosis(s)
    s = engine.submitDiagnosis(s, sc.diagnosis.correct)
    const step = engine.currentStepData(s)
    const res = engine.attemptStep(s, { action: step.action, target: step.target, tool: step.tool })
    expect(res.ok).toBe(true)
    expect(res.session.currentStep).toBe(1)
  })

  it('attemptStep rejects wrong target', () => {
    let s = engine.createSession(sc)
    s = engine.startDiagnosis(s)
    s = engine.submitDiagnosis(s, sc.diagnosis.correct)
    const res = engine.attemptStep(s, { action: 'remove', target: 'nope', tool: 'wrench_lug' })
    expect(res.ok).toBe(false)
  })

  it('finish adds time bonus', () => {
    let s = engine.createSession(sc)
    s = engine.startDiagnosis(s)
    s = engine.submitDiagnosis(s, sc.diagnosis.correct)
    // complete all steps
    while (engine.currentStepData(s)) {
      const step = engine.currentStepData(s)
      const res = engine.attemptStep(s, { action: step.action, target: step.target, tool: step.tool })
      s = res.session
    }
    const done = engine.finish(s)
    expect(done.state).toBe('done')
    expect(typeof done.timeBonus).toBe('number')
  })

  it('useHint reduces score', () => {
    let s = engine.createSession(sc)
    s = engine.startDiagnosis(s)
    s = engine.submitDiagnosis(s, sc.diagnosis.correct)
    const before = s.score
    s = engine.useHint(s)
    expect(s.score).toBe(before - 3)
    expect(s.hintsUsed).toBe(1)
  })
})
