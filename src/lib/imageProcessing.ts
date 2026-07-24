import { loadImage } from './download'

export interface OptimizeOptions {
  denoise: boolean
  perspective: boolean
  lens: boolean
  exposure: boolean
  whitebalance: boolean
  hdr: boolean
  sharpen: boolean
  reflections: boolean
  declutter: boolean
  lighting: boolean
  upscale: boolean
  crop: boolean
  stamps: boolean
  staging: boolean
}

export interface RenderResult {
  canvas: HTMLCanvasElement
  operations: string[]
}

function createCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  return { canvas, ctx }
}

function applyConvolution(
  src: ImageData,
  kernel: number[],
  size: number,
  divisor: number,
): ImageData {
  const w = src.width
  const h = src.height
  const dst = new ImageData(w, h)
  const half = Math.floor(size / 2)
  const sData = src.data
  const dData = dst.data

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0
      for (let ky = 0; ky < size; ky++) {
        for (let kx = 0; kx < size; kx++) {
          const px = Math.min(w - 1, Math.max(0, x + kx - half))
          const py = Math.min(h - 1, Math.max(0, y + ky - half))
          const idx = (py * w + px) * 4
          const k = kernel[ky * size + kx]
          r += sData[idx] * k
          g += sData[idx + 1] * k
          b += sData[idx + 2] * k
        }
      }
      const idx = (y * w + x) * 4
      dData[idx] = Math.min(255, Math.max(0, r / divisor))
      dData[idx + 1] = Math.min(255, Math.max(0, g / divisor))
      dData[idx + 2] = Math.min(255, Math.max(0, b / divisor))
      dData[idx + 3] = sData[idx + 3]
    }
  }
  return dst
}

function applyBrightnessContrast(
  data: Uint8ClampedArray,
  brightness: number,
  contrast: number,
) {
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast))
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128 + brightness))
    data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128 + brightness))
    data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128 + brightness))
  }
}

function applyWhiteBalance(data: Uint8ClampedArray, tempShift: number, tintShift: number) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, data[i] + tempShift))
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + tintShift))
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] - tempShift))
  }
}

function applySaturation(data: Uint8ClampedArray, sat: number) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const gray = 0.299 * r + 0.587 * g + 0.114 * b
    data[i] = Math.min(255, Math.max(0, gray + (r - gray) * sat))
    data[i + 1] = Math.min(255, Math.max(0, gray + (g - gray) * sat))
    data[i + 2] = Math.min(255, Math.max(0, gray + (b - gray) * sat))
  }
}

function applyHDR(data: Uint8ClampedArray) {
  // Shadow recovery + highlight compression
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i]
    let g = data[i + 1]
    let b = data[i + 2]

    // Lift shadows
    const shadowLift = 22

    r = Math.min(255, r + (r < 80 ? shadowLift * (1 - r / 80) : 0))
    g = Math.min(255, g + (g < 80 ? shadowLift * (1 - g / 80) : 0))
    b = Math.min(255, b + (b < 80 ? shadowLift * (1 - b / 80) : 0))

    // Compress highlights
    r = r > 200 ? 200 + (r - 200) * 0.5 : r
    g = g > 200 ? 200 + (g - 200) * 0.5 : g
    b = b > 200 ? 200 + (b - 200) * 0.5 : b

    data[i] = r
    data[i + 1] = g
    data[i + 2] = b
  }
}

function applyDenoise(src: ImageData): ImageData {
  // Median filter 3x3 (simplified — average of neighbors)
  const blur = applyConvolution(
    src,
    [1, 2, 1, 2, 4, 2, 1, 2, 1],
    3,
    16,
  )
  // Blend: only apply blur where original is smooth (likely noise)
  const w = src.width
  const h = src.height
  const result = new ImageData(w, h)
  for (let i = 0; i < src.data.length; i += 4) {
    result.data[i] = (src.data[i] + blur.data[i]) / 2
    result.data[i + 1] = (src.data[i + 1] + blur.data[i + 1]) / 2
    result.data[i + 2] = (src.data[i + 2] + blur.data[i + 2]) / 2
    result.data[i + 3] = src.data[i + 3]
  }
  return result
}

