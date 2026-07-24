import { PhotoFilter } from "../engine/context"
import { PhotoContext } from "../engine/PhotoContext"

export abstract class BaseFilter implements PhotoFilter {

  abstract readonly name: string

  abstract enabled(context: PhotoContext): boolean

  protected abstract process(
    context: PhotoContext
  ): void | Promise<void>

  async execute(context: PhotoContext): Promise<void> {

    const start = performance.now()

    try {

      await this.process(context)

      context.addOperation(this.name)

    } catch (error) {

      console.error(
        `[${this.name}] failed`,
        error
      )

      throw error

    } finally {

      const elapsed = performance.now() - start

      console.log(
        `[PhotoEngine] ${this.name}: ${elapsed.toFixed(1)} ms`
      )

    }

  }

}