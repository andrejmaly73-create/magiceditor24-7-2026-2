import { useEffect, useRef, useState, useCallback } from 'react'
import { Play, Pause, Download, Volume2, VolumeX, Maximize2, RotateCcw } from 'lucide-react'
import { loadImage, canvasToBlob, downloadBlob } from '@/lib/download'

interface VideoPlayerProps {
  images: string[]
  title?: string
  ratio?: '16:9' | '9:16' | '1:1' | '4:5'
  duration?: number
  watermark?: string
  filename?: string
  accentColor?: string
  transition?: 'fade' | 'slide' | 'zoom' | 'dolly'
  showSubtitles?: string[]
}

const RATIO_DIMS: Record<string, { w: number; h: number }> = {
  '16:9': { w: 1280, h: 720 },
  '9:16': { w: 720, h: 1280 },
  '1:1': { w: 1080, h: 1080 },
  '4:5': { w: 1080, h: 1350 },
}

export function VideoPlayer({
  images,
  title = 'Video',
  ratio = '16:9',
  duration = 8,
  watermark = 'Estate AI Studio',
  filename = 'video',
  accentColor = '#22d3ee',
  transition = 'fade',
  showSubtitles,
}: VideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [muted, setMuted] = useState(true)
  const [loading, setLoading] = useState(true)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)

  const imgCache = useRef<HTMLImageElement[]>([])
  const animFrame = useRef<number>(0)
  const startTime = useRef<number>(0)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const dims = RATIO_DIMS[ratio]
  const perImage = duration / images.length

  const preload = useCallback(async () => {
    setLoading(true)
    try {
      const loaded = await Promise.all(images.map((url) => loadImage(url)))
      imgCache.current = loaded
    } catch {
      imgCache.current = []
    }
    setLoading(false)
  }, [images])

  useEffect(() => {
    preload()
    setProgress(0)
    setCurrentIdx(0)
    setIsPlaying(false)
  }, [preload])

  const drawFrame = useCallback(
    (t: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const W = canvas.width
      const H = canvas.height
      ctx.fillStyle = '#070b14'
      ctx.fillRect(0, 0, W, H)

      const idx = Math.min(Math.floor(t / perImage), images.length - 1)
      const localT = (t - idx * perImage) / perImage
      const img = imgCache.current[idx]
      if (!img) return

      const imgRatio = img.width / img.height
      const canvasRatio = W / H
      let dw = W
      let dh = H
      let dx = 0
      let dy = 0
      if (imgRatio > canvasRatio) {
        dh = H
        dw = H * imgRatio
        dx = (W - dw) / 2
      } else {
        dw = W
        dh = W / imgRatio
        dy = (H - dh) / 2
      }

      if (transition === 'zoom') {
        const scale = 1 + localT * 0.08
        const newDw = dw * scale
        const newDh = dh * scale
        dx -= (newDw - dw) / 2
        dy -= (newDh - dh) / 2
        dw = newDw
        dh = newDh
      } else if (transition === 'dolly') {
        const scale = 1.05 + localT * 0.05
        const newDw = dw * scale
        const newDh = dh * scale
        dx -= (newDw - dw) / 2
        dy -= (newDh - dh) / 2
        dw = newDw
        dh = newDh
      }

      if (transition === 'fade' && localT < 0.12 && idx > 0) {
        ctx.globalAlpha = 1
        ctx.drawImage(imgCache.current[idx - 1] || img, dx, dy, dw, dh)
        ctx.globalAlpha = localT / 0.12
        ctx.drawImage(img, dx, dy, dw, dh)
        ctx.globalAlpha = 1
      } else if (transition === 'slide' && localT < 0.15 && idx > 0) {
        const slide = (1 - localT / 0.15) * W
        ctx.drawImage(imgCache.current[idx - 1] || img, dx + slide, dy, dw, dh)
        ctx.drawImage(img, dx - W + slide, dy, dw, dh)
      } else {
        ctx.drawImage(img, dx, dy, dw, dh)
      }

      // Vignette
      const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(1, 'rgba(0,0,0,0.35)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Watermark
      ctx.font = `${Math.round(H * 0.022)}px Inter, sans-serif`
      ctx.fillStyle = 'rgba(255,255,255,0.6)'
      ctx.textAlign = 'right'
      ctx.fillText(watermark, W - 20, H - 20)

      // Title bar (first 2 seconds)
      if (t < 2.5) {
        const alpha = t < 2 ? 1 : 1 - (t - 2) / 0.5
        ctx.globalAlpha = alpha
        ctx.fillStyle = 'rgba(0,0,0,0.5)'
        ctx.fillRect(0, H * 0.35, W, H * 0.18)
        ctx.font = `bold ${Math.round(H * 0.05)}px "Plus Jakarta Sans", Inter, sans-serif`
        ctx.fillStyle = '#ffffff'
        ctx.textAlign = 'center'
        ctx.fillText(title, W / 2, H * 0.46)
        ctx.globalAlpha = 1
      }

      // Subtitles
      if (showSubtitles && showSubtitles[idx]) {
        ctx.font = `${Math.round(H * 0.028)}px Inter, sans-serif`
        ctx.textAlign = 'center'
        const text = showSubtitles[idx]
        const metrics = ctx.measureText(text)
        const tw = metrics.width + 40
        const ty = H * 0.88
        ctx.fillStyle = 'rgba(0,0,0,0.65)'
        ctx.fillRect(W / 2 - tw / 2, ty - H * 0.03, tw, H * 0.05)
        ctx.fillStyle = accentColor
        ctx.fillRect(W / 2 - tw / 2, ty - H * 0.03, 4, H * 0.05)
        ctx.fillStyle = '#ffffff'
        ctx.fillText(text, W / 2, ty)
      }

      // Progress bar
      ctx.fillStyle = 'rgba(255,255,255,0.15)'
      ctx.fillRect(0, H - 4, W, 4)
      ctx.fillStyle = accentColor
      ctx.fillRect(0, H - 4, W * (t / duration), 4)

      setCurrentIdx(idx)
    },
    [duration, images.length, perImage, showSubtitles, title, transition, watermark, accentColor],
  )

  const animate = useCallback(() => {
    const now = performance.now()
    const elapsed = (now - startTime.current) / 1000
    const t = elapsed % duration
    setProgress((t / duration) * 100)
    drawFrame(t)
    if (elapsed >= duration) {
      startTime.current = now
    }
    animFrame.current = requestAnimationFrame(animate)
  }, [duration, drawFrame])

  const stopAudio = useCallback(() => {
    if (oscRef.current) {
      try {
        oscRef.current.stop()
      } catch {}
      oscRef.current.disconnect()
      oscRef.current = null
    }
    if (gainRef.current) {
      gainRef.current.disconnect()
      gainRef.current = null
    }
  }, [])

  const startAudio = useCallback(() => {
    if (muted) return
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    const ctx = audioCtxRef.current
    if (!ctx) return
    stopAudio()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220, ctx.currentTime)
    osc.frequency.linearRampToValueAtTime(330, ctx.currentTime + duration)
    gain.gain.setValueAtTime(0.03, ctx.currentTime)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    oscRef.current = osc
    gainRef.current = gain
  }, [muted, duration, stopAudio])

  const play = useCallback(() => {
    if (imgCache.current.length === 0) return
    setIsPlaying(true)
    startTime.current = performance.now()
    animFrame.current = requestAnimationFrame(animate)
    startAudio()
  }, [animate, startAudio])

  const pause = useCallback(() => {
    setIsPlaying(false)
    cancelAnimationFrame(animFrame.current)
    stopAudio()
  }, [stopAudio])

  const restart = useCallback(() => {
    startTime.current = performance.now()
    setProgress(0)
    if (!isPlaying) {
      drawFrame(0)
    }
  }, [drawFrame, isPlaying])

  useEffect(() => {
    if (!loading && imgCache.current.length > 0) {
      drawFrame(0)
    }
    return () => {
      cancelAnimationFrame(animFrame.current)
      stopAudio()
    }
  }, [loading, drawFrame, stopAudio])

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m
      if (!next && isPlaying) {
        setTimeout(startAudio, 0)
      } else if (next) {
        stopAudio()
      }
      return next
    })
  }, [isPlaying, startAudio, stopAudio])

  const exportVideo = useCallback(async () => {
    if (imgCache.current.length === 0) return
    setExporting(true)
    setExportProgress(0)
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const fps = 24
    const totalFrames = Math.ceil(duration * fps)
    const chunks: Blob[] = []

    try {
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm'
      const stream = canvas.captureStream(fps)
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 })
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve()
      })
      recorder.start()

      for (let f = 0; f < totalFrames; f++) {
        const t = (f / fps / duration) * duration
        drawFrame(t)
        setExportProgress(Math.round((f / totalFrames) * 100))
        await new Promise((r) => setTimeout(r, 1000 / fps))
      }

      recorder.stop()
      await done
      const blob = new Blob(chunks, { type: 'video/webm' })
      downloadBlob(blob, `${filename}.webm`)
    } catch (err) {
      // Fallback: export current frame as PNG
      const blob = await canvasToBlob(canvas, 'image/png')
      downloadBlob(blob, `${filename}_frame.png`)
    } finally {
      setExporting(false)
      setExportProgress(0)
      drawFrame((progress / 100) * duration)
    }
  }, [duration, drawFrame, filename, progress])

  const exportFrame = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const blob = await canvasToBlob(canvas, 'image/png')
    downloadBlob(blob, `${filename}_frame.png`)
  }, [filename])

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-ink-950" style={{ aspectRatio: ratio.replace(':', ' / ') }}>
        <canvas
          ref={canvasRef}
          width={dims.w}
          height={dims.h}
          className="h-full w-full object-contain"
        />
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-ink-950/80">
            <div className="text-sm text-ink-300 animate-pulse">Načítavam zábery...</div>
          </div>
        )}
        {!loading && !isPlaying && (
          <button
            onClick={play}
            className="absolute inset-0 grid place-items-center group"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/10 backdrop-blur-md text-white group-hover:scale-110 group-hover:bg-white/20 transition shadow-glow">
              <Play className="h-7 w-7 ml-1" fill="currentColor" />
            </span>
          </button>
        )}
        {/* Info overlay */}
        <div className="absolute top-3 left-3 flex gap-2 pointer-events-none">
          <span className="chip bg-ink-950/70 text-white text-[10px]">{ratio}</span>
          <span className="chip bg-ink-950/70 text-ink-200 text-[10px]">{duration}s</span>
          {isPlaying && (
            <span className="chip bg-red-500/80 text-white text-[10px] animate-pulse">● REC</span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={isPlaying ? pause : play}
          disabled={loading}
          className="btn-primary !py-2 !px-3"
          title={isPlaying ? 'Pauza' : 'Prehrať'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
        </button>
        <button onClick={restart} disabled={loading} className="btn-ghost !py-2 !px-3" title="Reštart">
          <RotateCcw className="h-4 w-4" />
        </button>
        <button onClick={toggleMute} className="btn-ghost !py-2 !px-3" title={muted ? 'Zapnúť zvuk' : 'Vypnúť zvuk'}>
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <div className="flex-1 h-2 rounded-full bg-ink-700 overflow-hidden mx-2">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, background: accentColor }}
          />
        </div>
        <span className="text-xs text-ink-400 font-mono w-12 text-right">
          {Math.floor((progress / 100) * duration)}s
        </span>
        <button onClick={exportFrame} disabled={loading} className="btn-outline !py-2 !px-3" title="Stiahnuť aktuálny snímok">
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          onClick={exportVideo}
          disabled={loading || exporting}
          className="btn-outline !py-2 !px-3"
          title="Exportovať video"
        >
          {exporting ? (
            <span className="text-xs">{exportProgress}%</span>
          ) : (
            <Download className="h-4 w-4" />
          )}
        </button>
      </div>
      {exporting && (
        <div className="h-1.5 rounded-full bg-ink-700 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all" style={{ width: `${exportProgress}%` }} />
        </div>
      )}
      <div className="flex items-center justify-between text-xs text-ink-500">
        <span>Záber {currentIdx + 1} / {images.length}</span>
        <span>{title}</span>
      </div>
    </div>
  )
}
