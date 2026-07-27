export interface ResultImageOptions {
  code: string
  nickname: string
  strengths: string[]
  origin: string
}

const CANVAS_SIZE = 1080
const FONT_SANS = '-apple-system, BlinkMacSystemFont, "Pretendard Variable", system-ui, sans-serif'
const FONT_SERIF = '"Noto Serif KR", serif'

const PAPER = '#f7f4ec'
const INK = '#16140f'
const INK_SOFT = 'rgba(22, 20, 15, 0.62)'
const ACCENT = '#f2df6e'

async function ensureFontsLoaded() {
  if (typeof document === 'undefined' || !('fonts' in document)) return
  try {
    await Promise.all([
      document.fonts.load(`900 210px ${FONT_SERIF}`),
      document.fonts.load(`700 30px ${FONT_SERIF}`),
    ])
  } catch {
    // 폰트 로드에 실패해도 시스템 세리프로 자연스럽게 대체된다
  }
}

function measureChipWidths(ctx: CanvasRenderingContext2D, chips: string[], fontSize: number, paddingX: number) {
  ctx.font = `600 ${fontSize}px ${FONT_SANS}`
  return chips.map((text) => ctx.measureText(text).width + paddingX * 2)
}

function drawChips(ctx: CanvasRenderingContext2D, chips: string[], centerX: number, y: number) {
  let fontSize = 30
  const paddingX = 28
  const gap = 16
  const maxWidth = CANVAS_SIZE - 160

  let widths = measureChipWidths(ctx, chips, fontSize, paddingX)
  let totalWidth = widths.reduce((sum, w) => sum + w, 0) + gap * (chips.length - 1)

  while (totalWidth > maxWidth && fontSize > 18) {
    fontSize -= 2
    widths = measureChipWidths(ctx, chips, fontSize, paddingX)
    totalWidth = widths.reduce((sum, w) => sum + w, 0) + gap * (chips.length - 1)
  }

  const chipHeight = fontSize + 32
  let x = centerX - totalWidth / 2

  chips.forEach((text, i) => {
    const w = widths[i]
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, w, chipHeight)
    ctx.fillStyle = INK
    ctx.textAlign = 'center'
    ctx.font = `600 ${fontSize}px ${FONT_SANS}`
    ctx.fillText(text, x + w / 2, y + chipHeight / 2 + fontSize * 0.35)
    x += w + gap
  })
}

function drawResultImage(canvas: HTMLCanvasElement, opts: ResultImageOptions) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context를 생성할 수 없습니다')

  const size = CANVAS_SIZE

  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, size, size)

  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.strokeRect(40, 40, size - 80, size - 80)

  ctx.textAlign = 'left'
  ctx.fillStyle = INK
  ctx.font = `700 32px ${FONT_SANS}`
  ctx.fillText('퀵MBTI', 76, 128)
  ctx.fillStyle = INK_SOFT
  ctx.font = `500 22px ${FONT_SANS}`
  ctx.fillText('quickmbti.app', 76, 160)

  ctx.textAlign = 'center'
  ctx.font = `900 220px ${FONT_SERIF}`
  const codeWidth = ctx.measureText(opts.code).width

  ctx.fillStyle = ACCENT
  ctx.fillRect(size / 2 - codeWidth / 2 - 12, 468, codeWidth + 24, 30)

  ctx.fillStyle = INK
  ctx.fillText(opts.code, size / 2, 500)

  ctx.font = `700 42px ${FONT_SANS}`
  ctx.fillStyle = INK
  ctx.fillText(opts.nickname, size / 2, 592)

  drawChips(ctx, opts.strengths.slice(0, 3), size / 2, 680)

  ctx.fillStyle = ACCENT
  ctx.fillRect(size / 2 - 30, 900, 60, 6)

  ctx.font = `700 30px ${FONT_SANS}`
  ctx.fillStyle = INK
  ctx.fillText('나도 테스트하러 가기', size / 2, 960)

  ctx.font = `500 26px ${FONT_SANS}`
  ctx.fillStyle = INK_SOFT
  ctx.fillText(opts.origin.replace(/^https?:\/\//, ''), size / 2, 1000)
}

export function createResultCanvas(opts: ResultImageOptions): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_SIZE
  canvas.height = CANVAS_SIZE
  drawResultImage(canvas, opts)
  return canvas
}

export async function createResultImageBlob(opts: ResultImageOptions): Promise<Blob> {
  await ensureFontsLoaded()
  const canvas = createResultCanvas(opts)
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('이미지 생성에 실패했습니다'))
    }, 'image/png')
  })
}

export function supportsDownloadAttribute(): boolean {
  return 'download' in document.createElement('a')
}
