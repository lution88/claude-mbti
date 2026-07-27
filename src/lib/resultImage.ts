export interface ResultImageOptions {
  code: string
  nickname: string
  strengths: string[]
  accentColor: string
  origin: string
}

const CANVAS_SIZE = 1080
const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "Pretendard Variable", system-ui, sans-serif'

function hexToRgb(hex: string) {
  const value = hex.replace('#', '')
  const num = parseInt(value, 16)
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

function rgbToCss({ r, g, b }: { r: number; g: number; b: number }, alpha = 1) {
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha})`
}

function mix(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }, t: number) {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t }
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r)
    return
  }
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawChips(ctx: CanvasRenderingContext2D, chips: string[], centerX: number, y: number) {
  let fontSize = 30
  const paddingX = 28
  const gap = 16
  const maxWidth = CANVAS_SIZE - 160

  let widths: number[] = []
  let totalWidth = 0

  do {
    ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`
    widths = chips.map((text) => ctx.measureText(text).width + paddingX * 2)
    totalWidth = widths.reduce((sum, w) => sum + w, 0) + gap * (chips.length - 1)
    if (totalWidth <= maxWidth || fontSize <= 18) break
    fontSize -= 2
  } while (true)

  const chipHeight = fontSize + 32
  let x = centerX - totalWidth / 2

  chips.forEach((text, i) => {
    const w = widths[i]
    drawRoundedRect(ctx, x, y, w, chipHeight, chipHeight / 2)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.fillText(text, x + w / 2, y + chipHeight / 2 + fontSize * 0.35)
    x += w + gap
  })
}

function drawResultImage(canvas: HTMLCanvasElement, opts: ResultImageOptions) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context를 생성할 수 없습니다')

  const size = CANVAS_SIZE
  const base = hexToRgb(opts.accentColor)
  const light = mix(base, { r: 255, g: 255, b: 255 }, 0.5)
  const dark = mix(base, { r: 0, g: 0, b: 0 }, 0.3)

  const gradient = ctx.createLinearGradient(0, 0, size, size)
  gradient.addColorStop(0, rgbToCss(light))
  gradient.addColorStop(1, rgbToCss(dark))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  ctx.beginPath()
  ctx.arc(size * 0.86, size * 0.1, 220, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'
  ctx.fill()

  ctx.textAlign = 'left'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
  ctx.font = `700 34px ${FONT_FAMILY}`
  ctx.fillText('퀵MBTI', 64, 96)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
  ctx.font = `500 22px ${FONT_FAMILY}`
  ctx.fillText('quickmbti.app', 64, 128)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 210px ${FONT_FAMILY}`
  ctx.fillText(opts.code, size / 2, 520)

  ctx.font = `600 44px ${FONT_FAMILY}`
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
  ctx.fillText(opts.nickname, size / 2, 592)

  drawChips(ctx, opts.strengths.slice(0, 3), size / 2, 690)

  ctx.font = `700 30px ${FONT_FAMILY}`
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
  ctx.fillText('나도 테스트하러 가기', size / 2, 960)

  ctx.font = `500 26px ${FONT_FAMILY}`
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.fillText(opts.origin.replace(/^https?:\/\//, ''), size / 2, 1000)
}

export function createResultCanvas(opts: ResultImageOptions): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_SIZE
  canvas.height = CANVAS_SIZE
  drawResultImage(canvas, opts)
  return canvas
}

export function createResultImageBlob(opts: ResultImageOptions): Promise<Blob> {
  const canvas = createResultCanvas(opts)
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('이미지 생성에 실패했습니다'))
    }, 'image/png')
  })
}

export function createResultImageDataUrl(opts: ResultImageOptions): string {
  return createResultCanvas(opts).toDataURL('image/png')
}

export function supportsDownloadAttribute(): boolean {
  return 'download' in document.createElement('a')
}
