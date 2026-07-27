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
        <div className="flex items-center justify-between gap-3 bg-gray-100 px-5 py-3 text-sm text-gray-600">
          <span>진행 중이던 테스트가 초기화되었습니다</span>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="배너 닫기"
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
        <div className="mb-10 text-2xl font-extrabold tracking-tight text-brand-600">퀵MBTI</div>

        <h1 className="text-[26px] font-bold leading-snug text-gray-900">
          12개 질문으로 알아보는
          <br />
          나의 MBTI
        </h1>
        <p className="mt-3 text-base text-gray-500">3분이면 충분해요</p>

        <button
          type="button"
          onClick={handleStart}
          className="mt-12 h-[52px] w-[90%] rounded-full bg-brand-500 text-base font-bold text-white transition-transform duration-150 hover:bg-brand-600 active:scale-[0.97] md:hover:scale-[1.02]"
        >
          테스트 시작하기
        </button>

        <button
          type="button"
          onClick={() => navigate('/stats')}
          className="mt-4 text-sm text-gray-400 hover:text-brand-500 hover:underline underline-offset-2"
        >
          지금까지의 통계 보기
        </button>
      </div>

      <p className="pb-8 text-center text-xs text-gray-300">로그인 없이 바로 시작</p>
    </div>
  )
}
