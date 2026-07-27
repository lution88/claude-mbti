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
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-8 text-center">
      <div className="flex gap-3">
        {orderedLetters.map((letter, i) => (
          <span
            key={i}
            className="flex h-14 w-14 items-center justify-center border border-ink text-2xl font-bold text-ink opacity-0"
            style={{ animation: 'fadeIn 400ms ease-out forwards', animationDelay: `${i * 200}ms` }}
          >
            {letter}
          </span>
        ))}
      </div>
      <p className="text-sm text-ink-soft">나의 유형을 분석하고 있어요...</p>
    </div>
  )
}

export default function Test() {
  const location = useLocation()
  const navigate = useNavigate()
  const { answers, currentIndex, selectOption, advance, goPrev, reset } = useTestStore()

  const started = Boolean((location.state as TestLocationState | null)?.started)
  const [isAdvancing, setIsAdvancing] = useState(false)

  useEffect(() => {
    if (!started) {
      navigate('/', { replace: true, state: { bannerReset: true } })
    }
  }, [started, navigate])

  if (!started) return null

  const answeredCount = answers.filter((a) => a !== undefined).length
  const isCalculating = currentIndex >= questions.length

  const handleSelect = (value: AxisLetter) => {
    if (isAdvancing) return
    selectOption(value)
    setIsAdvancing(true)
    window.setTimeout(() => {
      advance()
      setIsAdvancing(false)
    }, 150)
  }

  const handlePrev = () => {
    if (currentIndex === 0 || isAdvancing) return
    goPrev()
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

  return (
    <div className="flex flex-1 flex-col">
      <ProgressBar current={answeredCount} total={questions.length} />

      <div className="flex items-center justify-between px-6 pt-5">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`text-sm font-bold transition-opacity ${
            currentIndex === 0 ? 'opacity-20' : 'text-ink-soft hover:text-ink'
          }`}
        >
          ← 이전
        </button>
        <span className="font-serif text-sm font-bold text-ink-soft">
          {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
        </span>
      </div>

      <div key={currentIndex} className="anim-fade-in flex flex-1 flex-col justify-center gap-10 px-6 py-10">
        <p className="font-serif text-2xl font-bold leading-snug text-ink">{question.text}</p>

        <div className="flex flex-col">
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
