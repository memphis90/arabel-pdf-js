import type { TableElement } from '../types.js'
import type { Document } from '../Document.js'

/**
 * Table builder inside a Document. Mirrors Table.php.
 *
 * Returned by Document.table(headers). Buffer data rows with tr(),
 * optionally set widths() and align(), then call endTable().
 *
 * Example:
 *   doc.table(['Product', 'Qty', 'Price'])
 *     .widths([4, 1, 2])
 *     .align(['L', 'C', 'R'])
 *     .tr(['Arabel PDF', '1', '€ 49'])
 *     .tr(['Arabel Builder', '1', '€ 99'])
 *   .endTable()
 */
export class Table {
  private readonly _doc: Document
  private readonly _headers: string[]
  private readonly _rows: string[][] = []
  private _widths?: number[]
  private _aligns?: string[]

  constructor(doc: Document, headers: string[]) {
    this._doc     = doc
    this._headers = headers
  }

  /** Add a data row. */
  tr(cells: string[]): this { this._rows.push(cells); return this }

  /** Set column widths as proportional weights (e.g. [3,1,1] → 60%/20%/20%). */
  widths(proportions: number[]): this { this._widths = proportions; return this }

  /** Set per-column alignment: 'L' | 'C' | 'R'. */
  align(aligns: string[]): this { this._aligns = aligns; return this }

  /** Flush to Document and return to Document. */
  endTable(): Document {
    const el: TableElement = { type: 'table', headers: this._headers, rows: this._rows }
    if (this._widths) el.widths = this._widths
    if (this._aligns) el.aligns = this._aligns
    this._doc._addElement(el)
    return this._doc
  }
}