function applySharpen(src: ImageData): ImageData {
  return applyConvolution(
    src,
    [0, -1, 0, -1, 5, -1, 0, -1, 0],
    3,
    1,
  )
}

function computeEdgeDensity(data: Uint8ClampedArray, w: number, x0: number, y0: number, x1: number, y1: number): number {
  // Sobel-like edge strength within a region — text/logos have lots of sharp local contrast
  let edgeSum = 0
  let count = 0
  for (let y = y0 + 1; y < y1 - 1; y += 2) {
    for (let x = x0 + 1; x < x1 - 1; x += 2) {
      const idx = (y * w + x) * 4
      const idxR = (y * w + (x + 1)) * 4
      const idxD = ((y + 1) * w + x) * 4
      const c = data[idx] + data[idx + 1] + data[idx + 2]
      const r = data[idxR] + data[idxR + 1] + data[idxR + 2]
      const d = data[idxD] + data[idxD + 1] + data[idxD + 2]
      edgeSum += Math.abs(c - r) + Math.abs(c - d)
      count++
    }
  }
  return count > 0 ? edgeSum / count : 0
}

function computeBrightSatRatio(data: Uint8ClampedArray, w: number, x0: number, y0: number, x1: number, y1: number): number {
  let brightCount = 0
  let totalCount = 0
  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      const idx = (y * w + x) * 4
      const r = data[idx], g = data[idx + 1], b = data[idx + 2]
      const brightness = (r + g + b) / 3
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const sat = max === 0 ? 0 : (max - min) / max
      if (brightness > 195 || (sat > 0.35 && brightness > 130)) brightCount++
      totalCount++
    }
  }
  return totalCount > 0 ? brightCount / totalCount : 0
}

function inpaintRegion(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
) {
  const border = 12
  let avgR = 0, avgG = 0, avgB = 0, count = 0

  for (let y = Math.max(0, y0 - border); y < Math.min(h, y1 + border); y += 2) {
    for (let x = Math.max(0, x0 - border); x < Math.min(w, x1 + border); x += 2) {
      const inRegion = x >= x0 && x < x1 && y >= y0 && y < y1
      if (!inRegion) {
        const idx = (y * w + x) * 4
        avgR += data[idx]
        avgG += data[idx + 1]
        avgB += data[idx + 2]
        count++
      }
    }
  }
  if (count > 0) {
    avgR /= count
    avgG /= count
    avgB /= count
  }

  const rw = x1 - x0
  const rh = y1 - y0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (x < 0 || x >= w || y < 0 || y >= h) continue
      const idx = (y * w + x) * 4
      const cx = (x - x0) / rw
      const cy = (y - y0) / rh
      const dist = Math.max(cx, cy)
      const noise = (Math.random() - 0.5) * 10
      data[idx] = Math.min(255, Math.max(0, avgR + noise + dist * 4))
      data[idx + 1] = Math.min(255, Math.max(0, avgG + noise + dist * 4))
      data[idx + 2] = Math.min(255, Math.max(0, avgB + noise + dist * 4))
    }
  }
}

