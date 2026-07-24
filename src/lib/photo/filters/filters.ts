import { clamp, luminance } from "../helpers"

export function applyBrightnessContrast(
  data: Uint8ClampedArray,
  brightness: number,
  contrast: number
) {

  const factor =
    (259 * (contrast + 255)) /
    (255 * (259 - contrast))

  for (let i = 0; i < data.length; i += 4) {

    data[i] = clamp(
      factor * (data[i] - 128) + 128 + brightness
    )

    data[i + 1] = clamp(
      factor * (data[i + 1] - 128) + 128 + brightness
    )

    data[i + 2] = clamp(
      factor * (data[i + 2] - 128) + 128 + brightness
    )

  }

}

export function applyWhiteBalance(
  data: Uint8ClampedArray,
  temperature: number,
  tint: number
) {

  for (let i = 0; i < data.length; i += 4) {

    data[i] = clamp(data[i] + temperature)

    data[i + 1] = clamp(data[i + 1] + tint)

    data[i + 2] = clamp(data[i + 2] - temperature)

  }

}

export function applySaturation(
  data: Uint8ClampedArray,
  amount: number
) {

  for (let i = 0; i < data.length; i += 4) {

    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    const gray = luminance(r, g, b)

    data[i] = clamp(gray + (r - gray) * amount)
    data[i + 1] = clamp(gray + (g - gray) * amount)
    data[i + 2] = clamp(gray + (b - gray) * amount)

  }

}