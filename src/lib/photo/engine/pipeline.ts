import { PhotoFilter } from "./context"
import { PhotoContext } from "./PhotoContext"

export class PhotoPipeline {

  private filters: PhotoFilter[] = []

  register(filter: PhotoFilter): void {
    this.filters.push(filter)
  }

  async execute(context: PhotoContext): Promise<void> {

    for (const filter of this.filters) {

      if (!filter.enabled(context))
        continue

      await filter.execute(context)

    }

  }

}