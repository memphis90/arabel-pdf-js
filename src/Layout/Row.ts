import type { ColDef, DocElement } from '../types.js'
import { Col } from './Col.js'
import type { Document } from '../Document.js'

/**
 * A 12-column grid row inside a Document. Mirrors Row.php.
 *
 * Returned by Document.row(). Open columns with col(span),
 * add content, close with endCol(), then close row with endRow().
 */
export class Row {
  private readonly _doc: Document
  private readonly _cols: ColDef[] = []

  constructor(doc: Document) {
    this._doc = doc
  }

  /** Open a column spanning `span` units of the 12-column grid. */
  col(span: number): Col {
    return new Col(this, span)
  }

  /** @internal Called by Col.endCol() */
  _pushCol(span: number, elements: DocElement[]): void {
    this._cols.push({ span, elements })
  }

  /** Close the row, add it to the Document, return to Document. */
  endRow(): Document {
    this._doc._addElement({ type: 'row', cols: this._cols })
    return this._doc
  }
}
