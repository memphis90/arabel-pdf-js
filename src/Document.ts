import type { DocElement, DocAst, PageDef } from './types.js'
import { DocumentStyle } from './DocumentStyle.js'
import { Row }   from './Layout/Row.js'
import { Table } from './Layout/Table.js'
import { Panel } from './Layout/Panel.js'
import { HtmlRenderer } from './renderers/HtmlRenderer.js'
import { JsonRenderer } from './renderers/JsonRenderer.js'

/**
 * High-level document builder — mirrors Document.php.
 *
 * Builds an in-memory AST instead of rendering directly, enabling
 * multiple output targets: HTML (preview), JSON (PHP handoff), and
 * in future versions a JS PDF renderer.
 *
 * Example:
 *   const doc = new Document()
 *   doc.h1('INVOICE')
 *      .p('# INV-001')
 *      .hr()
 *      .row().col(6).p('Bill to: Acme Corp').col(6).p('Due: 2026-02-01').endRow()
 *      .table(['Description', 'Amount'])
 *        .tr(['Service A', '€ 600'])
 *        .align(['L', 'R'])
 *      .endTable()
 *
 *   doc.toHtml({ clientName: 'Acme Corp' })  // → HTML string for preview
 *   doc.toJson(2)                             // → JSON for PHP Document::fromJson()
 */
export class Document {
  private readonly _style: DocumentStyle
  private readonly _pages: PageDef[] = []

  constructor(style?: DocumentStyle) {
    this._style = style ?? new DocumentStyle()
  }

  static create(style?: DocumentStyle): Document {
    return new Document(style)
  }

  // ── Style ──────────────────────────────────────────────────────

  style(): DocumentStyle { return this._style }

  // ── Pages ──────────────────────────────────────────────────────

  addPage(): this {
    this._pages.push({ elements: [] })
    return this
  }

  private get _page(): PageDef {
    if (this._pages.length === 0) this._pages.push({ elements: [] })
    return this._pages[this._pages.length - 1]
  }

  /** @internal Used by Row, Table, Panel to push completed elements. */
  _addElement(el: DocElement): this {
    this._page.elements.push(el)
    return this
  }

  // ── Typography ─────────────────────────────────────────────────

  h1(text: string):   this { return this._addElement({ type: 'h1',   text }) }
  h2(text: string):   this { return this._addElement({ type: 'h2',   text }) }
  p(text: string):    this { return this._addElement({ type: 'p',    text }) }
  b(text: string):    this { return this._addElement({ type: 'b',    text }) }
  i(text: string):    this { return this._addElement({ type: 'i',    text }) }
  bi(text: string):   this { return this._addElement({ type: 'bi',   text }) }
  text(text: string): this { return this._addElement({ type: 'text', text }) }

  hr():                     this { return this._addElement({ type: 'hr'              }) }
  spacer(height?: number):  this { return this._addElement({ type: 'spacer', height  }) }

  // ── Layout ─────────────────────────────────────────────────────

  row():                    Row   { return new Row(this)          }
  table(headers: string[]): Table { return new Table(this, headers) }
  panel():                  Panel { return new Panel(this)        }

  // ── Output ─────────────────────────────────────────────────────

  toAst(): DocAst {
    return { style: this._style.toConfig(), pages: this._pages }
  }

  /** Serialize to JSON. Pass `indent` for pretty-printing. */
  toJson(indent?: number): string {
    return new JsonRenderer().render(this.toAst(), indent)
  }

  /**
   * Render to an HTML string for canvas preview.
   * Pass `vars` to resolve `{{varName}}` placeholders.
   */
  toHtml(vars?: Record<string, string>): string {
    return new HtmlRenderer(this._style, vars).render(this.toAst())
  }
}
