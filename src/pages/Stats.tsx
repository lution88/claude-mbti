import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchStats, type StatsResponse } from '../lib/statsApi'
import { mbtiTypes } from '../data/mbtiTypes'

type LoadState = 'loading' | 'error' | 'ready'

export default function Stats() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const highlight = searchParams.get('highlight')?.toUpperCase() ?? null

  const [state, setState] = useState<LoadState>('loading')
  const [data, setData] = useState<StatsResponse | null>(null)
  const [animated, setAnimated] = useState(false)
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null)

  const load = async () => {
    setState('loading')
    setAnimated(false)
    try {
      const result = await fetchStats()
      setData(result)
      setState('ready')
      requestAnimationFrame(() => requestAnimationFrame(() => setAnimated(true)))
    } catch (error) {
      console.error('[stats] failed to load', error)
      setState('error')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const highlightStat = data?.types.find((t) => t.code === highlight)

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm font-bold text-ink-soft underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink"
        >
          ← 뒤로가기
        </button>
        <h1 className="font-serif text-base font-black text-ink">전체 통계</h1>
      </div>

      {state === 'loading' && (
        <div className="flex flex-col gap-3 px-6 py-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-6 w-full animate-pulse bg-line" />
          ))}
        </div>
      )}

      {state === 'error' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-ink-soft">통계를 불러오지 못했어요</p>
          <button
            type="button"
            onClick={load}
            className="bg-ink px-5 py-2 text-sm font-bold text-paper transition-colors duration-150 hover:bg-accent hover:text-ink"
          >
            다시 시도
          </button>
        </div>
      )}

      {state === 'ready' && data && data.total === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-ink-soft">아직 통계가 충분하지 않아요. 첫 번째 참여자가 되어보세요!</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="bg-ink px-5 py-2 text-sm font-bold text-paper transition-colors duration-150 hover:bg-accent hover:text-ink"
          >
            테스트 시작하기
          </button>
        </div>
      )}

      {state === 'ready' && data && data.total > 0 && (
        <div className="anim-fade-in flex flex-1 flex-col px-6 pb-10 pt-8">
          <p className="font-serif text-5xl font-black tracking-tight text-ink">
            {data.total.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-ink-soft">명이 지금까지 테스트했어요</p>

          {highlightStat && (
            <p className="mt-6 text-sm font-bold text-ink">
              당신의 유형(
              <span className="box-decoration-clone bg-accent px-1">{highlightStat.code}</span>)은 전체의{' '}
              {highlightStat.percentage.toFixed(1)}%예요
            </p>
          )}

          <div className="mt-8 flex flex-col gap-4">
            {data.types.map((stat) => {
              const info = mbtiTypes[stat.code]
              const isHighlighted = stat.code === highlight
              const maxPercentage = data.types[0]?.percentage || 1
              const barWidth = (stat.percentage / maxPercentage) * 100
              return (
                <div key={stat.code}>
                  <button
                    type="button"
                    onClick={() => setActiveTooltip(activeTooltip === stat.code ? null : stat.code)}
                    className="flex w-full items-center gap-3 text-left"
                  >
                    <span className="w-12 shrink-0 text-sm font-bold text-ink">{stat.code}</span>
                    <span className="h-3 flex-1 bg-line">
                      <span
                        className={`block h-full transition-[width] duration-[400ms] ease-out ${
                          isHighlighted ? 'bg-accent' : 'bg-ink'
                        }`}
                        style={{ width: animated ? `${barWidth}%` : '0%' }}
                      />
                    </span>
                    <span className="w-11 shrink-0 text-right text-sm text-ink-soft">
                      {stat.percentage.toFixed(1)}%
                    </span>
                  </button>
                  {activeTooltip === stat.code && info && (
                    <p className="mt-2 border-t border-line pt-2 text-xs leading-relaxed text-ink-soft">
                      {info.emoji} {info.nickname} — {info.description}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