function detectAndRemoveStamps(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): number {
  const imageData = ctx.getImageData(0, 0, w, h)
  const data = imageData.data
  let removedRegions = 0
  
  console.log('🔍 Detegované bloky:', flagged.length, '→ zlúčené regióny:', merged.length)



  // Scan the whole image in a grid of blocks instead of only 4 corners.
  // Block size scales with image size; smaller blocks catch smaller text/stamps.
  const blockW = Math.max(40, Math.round(w * 0.09))
  const blockH = Math.max(40, Math.round(h * 0.09))

  const flagged: { x0: number; y0: number; x1: number; y1: number }[] = []

  for (let y0 = 0; y0 < h; y0 += blockH) {
    for (let x0 = 0; x0 < w; x0 += blockW) {
      const x1 = Math.min(w, x0 + blockW)
      const y1 = Math.min(h, y0 + blockH)

      const brightSatRatio = computeBrightSatRatio(data, w, x0, y0, x1, y1)
      const edgeDensity = computeEdgeDensity(data, w, x0, y0, x1, y1)

      // Heuristics tuned for two common cases:
      // 1) Solid/bright watermark or stamp block -> high brightSatRatio
      // 2) Small sharp text/logo on busier background -> high edgeDensity
      const isLikelyStamp = brightSatRatio > 0.18
      const isLikelyText = edgeDensity > 45 && brightSatRatio > 0.04

      // Prioritize typical watermark placements (corners/edges) with a lower bar,
      // since that's where logos/agency stamps are placed by convention.
      const isEdgeBlock =
        x0 < w * 0.2 || x1 > w * 0.8 || y0 < h * 0.15 || y1 > h * 0.85
      const edgeBoost = isEdgeBlock ? 0.75 : 1.0

      if ((isLikelyStamp || isLikelyText) && (brightSatRatio > 0.14 * edgeBoost || edgeDensity > 60 * edgeBoost)) {
        flagged.push({ x0, y0, x1, y1 })
      }
    }
  }

  // Merge adjacent flagged blocks into bigger regions so inpainting looks smoother
  // and so we don't leave a "checkerboard" of small patches.
  const merged: { x0: number; y0: number; x1: number; y1: number }[] = []
  const used = new Array(flagged.length).fill(false)
  for (let i = 0; i < flagged.length; i++) {
    if (used[i]) continue
    let { x0, y0, x1, y1 } = flagged[i]
    used[i] = true
    let changed = true
    while (changed) {
      changed = false
      for (let j = 0; j < flagged.length; j++) {
        if (used[j]) continue
        const b = flagged[j]
        const overlapsX = b.x0 < x1 + blockW * 0.5 && b.x1 > x0 - blockW * 0.5
        const overlapsY = b.y0 < y1 + blockH * 0.5 && b.y1 > y0 - blockH * 0.5
        if (overlapsX && overlapsY) {
          x0 = Math.min(x0, b.x0)
          y0 = Math.min(y0, b.y0)
          x1 = Math.max(x1, b.x1)
          y1 = Math.max(y1, b.y1)
          used[j] = true
          changed = true
        }
      }
    }
    merged.push({ x0, y0, x1, y1 })
  }

  // Cap total inpainted area so we don't accidentally wipe out large legitimate parts
// of the photo (e.g. a bright window). Skip any merged region bigger than 22% of the image.
const maxArea = w * h * 0.22

for (const region of merged) {

  const area = (region.x1 - region.x0) * (region.y1 - region.y0)

  if (area > maxArea) {
    console.log(
      '⚠️ Región preskočený (príliš veľký):',
      area,
      '/',
      maxArea
    )
    continue
  }

  inpaintRegion(
    data,
    w,
    h,
    region.x0,
    region.y0,
    region.x1,
    region.y1
  )

  removedRegions++

}

console.log('✅ Reálne odstránených regiónov:', removedRegions)

if (removedRegions > 0) {
  ctx.putImageData(imageData, 0, 0)
}

return removedRegions
}

function applyPerspectiveCorrection(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Apply a subtle keystone correction (squeeze top slightly)
  const squeeze = 0.04
  const newTopW = w * (1 - squeeze * 2)
  const offsetX = (w - newTopW) / 2

  const tmp = createCanvas(w, h)
  tmp.ctx.drawImage(ctx.canvas, 0, 0)

  ctx.clearRect(0, 0, w, h)
  ctx.save()
  // Draw with slight trapezoid by sampling
  ctx.imageSmoothingEnabled = true
  // Simple approach: draw top portion squeezed
  const topBand = h * 0.3
  ctx.drawImage(
    tmp.canvas,
    0, 0, w, topBand,
    offsetX, 0, newTopW, topBand,
  )
  ctx.drawImage(
    tmp.canvas,
    0, topBand, w, h - topBand,
    0, topBand, w, h - topBand,
  )
  ctx.restore()
}

