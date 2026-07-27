import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { mbtiTypes } from '../data/mbtiTypes'
import { useTestStore } from '../store/testStore'
import { createResultImageBlob, supportsDownloadAttribute } from '../lib/resultImage'
import Toast from '../components/Toast'

type SaveState = 'idle' | 'saving' | 'saved'

export default function Result() {
  const { type } = useParams<{ type: string }>()
  const navigate = useNavigate()
  const reset = useTestStore((s) => s.reset)

  const mbtiType = type ? mbtiTypes[type.toUpperCase()] : undefined

  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [fallbackImageUrl, setFallbackImageUrl] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  if (!mbtiType) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-lg font-bold text-ink">존재하지 않는 유형이에요</p>
        <Link to="/" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          처음으로 돌아가기
        </Link>
      </div>
    )
  }

  const shareUrl = `${window.location.origin}${import.meta.env.BASE_URL}#/result/${mbtiType.code.toLowerCase()}`
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const showToast = (message: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(null), 2500)
  }

  const handleRestart = () => {
    reset()
    navigate('/test', { state: { started: true } })
  }

  const handleSaveImage = async () => {
    if (saveState === 'saving') return
    setSaveError(null)
    setSaveState('saving')
    try {
      const [blob] = await Promise.all([
        createResultImageBlob({
          code: mbtiType.code,
          nickname: mbtiType.nickname,
          strengths: mbtiType.strengths,
          origin: window.location.origin,
        }),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ])

      const url = URL.createObjectURL(blob)

      if (supportsDownloadAttribute()) {
        const link = document.createElement('a')
        link.href = url
        link.download = `quickmbti-${mbtiType.code.toLowerCase()}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
        setSaveState('saved')
        setTimeout(() => setSaveState('idle'), 2000)
      } else {
        setFallbackImageUrl(url)
        setSaveState('idle')
      }
    } catch (error) {
      console.error('[result-image] failed to generate', error)
      setSaveError('이미지 생성에 실패했어요. 다시 시도해주세요')
      setSaveState('idle')
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      showToast('링크가 복사되었습니다')
    } catch (error) {
      console.error('[share] failed to copy link', error)
      showToast('링크 복사에 실패했어요')
    }
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `퀵MBTI - ${mbtiType.code} ${mbtiType.nickname}`,
        text: `나의 MBTI는 ${mbtiType.code} ${mbtiType.nickname}! 너도 3분 만에 확인해봐`,
        url: shareUrl,
      })
    } catch {
      // 사용자가 공유를 취소한 경우 등은 조용히 무시
    }
  }

  return (
    <div className="relative flex flex-1 flex-col pb-28">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <button
          type="button"
          onClick={handleRestart}
          className="text-sm font-bold text-ink-soft underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink"
        >
          다시하기
        </button>
        <button
          type="button"
          onClick={() => navigate(`/stats?highlight=${mbtiType.code}`)}
          className="text-sm font-bold text-ink-soft underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink"
        >
          통계 보기
        </button>
      </div>

      <div className="anim-fade-in flex flex-col items-center px-6 pb-10 pt-12 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-ink-soft">Result</p>
        <h1 className="mt-4 font-serif text-7xl font-black tracking-tight text-ink">{mbtiType.code}</h1>
        <p className="mt-4 text-xl font-bold text-ink">
          <span aria-hidden="true">{mbtiType.emoji}</span> {mbtiType.nickname}
        </p>
      </div>

      <section className="border-t border-line px-6 pt-8">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">이런 사람이에요</h2>
        <p className="text-[15px] leading-relaxed text-ink">{mbtiType.description}</p>
      </section>

      <section className="border-t border-line px-6 pt-8 mt-8">
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">강점</h2>
        <ul className="flex flex-col gap-3">
          {mbtiType.strengths.map((item, i) => (
            <li key={item} className="flex items-baseline gap-3 text-[15px] text-ink">
              <span className="font-serif text-sm font-bold text-ink-soft" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line px-6 pt-8 mt-8">
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">이런 점은 주의해요</h2>
        <ul className="flex flex-col gap-3">
          {mbtiType.weaknesses.map((item) => (
            <li key={item} className="flex items-baseline gap-3 text-[15px] text-ink">
              <span className="text-ink-soft" aria-hidden="true">—</span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line px-6 pt-8 mt-8 pb-4">
        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">어울리는 직업</h2>
        <div className="flex flex-wrap gap-2">
          {mbtiType.recommendedJobs.map((job) => (
            <span key={job} className="border border-ink px-3 py-1.5 text-sm font-medium text-ink">
              {job}
            </span>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 mt-auto border-t border-ink bg-paper px-5 py-4">
        {saveError && <p className="mb-2 text-center text-xs text-ink-soft">{saveError}</p>}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSaveImage}
            disabled={saveState === 'saving'}
            className="flex flex-1 items-center justify-center gap-1 bg-ink py-3 text-sm font-bold text-paper transition-colors duration-150 hover:bg-accent hover:text-ink disabled:opacity-70"
          >
            {saveState === 'saving' ? '저장 중…' : saveState === 'saved' ? '저장 완료' : '이미지 저장'}
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex flex-1 items-center justify-center gap-1 border border-ink py-3 text-sm font-bold text-ink transition-colors duration-150 hover:bg-ink hover:text-paper"
          >
            링크 복사
          </button>
          {canShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex flex-1 items-center justify-center gap-1 border border-ink py-3 text-sm font-bold text-ink transition-colors duration-150 hover:bg-ink hover:text-paper"
            >
              공유하기
            </button>
          )}
        </div>
      </div>

      <Toast message={toast} />

      {fallbackImageUrl && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-ink/90 p-6">
          <img src={fallbackImageUrl} alt={`${mbtiType.code} 결과 카드`} className="w-full max-w-sm" />
          <p className="text-sm text-paper">이미지를 길게 눌러 저장하세요</p>
          <button
            type="button"
            onClick={() => setFallbackImageUrl(null)}
            className="bg-paper px-5 py-2 text-sm font-bold text-ink"
          >
            닫기
          </button>
        </div>
      )}
    </div>
  )
}
