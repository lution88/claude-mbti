import { questions, type Axis, type AxisLetter } from '../data/questions'

const AXIS_PAIRS: Record<Axis, [AxisLetter, AxisLetter]> = {
  EI: ['E', 'I'],
  SN: ['S', 'N'],
  TF: ['T', 'F'],
  JP: ['J', 'P'],
}

export function computeAxisLetters(answers: (AxisLetter | undefined)[]): Record<Axis, AxisLetter | undefined> {
  const groups: Record<Axis, AxisLetter[]> = { EI: [], SN: [], TF: [], JP: [] }

  questions.forEach((question, index) => {
    const answer = answers[index]
    if (answer) groups[question.axis].push(answer)
  })

  const resolve = (axis: Axis): AxisLetter | undefined => {
    const letters = groups[axis]
    if (letters.length < 2) return undefined
    const [a, b] = AXIS_PAIRS[axis]
    const countA = letters.filter((letter) => letter === a).length
    return countA >= 2 ? a : b
  }

  return {
    EI: resolve('EI'),
    SN: resolve('SN'),
    TF: resolve('TF'),
    JP: resolve('JP'),
  }
}

export function computeMbtiCode(answers: (AxisLetter | undefined)[]): string | null {
  const letters = computeAxisLetters(answers)
  if (!letters.EI || !letters.SN || !letters.TF || !letters.JP) return null
  return `${letters.EI}${letters.SN}${letters.TF}${letters.JP}`
}
