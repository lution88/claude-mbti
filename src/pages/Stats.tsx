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
      <div className="flex items-center gap-3 px-5 py-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="뒤로가기"
          className="text-lg text-gray-500 hover:text-gray-700"
        >
          ←
        </button>
        <h1 className="text-base font-bold text-gray-900">전체 통계</h1>
      </div>

      {state === 'loading' && (
        <div className="flex flex-col gap-3 px-6 py-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-9 w-full animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      )}

      {state === 'error' && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-gray-500">통계를 불러오지 못했어요</p>
          <button
            type="button"
            onClick={load}
            className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white"
          >
            다시 시도
          </button>
        </div>
      )}

      {state === 'ready' && data && data.total === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-gray-500">아직 통계가 충분하지 않아요. 첫 번째 참여자가 되어보세요!</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white"
          >
            테스트 시작하기
          </button>
        </div>
      )}

      {state === 'ready' && data && data.total > 0 && (
        <div className="flex flex-1 flex-col px-6 pb-10">
          <p className="text-sm text-gray-500">
            지금까지 총 <span className="font-bold text-gray-900">{data.total.toLocaleString()}</span>명이
            테스트했어요
          </p>

          {highlightStat && (
            <div className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-brand-100 px-3 py-1.5 text-sm font-semibold text-brand-600">
              당신의 유형({highlightStat.code})은 전체의 {highlightStat.percentage.toFixed(1)}%예요
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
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
                    <span
                      className={`w-12 shrink-0 text-sm font-bold ${
                        isHighlighted ? 'text-brand-600' : 'text-gray-600'
                      }`}
                    >
                      {stat.code}
                    </span>
                    <span className="h-4 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <span
                        className={`block h-full rounded-full transition-[width] duration-[400ms] ease-out ${
                          isHighlighted ? 'bg-brand-500' : 'bg-brand-200'
                        }`}
                        style={{ width: animated ? `${barWidth}%` : '0%' }}
                      />
                    </span>
                    <span className="w-11 shrink-0 text-right text-sm text-gray-500">
                      {stat.percentage.toFixed(1)}%
                    </span>
                  </button>
                  {activeTooltip === stat.code && info && (
                    <p className="mt-1 rounded-lg bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-500">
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
