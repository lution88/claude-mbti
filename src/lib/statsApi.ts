/**
 * 통계 데이터 레이어 (Mock 구현).
 * 실제 서비스에서는 이 파일의 함수 내부만 Firebase Firestore/Cloud Functions 호출로
 * 교체하면 되도록 인터페이스(reportResult, fetchStats)를 유지한다.
 */

const COUNTS_STORAGE_KEY = 'quickmbti_mock_stats_v1'
const SESSION_COUNTED_KEY = 'quickmbti_counted_session'

export interface TypeStat {
  code: string
  count: number
  percentage: number
}

export interface StatsResponse {
  total: number
  types: TypeStat[]
}

const seedCounts: Record<string, number> = {
  INFP: 1823,
  ENFP: 1654,
  INFJ: 1489,
  INTJ: 1233,
  INTP: 1187,
  ENTP: 998,
  ISFP: 892,
  ENFJ: 845,
  ISTP: 781,
  ENTJ: 734,
  ISFJ: 690,
  ESFP: 612,
  ESTP: 534,
  ISTJ: 498,
  ESFJ: 456,
  ESTJ: 401,
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function loadCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COUNTS_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore malformed local storage state
  }
  return { ...seedCounts }
}

function saveCounts(counts: Record<string, number>) {
  try {
    localStorage.setItem(COUNTS_STORAGE_KEY, JSON.stringify(counts))
  } catch {
    // storage unavailable(private mode 등) — 조용히 무시
  }
}

/** 결과 계산 직후 1회 호출. 세션당 동일 결과 중복 집계를 방지한다. */
export async function reportResult(typeCode: string): Promise<{ success: boolean }> {
  try {
    if (sessionStorage.getItem(SESSION_COUNTED_KEY)) {
      return { success: true }
    }
    await delay(150)
    const counts = loadCounts()
    counts[typeCode] = (counts[typeCode] ?? 0) + 1
    saveCounts(counts)
    sessionStorage.setItem(SESSION_COUNTED_KEY, typeCode)
    return { success: true }
  } catch (error) {
    console.error('[stats] failed to report result', error)
    return { success: false }
  }
}

export async function fetchStats(): Promise<StatsResponse> {
  await delay(400)
  const counts = loadCounts()
  const total = Object.values(counts).reduce((sum, c) => sum + c, 0)
  const types = Object.entries(counts)
    .map(([code, count]) => ({ code, count, percentage: total ? (count / total) * 100 : 0 }))
    .sort((a, b) => b.count - a.count)
  return { total, types }
}
