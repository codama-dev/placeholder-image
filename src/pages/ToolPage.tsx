import { Copy, Download } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ShareModal, isShareDismissed } from '@/components/ShareModal'
import { PageHeader } from '@/pages/PageHeader'

interface Preset {
  label: string
  w: number
  h: number
}

const PRESETS: Preset[] = [
  { label: '1920x1080', w: 1920, h: 1080 },
  { label: '1280x720', w: 1280, h: 720 },
  { label: '800x600', w: 800, h: 600 },
  { label: '400x300', w: 400, h: 300 },
  { label: '300x250 Ad', w: 300, h: 250 },
  { label: '728x90 Leaderboard', w: 728, h: 90 },
  { label: '160x600 Skyscraper', w: 160, h: 600 },
  { label: '1080x1080 Instagram', w: 1080, h: 1080 },
  { label: '1200x630 OG Image', w: 1200, h: 630 },
]

export function ToolPage() {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [width, setWidth] = useState(800)
  const [height, setHeight] = useState(600)
  const [bgColor, setBgColor] = useState('#cccccc')
  const [textColor, setTextColor] = useState('#666666')
  const [text, setText] = useState('')
  const [fontSize, setFontSize] = useState(0)
  const [shareOpen, setShareOpen] = useState(false)
  const [hasDownloaded, setHasDownloaded] = useState(false)

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, width, height)

    const displayText = text || `${width}\u00D7${height}`
    const autoSize = fontSize > 0 ? fontSize : Math.max(12, Math.min(width, height) / 8)

    ctx.fillStyle = textColor
    ctx.font = `bold ${autoSize}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const maxWidth = width * 0.9
    const measured = ctx.measureText(displayText)
    if (measured.width > maxWidth) {
      const scale = maxWidth / measured.width
      ctx.font = `bold ${Math.floor(autoSize * scale)}px sans-serif`
    }

    ctx.fillText(displayText, width / 2, height / 2)
  }, [width, height, bgColor, textColor, text, fontSize])

  useEffect(() => {
    drawCanvas()
  }, [drawCanvas])

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `placeholder-${width}x${height}.png`
      a.click()
      URL.revokeObjectURL(url)
      if (!hasDownloaded) {
        setHasDownloaded(true)
        if (!isShareDismissed()) {
          setTimeout(() => setShareOpen(true), 1500)
        }
      }
    }, 'image/png')
  }, [width, height, hasDownloaded])

  const handleCopyDataUri = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      const dataUri = canvas.toDataURL('image/png')
      await navigator.clipboard.writeText(dataUri)
      toast.success(t('tool.copiedToClipboard'))
    } catch {
      toast.error(t('tool.copyFailed'))
    }
  }, [t])

  const applyPreset = useCallback((p: Preset) => {
    setWidth(p.w)
    setHeight(p.h)
  }, [])

  const clampDimension = (val: string) => {
    const n = Number.parseInt(val, 10)
    if (Number.isNaN(n) || n < 1) return 1
    if (n > 4096) return 4096
    return n
  }

  const previewScale = Math.min(1, 600 / width, 400 / height)

  return (
    <div className="space-y-6">
      <PageHeader />

      <div className="mx-auto max-w-4xl px-4">
        {/* Controls */}
        <div className="mb-6 rounded-xl border bg-card p-6 shadow-sm">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {/* Width */}
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">{t('tool.width')}</label>
              <input
                type="number"
                min={1}
                max={4096}
                value={width}
                onChange={e => setWidth(clampDimension(e.target.value))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
                dir="ltr"
              />
            </div>
            {/* Height */}
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">{t('tool.height')}</label>
              <input
                type="number"
                min={1}
                max={4096}
                value={height}
                onChange={e => setHeight(clampDimension(e.target.value))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
                dir="ltr"
              />
            </div>
            {/* Background Color */}
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">{t('tool.bgColor')}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                  className="h-9 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                />
                <input
                  type="text"
                  value={bgColor.toUpperCase()}
                  onChange={e => {
                    const v = e.target.value
                    if (/^#[0-9a-fA-F]{6}$/.test(v)) setBgColor(v)
                  }}
                  className="w-full min-w-0 rounded-lg border border-border bg-background px-2 py-2 text-sm font-mono"
                  dir="ltr"
                />
              </div>
            </div>
            {/* Text Color */}
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">{t('tool.textColor')}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={textColor}
                  onChange={e => setTextColor(e.target.value)}
                  className="h-9 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                />
                <input
                  type="text"
                  value={textColor.toUpperCase()}
                  onChange={e => {
                    const v = e.target.value
                    if (/^#[0-9a-fA-F]{6}$/.test(v)) setTextColor(v)
                  }}
                  className="w-full min-w-0 rounded-lg border border-border bg-background px-2 py-2 text-sm font-mono"
                  dir="ltr"
                />
              </div>
            </div>
            {/* Custom Text */}
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">{t('tool.text')}</label>
              <input
                type="text"
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={t('tool.textPlaceholder')}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            {/* Font Size */}
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">{t('tool.fontSize')}</label>
              <input
                type="number"
                min={0}
                max={999}
                value={fontSize}
                onChange={e => setFontSize(Math.max(0, Number.parseInt(e.target.value, 10) || 0))}
                placeholder={t('tool.auto')}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="mb-6">
          <p className="mb-3 text-center text-sm font-semibold text-muted-foreground">{t('tool.presets')}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map(p => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  width === p.w && height === p.h
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-card text-muted-foreground hover:bg-accent/50'
                }`}
              >
                <span dir="ltr">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="mb-6 flex flex-col items-center">
          <p className="mb-3 text-sm font-semibold text-muted-foreground">{t('tool.preview')}</p>
          <div className="overflow-hidden rounded-xl border shadow-sm" style={{ maxWidth: '100%' }}>
            <canvas
              ref={canvasRef}
              style={{
                width: width * previewScale,
                height: height * previewScale,
                display: 'block',
              }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground" dir="ltr">
            {width} x {height} px
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={handleDownload}>
            <Download className="mr-1.5 size-4" />
            {t('tool.download')}
          </Button>
          <Button variant="outline" onClick={handleCopyDataUri}>
            <Copy className="mr-1.5 size-4" />
            {t('tool.copyDataUri')}
          </Button>
        </div>
      </div>

      <ShareModal open={shareOpen} onOpenChange={setShareOpen} showDismissOption />
    </div>
  )
}
