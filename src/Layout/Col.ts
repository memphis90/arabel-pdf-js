import type { DocElement } from '../types.js'
import type { Row } from './Row.js'
import type { Document } from '../Document.js'

/**
 * A column cell inside a Row. Mirrors Col.php but supports multiple elements.
 *
 * PHP API (one element per col, content method returns Row):
 *   doc.row().col(8).p('Left').col(4).h2('Right').endRow()
 *
 * JS extension (multiple elements per col via endCol()):
 *   doc.row().col(8).h1('Title').p('Subtitle').endCol().col(4).p('Side').endRow()
 */
export class Col {
  private readonly _row: Row
  private readonly _span: number
  private readonly _elements: DocElement[] = []

  constructor(row: Row, span: number) {
    this._row  = row
    this._span = span
  }

  // ── Content (each returns this for chaining multiple elements) ──

  h1(text: string):   this { this._elements.push({ type: 'h1',   text }); return this }
  h2(text: string):   this { this._elements.push({ type: 'h2',   text }); return this }
  p(text: string):    this { this._elements.push({ type: 'p',    text }); return this }
  b(text: string):    this { this._elements.push({ type: 'b',    text }); return this }
  i(text: string):    this { this._elements.push({ type: 'i',    text }); return this }
  bi(text: string):   this { this._elements.push({ type: 'bi',   text }); return this }
  text(text: string): this { this._elements.push({ type: 'text', text }); return this }
  hr():               this { this._elements.push({ type: 'hr'         }); return this }
  spacer(height?: number): this { this._elements.push({ type: 'spacer', height }); return this }

  // ── Close ───────────────────────────────────────────────────────

  /** Close column and return to Row for more columns. */
  endCol(): Row {
    this._row._pushCol(this._span, this._elements)
    return this._row
  }

  /** Sugar: close column and close the row in one call. */
  endRow(): Document {
    return this.endCol().endRow()
  }
}
