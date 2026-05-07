import type { DocElement, PanelElement, RGB } from '../types.js'
import type { Document } from '../Document.js'

/**
 * A colored, padded content block. Mirrors Panel.php.
 *
 * Example:
 *   doc.panel()
 *     .bg([240, 248, 255])
 *     .fg([20, 20, 80])
 *     .padding(5)
 *     .h2('Note')
 *     .p('This invoice is subject to VAT.')
 *   .endPanel()
 */
export class Panel {
  private readonly _doc: Document
  private readonly _elements: DocElement[] = []
  private _bg?: RGB
  private _fg?: RGB
  private _padding?: number

  constructor(doc: Document) {
    this._doc = doc
  }

  bg(color: RGB):      this { this._bg      = color; return this }
  fg(color: RGB):      this { this._fg      = color; return this }
  padding(mm: number): this { this._padding = mm;    return this }

  h1(text: string):   this { this._elements.push({ type: 'h1',   text }); return this }
  h2(text: string):   this { this._elements.push({ type: 'h2',   text }); return this }
  p(text: string):    this { this._elements.push({ type: 'p',    text }); return this }
  b(text: string):    this { this._elements.push({ type: 'b',    text }); return this }
  i(text: string):    this { this._elements.push({ type: 'i',    text }); return this }
  bi(text: string):   this { this._elements.push({ type: 'bi',   text }); return this }
  text(text: string): this { this._elements.push({ type: 'text', text }); return this }
  hr():               this { this._elements.push({ type: 'hr'         }); return this }
  spacer(height?: number): this { this._elements.push({ type: 'spacer', height }); return this }

  endPanel(): Document {
    const el: PanelElement = { type: 'panel', elements: this._elements }
    if (this._bg      != null) el.bg      = this._bg
    if (this._fg      != null) el.fg      = this._fg
    if (this._padding != null) el.padding = this._padding
    this._doc._addElement(el)
    return this._doc
  }
}
