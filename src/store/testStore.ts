import { create } from 'zustand'
import { questions, type AxisLetter } from '../data/questions'

interface TestState {
  answers: (AxisLetter | undefined)[]
  currentIndex: number
  selectOption: (value: AxisLetter) => void
  advance: () => void
  goPrev: () => void
  reset: () => void
}

const emptyAnswers = () => Array<AxisLetter | undefined>(questions.length).fill(undefined)

export const useTestStore = create<TestState>((set, get) => ({
  answers: emptyAnswers(),
  currentIndex: 0,
  selectOption: (value) => {
    const { currentIndex, answers } = get()
    const next = [...answers]
    next[currentIndex] = value
    set({ answers: next })
  },
  advance: () => set((state) => ({ currentIndex: Math.min(questions.length, state.currentIndex + 1) })),
  goPrev: () => set((state) => ({ currentIndex: Math.max(0, state.currentIndex - 1) })),
  reset: () => set({ answers: emptyAnswers(), currentIndex: 0 }),
}))