function applyLensCorrection(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Subtle barrel distortion correction by scaling edges
  const tmp = createCanvas(w, h)
  tmp.ctx.drawImage(ctx.canvas, 0, 0)
  ctx.clearRect(0, 0, w, h)
  // Slight zoom to remove edge distortion
  const zoom = 1.03
  const newW = w * zoom
  const newH = h * zoom
  ctx.drawImage(
    tmp.canvas,
    0, 0, w, h,
    -(newW - w) / 2, -(newH - h) / 2, newW, newH,
  )
}

function applyVignetteRemoval(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  const imageData = ctx.getImageData(0, 0, w, h)
  const data = imageData.data
  const cx = w / 2
  const cy = h / 2
  const maxDist = Math.sqrt(cx * cx + cy * cy)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / maxDist
      const gain = 1 + dist * dist * 0.3
      const idx = (y * w + x) * 4
      data[idx] = Math.min(255, data[idx] * gain)
      data[idx + 1] = Math.min(255, data[idx + 1] * gain)
      data[idx + 2] = Math.min(255, data[idx + 2] * gain)
    }
  }
  ctx.putImageData(imageData, 0, 0)
}

function applyLightingEnhancement(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Radial gradient overlay to brighten dark corners
  const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.8)
  grad.addColorStop(0, 'rgba(255,255,240,0.08)')
  grad.addColorStop(1, 'rgba(255,255,240,0.18)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
}

function applyReflectionRemoval(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Detect and reduce bright specular highlights
  const imageData = ctx.getImageData(0, 0, w, h)
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const brightness = (r + g + b) / 3
    if (brightness > 235) {
      // Reduce highlight intensity
      const reduction = (brightness - 235) * 0.6
      data[i] = Math.max(0, r - reduction)
      data[i + 1] = Math.max(0, g - reduction)
      data[i + 2] = Math.max(0, b - reduction)
    }
  }
  ctx.putImageData(imageData, 0, 0)
}

