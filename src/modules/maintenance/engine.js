/**
 * AUTO3D — maintenance scenario engine (pure logic).
 * State machine: idle -> diagnosing -> in_progress -> validating -> done
 */

export function createSession(scenario) {
  return {
    scenario,
    state: 'idle',
    diagnosisChoice: null,
    diagnosisCorrect: null,
    currentStep: 0,
    completedSteps: [],
    errors: [],
    score: 0,
    startedAt: null,
    finishedAt: null,
    hintsUsed: 0,
  }
}

export function startDiagnosis(session) {
  return { ...session, state: 'diagnosing', startedAt: Date.now() }
}

export function submitDiagnosis(session, choiceIndex) {
  const correct = session.scenario.diagnosis.correct === choiceIndex
  const delta = correct ? 20 : -5
  return {
    ...session,
    diagnosisChoice: choiceIndex,
    diagnosisCorrect: correct,
    score: session.score + delta,
    state: 'in_progress',
    errors: correct
      ? session.errors
      : [...session.errors, { type: 'diagnosis', message: 'Diagnostic incorrect.' }],
  }
}

export function currentStepData(session) {
  return session.scenario.steps[session.currentStep] ?? null
}

export function attemptStep(session, { action, target, tool }) {
  const step = currentStepData(session)
  if (!step) return { session, ok: false, message: 'Aucune étape en cours.', delta: 0 }
  if (step.action !== action || step.target !== target) {
    const err = { type: 'wrong_target', message: step.hint ?? 'Mauvaise cible.' }
    return {
      session: { ...session, errors: [...session.errors, err], score: session.score - 2 },
      ok: false,
      message: err.message,
      delta: -2,
    }
  }
  if (step.tool && tool && step.tool !== tool) {
    const err = { type: 'wrong_tool', message: `Outil incorrect. Utilisez : ${step.tool}` }
    return {
      session: { ...session, errors: [...session.errors, err], score: session.score - 1 },
      ok: false,
      message: err.message,
      delta: -1,
    }
  }
  // order check: if step has implicit requires_removed, ensure done
  const delta = step.points ?? 10
  const next = session.currentStep + 1
  const done = next >= session.scenario.steps.length
  return {
    session: {
      ...session,
      currentStep: next,
      completedSteps: [...session.completedSteps, step.id],
      score: session.score + delta,
      state: done ? 'validating' : 'in_progress',
    },
    ok: true,
    message: 'Étape validée.',
    delta,
  }
}

export function useHint(session) {
  return {
    ...session,
    hintsUsed: session.hintsUsed + 1,
    score: session.score - 3,
  }
}

export function finish(session) {
  const timeBonus = session.startedAt
    ? Math.max(0, 60 - Math.round((Date.now() - session.startedAt) / 1000))
    : 0
  const finalScore = session.score + timeBonus
  return {
    ...session,
    state: 'done',
    finishedAt: Date.now(),
    score: finalScore,
    timeBonus,
  }
}

export function scoreSummary(session) {
  return {
    score: session.score,
    errors: session.errors.length,
    hints: session.hintsUsed,
    completed: session.completedSteps.length,
    total: session.scenario.steps.length,
  }
}

export default { createSession, startDiagnosis, submitDiagnosis, currentStepData, attemptStep, useHint, finish, scoreSummary }
