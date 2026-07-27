import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTestStore } from '../store/testStore'

interface LandingLocationState {
  bannerReset?: boolean
}

export default function Landing() {
  const location = useLocation()
  const navigate = useNavigate()
  const reset = useTestStore((s) => s.reset)

  const state = location.state as LandingLocationState | null
  const [showBanner, setShowBanner] = useState(Boolean(state?.bannerReset))

  const dismissBanner = () => {
    setShowBanner(false)
    // 히스토리 state에도 반영해, 뒤로/앞으로 가기로 같은 엔트리에 돌아왔을 때 배너가 되살아나지 않게 한다.
    navigate('.', { replace: true, state: {} })
  }

  useEffect(() => {
    if (!showBanner) return
    const timer = setTimeout(dismissBanner, 5000)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showBanner])

  const handleStart = () => {
    reset()
    navigate('/test', { state: { started: true } })
  }

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      {showBanner && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-3 text-sm text-ink-soft">
          <span>진행 중이던 테스트가 초기화되었습니다</span>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="배너 닫기"
            className="text-ink-soft transition-colors hover:text-ink"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
        <div className="mb-12 border-b border-ink pb-3 text-sm font-bold uppercase tracking-[0.3em] text-ink">
          퀵MBTI
        </div>

        <h1 className="font-serif text-[34px] font-black leading-[1.25] tracking-tight text-ink">
          12개 질문으로
          <br />
          알아보는
          <br />
          나의 MBTI
        </h1>
        <p className="mt-5 text-base text-ink-soft">
          <span className="box-decoration-clone bg-accent px-1 font-bold text-ink">3분</span>이면 충분해요
        </p>

        <button
          type="button"
          onClick={handleStart}
          className="mt-14 flex h-14 w-[90%] items-center justify-center gap-2 bg-ink text-base font-bold text-paper transition-colors duration-150 hover:bg-accent hover:text-ink"
        >
          테스트 시작하기
          <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/stats')}
          className="mt-5 text-sm text-ink-soft underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          지금까지의 통계 보기
        </button>
      </div>

      <p className="pb-8 text-center text-xs uppercase tracking-widest text-ink-soft">로그인 없이 바로 시작</p>
    </div>
  )
}