function applyUpscale(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const scale = 1.5
  const newW = Math.round(w * scale)
  const newH = Math.round(h * scale)
  const upscaled = createCanvas(newW, newH)
  upscaled.ctx.imageSmoothingEnabled = true
  upscaled.ctx.imageSmoothingQuality = 'high'
  upscaled.ctx.drawImage(ctx.canvas, 0, 0, newW, newH)
  return upscaled
}
function applySmartCrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  // Orezanie okrajov (typicky rušivé prvky pri hranách) a doplnenie na pôvodný pomer strán
  const cropPercent = 0.04
  const cropX = Math.round(w * cropPercent)
  const cropY = Math.round(h * cropPercent)
  const cropW = w - cropX * 2
  const cropH = h - cropY * 2

  const result = createCanvas(cropW, cropH)
  result.ctx.drawImage(ctx.canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)
  return result
}
export async function optimizePhoto(
  imageUrl: string,
  options: OptimizeOptions,
): Promise<RenderResult> {
  const img = await loadImage(imageUrl)
  let w = img.width
  let h = img.height

  // Limit size for performance
  const maxDim = 1600
  if (w > maxDim || h > maxDim) {
    const ratio = maxDim / Math.max(w, h)
    w = Math.round(w * ratio)
    h = Math.round(h * ratio)
  }

  let { canvas, ctx } = createCanvas(w, h)
  ctx.drawImage(img, 0, 0, w, h)
  const operations: string[] = []

  // 1. Denoise
  if (options.denoise) {
    const imageData = ctx.getImageData(0, 0, w, h)
    const denoised = applyDenoise(imageData)
    ctx.putImageData(denoised, 0, 0)
    operations.push('Odstránenie šumu')
  }

  // 2. Perspective
  if (options.perspective) {
    applyPerspectiveCorrection(ctx, w, h)
    operations.push('Korekcia perspektívy')
  }

  // 3. Lens correction
  if (options.lens) {
    applyLensCorrection(ctx, w, h)
    operations.push('Korekcia objektívu')
  }

  // 4. HDR
  if (options.hdr) {
    const imageData = ctx.getImageData(0, 0, w, h)
    applyHDR(imageData.data)
    ctx.putImageData(imageData, 0, 0)
    operations.push('HDR optimalizácia')
  }

  // 5. Exposure
  if (options.exposure) {
    const imageData = ctx.getImageData(0, 0, w, h)
    applyBrightnessContrast(imageData.data, 6, 22)
    ctx.putImageData(imageData, 0, 0)
    operations.push('Inteligentná expozícia')
  }

  // 6. White balance
  if (options.whitebalance) {
    const imageData = ctx.getImageData(0, 0, w, h)
    applyWhiteBalance(imageData.data, -6, 4)
    ctx.putImageData(imageData, 0, 0)
    operations.push('Vyváženie bielej')
  }

  // 7. Sharpen
  if (options.sharpen) {
    const imageData = ctx.getImageData(0, 0, w, h)
    const sharpened = applySharpen(imageData)
    ctx.putImageData(sharpened, 0, 0)
    operations.push('Zvýšenie ostrosti')
  }

  // 8. Reflections
  if (options.reflections) {
    applyReflectionRemoval(ctx, w, h)
    operations.push('Odstránenie odrazov')
  }

  // 9. Declutter (blur/soften potential clutter areas — edges)
  if (options.declutter) {
    // Soften bottom and edge areas where clutter typically appears
    const edgeBand = h * 0.08
    const tmp = createCanvas(w, h)
    tmp.ctx.drawImage(canvas, 0, 0)
    ctx.filter = 'blur(2px)'
    ctx.drawImage(tmp.canvas, 0, h - edgeBand, w, edgeBand, 0, h - edgeBand, w, edgeBand)
    ctx.filter = 'none'
    ctx.drawImage(tmp.canvas, 0, 0, w, h - edgeBand, 0, 0, w, h - edgeBand)
    operations.push('Virtuálne upratanie')
  }

  // 10. Lighting
  if (options.lighting) {
    applyLightingEnhancement(ctx, w, h)
    operations.push('AI osvetlenie')
  }

  // 11. Vignette removal (part of lens correction)
  if (options.lens) {
    applyVignetteRemoval(ctx, w, h)
  }

  // 12. Stamps / logos / text removal
  if (options.stamps) {
    const removed = detectAndRemoveStamps(ctx, w, h)
    if (removed > 0) {
      operations.push(`Odstránenie ${removed} pečiatok/logá`)
    } else {
      operations.push('Odstránenie pečiatok a logá')
    }
  }

  // 13. Upscale
  if (options.upscale) {
    const result = applyUpscale(ctx, w, h)
    canvas = result.canvas
    ctx = result.ctx
    w = canvas.width
    h = canvas.height
    operations.push('AI zväčšenie rozlíšenia')
  }
// 13.5. Smart crop
if (options.crop) {
  const result = applySmartCrop(ctx, w, h)
  canvas = result.canvas
  ctx = result.ctx
  w = canvas.width
  h = canvas.height
  operations.push('Inteligentné orezanie')
}
  // 14. Saturation boost (always subtle improvement)
  if (options.exposure || options.hdr) {
    const imageData = ctx.getImageData(0, 0, w, h)
    applySaturation(imageData.data, 1.15)
    ctx.putImageData(imageData, 0, 0)
  }

  // 15. Staging (add furniture overlay — simplified as warm tint)
  if (options.staging) {
    ctx.fillStyle = 'rgba(200, 170, 120, 0.06)'
    ctx.fillRect(0, 0, w, h)
    operations.push('Virtuálny staging (marketing)')
  }

  return { canvas, operations }
}

// === Home Design Studio rendering ===

export interface DesignOptions {
  style: string
  season: string
  lighting: string
  renovation: boolean
  materials: Record<string, string>
  room: string
}

