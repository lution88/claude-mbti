import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { questions, type AxisLetter } from '../data/questions'
import { useTestStore } from '../store/testStore'
import { computeAxisLetters, computeMbtiCode } from '../lib/scoring'
import { reportResult } from '../lib/statsApi'
import ProgressBar from '../components/ProgressBar'
import OptionCard from '../components/OptionCard'

interface TestLocationState {
  started?: boolean
}

type Direction = 1 | -1

function CalculatingScreen({
  answers,
  onDone,
}: {
  answers: (AxisLetter | undefined)[]
  onDone: (code: string) => void
}) {
  const letters = computeAxisLetters(answers)
  const orderedLetters = [letters.EI, letters.SN, letters.TF, letters.JP]

  useEffect(() => {
    const code = computeMbtiCode(answers)
    if (!code) return
    const timer = setTimeout(() => onDone(code), 1500)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
      <div className="flex gap-3">
        {orderedLetters.map((letter, i) => (
          <span
            key={i}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-2xl font-extrabold text-brand-600 opacity-0"
            style={{ animation: 'fadeIn 400ms ease-out forwards', animationDelay: `${i * 200}ms` }}
          >
            {letter}
          </span>
        ))}
      </div>
      <p className="text-sm text-gray-400">나의 유형을 분석하고 있어요...</p>
    </div>
  )
}

export default function Test() {
  const location = useLocation()
  const navigate = useNavigate()
  const { answers, currentIndex, selectOption, advance, goPrev, reset } = useTestStore()

  const started = Boolean((location.state as TestLocationState | null)?.started)

  const [isExiting, setIsExiting] = useState(false)
  const [direction, setDirection] = useState<Direction>(1)

  useEffect(() => {
    if (!started) {
      navigate('/', { replace: true, state: { bannerReset: true } })
    }
  }, [started, navigate])

  if (!started) return null

  const answeredCount = answers.filter((a) => a !== undefined).length
  const isCalculating = currentIndex >= questions.length

  const handleSelect = (value: AxisLetter) => {
    if (isExiting) return
    selectOption(value)
    setDirection(1)
    setIsExiting(true)
    window.setTimeout(() => {
      advance()
      setIsExiting(false)
    }, 130)
  }

  const handlePrev = () => {
    if (currentIndex === 0 || isExiting) return
    setDirection(-1)
    setIsExiting(true)
    window.setTimeout(() => {
      goPrev()
      setIsExiting(false)
    }, 130)
  }

  const handleCalculationDone = async (code: string) => {
    await reportResult(code)
    reset()
    navigate(`/result/${code.toLowerCase()}`, { replace: true, state: { justCompleted: true } })
  }

  if (isCalculating) {
    return <CalculatingScreen answers={answers} onDone={handleCalculationDone} />
  }

  const question = questions[currentIndex]
  const animClass = isExiting
    ? direction === 1
      ? 'anim-exit-left'
      : 'anim-exit-right'
    : direction === 1
      ? 'anim-enter-right'
      : 'anim-enter-left'

  return (
    <div className="flex flex-1 flex-col">
      <ProgressBar current={answeredCount} total={questions.length} />

      <div className="flex items-center justify-between px-5 pt-4">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`text-sm font-medium transition-opacity ${
            currentIndex === 0 ? 'opacity-30' : 'text-gray-500 hover:text-brand-500'
          }`}
        >
          ← 이전
        </button>
        <span className="text-sm text-gray-400">
          질문 {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <div key={currentIndex} className={`flex flex-1 flex-col justify-center gap-8 px-6 py-10 ${animClass}`}>
        <p className="text-center text-[21px] font-bold leading-snug text-gray-900">{question.text}</p>

        <div className="flex flex-col gap-3">
          <OptionCard
            text={question.optionA.text}
            selected={answers[currentIndex] === question.optionA.value}
            onClick={() => handleSelect(question.optionA.value)}
          />
          <OptionCard
            text={question.optionB.text}
            selected={answers[currentIndex] === question.optionB.value}
            onClick={() => handleSelect(question.optionB.value)}
          />
        </div>
      </div>
    </div>
  )
}
