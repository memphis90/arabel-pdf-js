import type { DocAst, DocElement, ColDef, TableElement, PanelElement, RGB } from '../types.js'
import { DocumentStyle } from '../DocumentStyle.js'

/**
 * Renders a DocAst to an HTML string.
 * Output is self-contained (inline styles only, no external CSS).
 * Dimensions use mm to match the PDF coordinate system.
 */
export class HtmlRenderer {
  private readonly s: DocumentStyle
  private readonly vars: Record<string, string>

  constructor(style: DocumentStyle, vars: Record<string, string> = {}) {
    this.s    = style
    this.vars = vars
  }

  render(ast: DocAst): string {
    const pages = ast.pages.map(page =>
      `<div class="apdf-page" style="${this.pageStyle()}">\n${
        page.elements.map(el => this.el(el)).join('\n')
      }\n</div>`
    ).join('\n')
    return `<div class="apdf-doc" style="font-family:Helvetica,Arial,sans-serif;box-sizing:border-box">\n${pages}\n</div>`
  }

  // ── Element dispatch ───────────────────────────────────────────

  private el(node: DocElement): string {
    const s = this.s
    switch (node.type) {
      case 'h1':
        return `<div style="${this.ts(s.h1Size, s.h1Color, s.h1Style, s.h1Spacing)}">${this.esc(node.text)}</div>`
      case 'h2':
        return `<div style="${this.ts(s.h2Size, s.h2Color, s.h2Style, s.h2Spacing)}">${this.esc(node.text)}</div>`
      case 'p':
      case 'text':
        return `<div style="${this.ts(s.pSize, s.pColor, s.pStyle, s.pSpacing)}">${this.esc(node.text)}</div>`
      case 'b':
        return `<div style="${this.ts(s.pSize, s.pColor, 'B',  s.pSpacing)}">${this.esc(node.text)}</div>`
      case 'i':
        return `<div style="${this.ts(s.pSize, s.pColor, 'I',  s.pSpacing)}">${this.esc(node.text)}</div>`
      case 'bi':
        return `<div style="${this.ts(s.pSize, s.pColor, 'BI', s.pSpacing)}">${this.esc(node.text)}</div>`
      case 'hr':
        return `<div style="border:none;border-top:0.4px solid ${this.rgb(s.hrColor)};margin:${(s.hrSpacing / 2).toFixed(1)}mm 0"></div>`
      case 'spacer':
        return `<div style="height:${node.height ?? s.hrSpacing}mm"></div>`
      case 'row':
        return this.renderRow(node.cols)
      case 'table':
        return this.renderTable(node)
      case 'panel':
        return this.renderPanel(node)
      default:
        return ''
    }
  }

  // ── Row / Col ──────────────────────────────────────────────────

  private renderRow(cols: ColDef[]): string {
    const total = cols.reduce((s, c) => s + c.span, 0) || 12
    const cells = cols.map(col => {
      const pct = (col.span / total * 100).toFixed(2)
      const inner = col.elements.map(e => this.el(e)).join('\n')
      return `<div style="width:${pct}%;box-sizing:border-box;padding:0 1.5mm;vertical-align:top">${inner}</div>`
    }).join('\n')
    return `<div style="display:flex;width:100%">\n${cells}\n</div>`
  }

  // ── Table ──────────────────────────────────────────────────────

  private renderTable(node: TableElement): string {
    const s        = this.s
    const colCount = node.headers.length
    const props    = node.widths ?? Array<number>(colCount).fill(1)
    const total    = props.reduce((a, b) => a + b, 0)
    const widths   = props.map(p => (p / total * 100).toFixed(2) + '%')
    const aligns   = node.aligns ?? Array<string>(colCount).fill('L')
    const amap: Record<string, string> = { L: 'left', C: 'center', R: 'right' }

    const headCells = node.headers.map((h, ci) =>
      `<div style="width:${widths[ci]};padding:2mm 3mm;font-size:9pt;font-weight:700;color:${this.rgb(s.tableHeadFg)};text-align:${amap[aligns[ci]] ?? 'left'};box-sizing:border-box;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${this.esc(h)}</div>`
    ).join('')
    const headRow = `<div style="display:flex;background:${this.rgb(s.tableHeadBg)}">${headCells}</div>`

    const dataRows = node.rows.map((row, ri) => {
      const bg = ri % 2 === 1 ? this.rgb(s.tableAltBg) : '#ffffff'
      const cells = row.map((cell, ci) =>
        `<div style="width:${widths[ci]};padding:1.5mm 3mm;font-size:9pt;color:${this.rgb(s.tableRowFg)};text-align:${amap[aligns[ci]] ?? 'left'};box-sizing:border-box;border-top:0.3px solid #e0e0e0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${this.esc(String(cell ?? ''))}</div>`
      ).join('')
      return `<div style="display:flex;background:${bg}">${cells}</div>`
    }).join('')

    return `<div style="width:100%;border:0.4px solid #c8c8c8;border-radius:2px;overflow:hidden;margin-bottom:${(s.pSpacing / 2).toFixed(1)}mm">${headRow}${dataRows}</div>`
  }

  // ── Panel ──────────────────────────────────────────────────────

  private renderPanel(node: PanelElement): string {
    const bg  = node.bg      != null ? this.rgb(node.bg)  : '#f5f5f5'
    const fg  = node.fg      != null ? this.rgb(node.fg)  : 'inherit'
    const pad = node.padding != null ? node.padding        : 4
    const inner = node.elements.map(e => this.el(e)).join('\n')
    return `<div style="background:${bg};color:${fg};padding:${pad}mm;margin-bottom:4mm;border-radius:2px">${inner}</div>`
  }

  // ── Helpers ────────────────────────────────────────────────────

  /** Build a text inline-style string from size/color/style/spacing. */
  private ts(size: number, color: RGB, style: string, spacing: number): string {
    const fw = style.includes('B') ? '700' : '400'
    const fi = style.includes('I') ? 'italic' : 'normal'
    return `font-size:${size}pt;color:${this.rgb(color)};font-weight:${fw};font-style:${fi};margin-bottom:${(spacing / 3).toFixed(1)}mm;line-height:1.4`
  }

  private pageStyle(): string {
    return 'width:210mm;min-height:297mm;padding:15mm;box-sizing:border-box;background:#fff;color:#212121'
  }

  private rgb(c: RGB): string {
    return `rgb(${c[0]},${c[1]},${c[2]})`
  }

  private esc(raw: string): string {
    return this.resolveVars(raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  private resolveVars(s: string): string {
    return s.replace(/\{\{(\w+)\}\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(this.vars, k) ? this.vars[k] : `[${k}]`
    )
  }
}