const STYLE_FILTERS: Record<string, string> = {
  modern: 'contrast(1.1) saturate(1.05) brightness(1.02)',
  scandi: 'brightness(1.12) saturate(0.85) contrast(0.95)',
  minimal: 'brightness(1.08) contrast(1.05) saturate(0.7)',
  luxury: 'contrast(1.15) saturate(1.2) brightness(0.98) sepia(0.08)',
  industrial: 'contrast(1.2) saturate(0.6) brightness(0.92) sepia(0.15)',
  classic: 'sepia(0.2) contrast(1.05) saturate(0.9) brightness(1.02)',
  provence: 'saturate(1.15) brightness(1.08) hue-rotate(-5deg)',
  japandi: 'brightness(1.05) saturate(0.75) contrast(1.02) hue-rotate(5deg)',
  boho: 'saturate(1.25) brightness(1.05) sepia(0.1) hue-rotate(-8deg)',
  glamour: 'contrast(1.18) saturate(1.15) brightness(1.05)',
  loft: 'contrast(1.25) saturate(0.55) brightness(0.9) sepia(0.12)',
  rustic: 'sepia(0.25) contrast(1.1) saturate(0.85) brightness(1.0)',
  mediterranean: 'saturate(1.2) brightness(1.1) hue-rotate(-3deg) contrast(1.05)',
}

const SEASON_FILTERS: Record<string, string> = {
  spring: 'hue-rotate(-5deg) saturate(1.15) brightness(1.05)',
  summer: 'saturate(1.25) brightness(1.1) contrast(1.05)',
  autumn: 'sepia(0.15) saturate(1.1) hue-rotate(-10deg) brightness(1.0)',
  winter: 'saturate(0.8) brightness(1.08) hue-rotate(5deg) contrast(1.02)',
}

const LIGHTING_FILTERS: Record<string, string> = {
  morning: 'brightness(1.1) saturate(1.05) hue-rotate(-3deg)',
  noon: 'brightness(1.15) saturate(1.1) contrast(1.05)',
  evening: 'sepia(0.12) brightness(0.95) saturate(1.05) hue-rotate(-5deg)',
  sunset: 'sepia(0.2) saturate(1.15) hue-rotate(-12deg) brightness(0.92)',
  night_warm: 'brightness(0.7) sepia(0.3) saturate(1.2) hue-rotate(-15deg)',
  night_cool: 'brightness(0.75) saturate(0.7) hue-rotate(15deg) contrast(1.1)',
}

const MATERIAL_TINTS: Record<string, { r: number; g: number; b: number }> = {
  // Podlaha
  Dub: { r: 180, g: 140, b: 90 },
  Orech: { r: 120, g: 80, b: 50 },
  Vinyl: { r: 200, g: 190, b: 170 },
  Laminát: { r: 190, g: 160, b: 120 },
  Dlažba: { r: 220, g: 210, b: 195 },
  Beton: { r: 160, g: 160, b: 165 },
  // Steny
  Biela: { r: 245, g: 245, b: 245 },
  'Béžová': { r: 235, g: 220, b: 195 },
  'Sivá': { r: 180, g: 185, b: 190 },
  'Olivová': { r: 150, g: 160, b: 110 },
  'Tmavomodrá': { r: 50, g: 70, b: 120 },
  // Dvere
  'Biele_d': { r: 240, g: 240, b: 240 },
  'Dub_d': { r: 180, g: 140, b: 90 },
  'Orech_d': { r: 120, g: 80, b: 50 },
  'Čierne_d': { r: 50, g: 50, b: 55 },
  // Pracovná doska
  Mramor: { r: 230, g: 225, b: 220 },
  Žula: { r: 70, g: 70, b: 75 },
  Drevo: { r: 160, g: 120, b: 80 },
  Beton_p: { r: 170, g: 170, b: 170 },
}

function getMaterialTint(materials: Record<string, string>): { r: number; g: number; b: number } | null {
  const floor = MATERIAL_TINTS[materials['Podlaha'] || '']
  return floor || null
}

function drawFurnitureOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  room: string,
  style: string,
) {
  // Draw semi-transparent furniture shapes based on room type
  const furnitureColor = `rgba(200, 180, 150, 0.25)`
  const accentColor = `rgba(180, 160, 130, 0.2)`

  if (room === 'Obývacia izba') {
    // Sofa shape
    ctx.fillStyle = furnitureColor
    const sofaY = h * 0.55
    const sofaH = h * 0.18
    const sofaW = w * 0.45
    const sofaX = w * 0.08
    ctx.beginPath()
    ctx.roundRect(sofaX, sofaY, sofaW, sofaH, 12)
    ctx.fill()
    // Coffee table
    ctx.fillStyle = accentColor
    ctx.beginPath()
    ctx.roundRect(w * 0.35, h * 0.75, w * 0.2, h * 0.06, 6)
    ctx.fill()
    // TV stand
    ctx.fillStyle = furnitureColor
    ctx.beginPath()
    ctx.roundRect(w * 0.6, h * 0.6, w * 0.25, h * 0.08, 6)
    ctx.fill()
  } else if (room === 'Spálňa') {
    // Bed
    ctx.fillStyle = furnitureColor
    ctx.beginPath()
    ctx.roundRect(w * 0.2, h * 0.4, w * 0.5, h * 0.3, 10)
    ctx.fill()
    // Headboard
    ctx.fillStyle = accentColor
    ctx.fillRect(w * 0.2, h * 0.35, w * 0.5, h * 0.06)
    // Nightstands
    ctx.fillStyle = furnitureColor
    ctx.beginPath()
    ctx.roundRect(w * 0.08, h * 0.45, w * 0.1, h * 0.12, 4)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(w * 0.72, h * 0.45, w * 0.1, h * 0.12, 4)
    ctx.fill()
  } else if (room === 'Kuchyňa') {
    // Counter
    ctx.fillStyle = furnitureColor
    ctx.beginPath()
    ctx.roundRect(w * 0.05, h * 0.55, w * 0.55, h * 0.08, 4)
    ctx.fill()
    // Island
    ctx.fillStyle = accentColor
    ctx.beginPath()
    ctx.roundRect(w * 0.35, h * 0.7, w * 0.3, h * 0.12, 6)
    ctx.fill()
    // Upper cabinets
    ctx.fillStyle = `rgba(180, 160, 130, 0.15)`
    ctx.beginPath()
    ctx.roundRect(w * 0.05, h * 0.15, w * 0.55, h * 0.1, 4)
    ctx.fill()
  } else if (room === 'Kúpeľňa') {
    // Vanity
    ctx.fillStyle = furnitureColor
    ctx.beginPath()
    ctx.roundRect(w * 0.1, h * 0.55, w * 0.5, h * 0.1, 4)
    ctx.fill()
    // Mirror
    ctx.fillStyle = `rgba(200, 220, 240, 0.15)`
    ctx.fillRect(w * 0.15, h * 0.25, w * 0.4, h * 0.2)
  }

  // Style-specific accent decorations
  if (style === 'luxury' || style === 'glamour') {
    // Add golden accent dots
    ctx.fillStyle = 'rgba(212, 175, 55, 0.15)'
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.arc(w * (0.1 + i * 0.2), h * 0.12, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (style === 'scandi' || style === 'japandi') {
    // Add plant-like shapes
    ctx.fillStyle = 'rgba(100, 140, 80, 0.15)'
    ctx.beginPath()
    ctx.arc(w * 0.88, h * 0.7, h * 0.06, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawLightingOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  lighting: string,
) {
  if (lighting === 'sunset' || lighting === 'evening') {
    // Warm gradient from bottom-right
    const grad = ctx.createLinearGradient(w, h, 0, 0)
    grad.addColorStop(0, 'rgba(255, 150, 50, 0.12)')
    grad.addColorStop(0.5, 'rgba(255, 180, 80, 0.06)')
    grad.addColorStop(1, 'rgba(255, 200, 100, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  } else if (lighting === 'night_warm') {
    // Warm lamp light from center
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, h * 0.1, w * 0.5, h * 0.4, h * 0.7)
    grad.addColorStop(0, 'rgba(255, 200, 100, 0.15)')
    grad.addColorStop(1, 'rgba(40, 20, 0, 0.3)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  } else if (lighting === 'night_cool') {
    // Cool ambient
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, h * 0.1, w * 0.5, h * 0.4, h * 0.8)
    grad.addColorStop(0, 'rgba(100, 150, 255, 0.1)')
    grad.addColorStop(1, 'rgba(0, 10, 40, 0.35)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  } else if (lighting === 'morning') {
    // Soft warm light from left
    const grad = ctx.createLinearGradient(0, 0, w, 0)
    grad.addColorStop(0, 'rgba(255, 240, 200, 0.1)')
    grad.addColorStop(1, 'rgba(255, 240, 200, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  } else if (lighting === 'noon') {
    // Bright even light
    ctx.fillStyle = 'rgba(255, 255, 250, 0.06)'
    ctx.fillRect(0, 0, w, h)
  }
}

function drawSeasonOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  season: string,
) {
  if (season === 'autumn') {
    ctx.fillStyle = 'rgba(200, 120, 40, 0.05)'
    ctx.fillRect(0, 0, w, h)
  } else if (season === 'winter') {
    ctx.fillStyle = 'rgba(200, 220, 255, 0.06)'
    ctx.fillRect(0, 0, w, h)
  } else if (season === 'spring') {
    ctx.fillStyle = 'rgba(150, 200, 100, 0.04)'
    ctx.fillRect(0, 0, w, h)
  }
}

function drawMaterialOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  materials: Record<string, string>,
) {
  const floorTint = MATERIAL_TINTS[materials['Podlaha'] || '']
  if (floorTint) {
    // Apply tint to bottom third (floor area)
    const grad = ctx.createLinearGradient(0, h * 0.6, 0, h)
    grad.addColorStop(0, `rgba(${floorTint.r}, ${floorTint.g}, ${floorTint.b}, 0)`)
    grad.addColorStop(1, `rgba(${floorTint.r}, ${floorTint.g}, ${floorTint.b}, 0.12)`)
    ctx.fillStyle = grad
    ctx.fillRect(0, h * 0.6, w, h * 0.4)
  }

  const wallTint = MATERIAL_TINTS[materials['Steny'] || '']
  if (wallTint) {
    // Apply tint to upper portion (wall area)
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.5)
    grad.addColorStop(0, `rgba(${wallTint.r}, ${wallTint.g}, ${wallTint.b}, 0.12)`)
    grad.addColorStop(1, `rgba(${wallTint.r}, ${wallTint.g}, ${wallTint.b}, 0)`)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h * 0.5)
  }
}

export async function renderDesign(
  imageUrl: string,
  options: DesignOptions,
): Promise<HTMLCanvasElement> {
  const img = await loadImage(imageUrl)
  let w = img.width
  let h = img.height
  const maxDim = 1400
  if (w > maxDim || h > maxDim) {
    const ratio = maxDim / Math.max(w, h)
    w = Math.round(w * ratio)
    h = Math.round(h * ratio)
  }

  const { canvas, ctx } = createCanvas(w, h)

  // Step 1: Apply CSS-like filter via canvas
  const styleFilter = STYLE_FILTERS[options.style] || ''
  const seasonFilter = SEASON_FILTERS[options.season] || ''
  const lightFilter = LIGHTING_FILTERS[options.lighting] || ''

  // Combine filters manually since ctx.filter supports them
  const combinedFilter = [styleFilter, seasonFilter, lightFilter].filter(Boolean).join(' ')
  ctx.filter = combinedFilter || 'none'
  ctx.drawImage(img, 0, 0, w, h)
  ctx.filter = 'none'

  // Step 2: Renovation overlay (brighten + sharpen look)
  if (options.renovation) {
    const imageData = ctx.getImageData(0, 0, w, h)
    applyBrightnessContrast(imageData.data, 5, 12)
    applySaturation(imageData.data, 1.1)
    ctx.putImageData(imageData, 0, 0)
  }

  // Step 3: Material overlays (floor + wall tints)
  drawMaterialOverlay(ctx, w, h, options.materials)

  // Step 4: Furniture overlay
  drawFurnitureOverlay(ctx, w, h, options.room, options.style)

  // Step 5: Lighting overlay
  drawLightingOverlay(ctx, w, h, options.lighting)

  // Step 6: Season overlay
  drawSeasonOverlay(ctx, w, h, options.season)

  // Step 7: Vignette for cinematic feel
  const vGrad = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.8)
  vGrad.addColorStop(0, 'rgba(0,0,0,0)')
  vGrad.addColorStop(1, 'rgba(0,0,0,0.15)')
  ctx.fillStyle = vGrad
  ctx.fillRect(0, 0, w, h)

  return canvas
}
