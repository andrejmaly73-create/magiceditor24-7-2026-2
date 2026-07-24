export interface StampRegion {
  x: number
  y: number
  width: number
  height: number
}

function brightness(
  r: number,
  g: number,
  b: number
) {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

export function detectStampRegions(
  imageData: ImageData
): StampRegion[] {

  const data = imageData.data

  const w = imageData.width
  const h = imageData.height

  const visited = new Uint8Array(w * h)

  const regions: StampRegion[] = []

  const threshold = 235

  const minPixels = 60

  for (let y = 0; y < h; y++) {

    for (let x = 0; x < w; x++) {

      const p = y * w + x

      if (visited[p])
        continue

      const i = p * 4

      const l = brightness(
        data[i],
        data[i + 1],
        data[i + 2]
      )

      if (l < threshold)
        continue

      const queue = [[x, y]]

      visited[p] = 1

      let minX = x
      let minY = y

      let maxX = x
      let maxY = y

      let pixels = 0

      while (queue.length) {

        const node = queue.pop()

        if (!node)
          break

        const [cx, cy] = node

        pixels++

        if (cx < minX) minX = cx
        if (cy < minY) minY = cy

        if (cx > maxX) maxX = cx
        if (cy > maxY) maxY = cy

        const neighbors = [

          [cx - 1, cy],
          [cx + 1, cy],
          [cx, cy - 1],
          [cx, cy + 1]

        ]

        for (const [nx, ny] of neighbors) {

          if (
            nx < 0 ||
            ny < 0 ||
            nx >= w ||
            ny >= h
          )
            continue

          const np = ny * w + nx

          if (visited[np])
            continue

          const ni = np * 4

          const nl = brightness(

            data[ni],
            data[ni + 1],
            data[ni + 2]

          )

          if (nl < threshold)
            continue

          visited[np] = 1

          queue.push([nx, ny])

        }

      }

      if (pixels < minPixels)
        continue

      regions.push({

        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1

      })

    }

  }

  return regions

}