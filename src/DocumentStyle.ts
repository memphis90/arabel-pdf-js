import type { RGB, DocumentStyleConfig } from './types.js'

/**
 * Visual style configuration — mirrors DocumentStyle.php.
 * All sizes in pt, spacing in mm, colors as [r, g, b] 0-255.
 */
export class DocumentStyle {
  // ── Headings ──────────────────────────────────────────────────
  h1Size    = 20;  h1Color: RGB = [33,  33,  33];  h1Spacing = 14; h1Style = 'B'
  h2Size    = 14;  h2Color: RGB = [80,  80,  80];  h2Spacing = 10; h2Style = ''

  // ── Paragraph ─────────────────────────────────────────────────
  pSize     = 10;  pColor:  RGB = [100, 100, 100]; pSpacing  = 7;  pStyle  = ''

  // ── Horizontal rule ────────────────────────────────────────────
  hrColor: RGB = [200, 200, 200]; hrSpacing = 4

  // ── Table ──────────────────────────────────────────────────────
  tableHeadBg: RGB = [41,  98,  255]
  tableHeadFg: RGB = [255, 255, 255]
  tableHeadH       = 8
  tableRowFg:  RGB = [60,  60,  60]
  tableAltBg:  RGB = [245, 247, 255]
  tableRowH        = 7

  // ── Fluent configurators (mirror PHP API) ──────────────────────

  h1(size: number, color?: RGB, style = 'B', spacing = 14): this {
    this.h1Size = size; this.h1Spacing = spacing; this.h1Style = style
    if (color) this.h1Color = color
    return this
  }

  h2(size: number, color?: RGB, style = '', spacing = 10): this {
    this.h2Size = size; this.h2Spacing = spacing; this.h2Style = style
    if (color) this.h2Color = color
    return this
  }

  p(size: number, color?: RGB, style = '', spacing = 7): this {
    this.pSize = size; this.pSpacing = spacing; this.pStyle = style
    if (color) this.pColor = color
    return this
  }

  // ── Serialization ──────────────────────────────────────────────

  toConfig(): DocumentStyleConfig {
    return {
      h1:    { size: this.h1Size, color: this.h1Color, style: this.h1Style, spacing: this.h1Spacing },
      h2:    { size: this.h2Size, color: this.h2Color, style: this.h2Style, spacing: this.h2Spacing },
      p:     { size: this.pSize,  color: this.pColor,  style: this.pStyle,  spacing: this.pSpacing  },
      hr:    { color: this.hrColor, spacing: this.hrSpacing },
      table: {
        headBg: this.tableHeadBg, headFg: this.tableHeadFg, headH: this.tableHeadH,
        rowFg:  this.tableRowFg,  altBg:  this.tableAltBg,  rowH:  this.tableRowH,
      },
    }
  }

  static fromConfig(cfg: DocumentStyleConfig): DocumentStyle {
    const s = new DocumentStyle()
    if (cfg.h1) {
      if (cfg.h1.size    != null) s.h1Size    = cfg.h1.size
      if (cfg.h1.color   != null) s.h1Color   = cfg.h1.color
      if (cfg.h1.style   != null) s.h1Style   = cfg.h1.style
      if (cfg.h1.spacing != null) s.h1Spacing = cfg.h1.spacing
    }
    if (cfg.h2) {
      if (cfg.h2.size    != null) s.h2Size    = cfg.h2.size
      if (cfg.h2.color   != null) s.h2Color   = cfg.h2.color
      if (cfg.h2.style   != null) s.h2Style   = cfg.h2.style
      if (cfg.h2.spacing != null) s.h2Spacing = cfg.h2.spacing
    }
    if (cfg.p) {
      if (cfg.p.size    != null) s.pSize    = cfg.p.size
      if (cfg.p.color   != null) s.pColor   = cfg.p.color
      if (cfg.p.style   != null) s.pStyle   = cfg.p.style
      if (cfg.p.spacing != null) s.pSpacing = cfg.p.spacing
    }
    if (cfg.hr) {
      if (cfg.hr.color   != null) s.hrColor   = cfg.hr.color
      if (cfg.hr.spacing != null) s.hrSpacing = cfg.hr.spacing
    }
    if (cfg.table) {
      if (cfg.table.headBg != null) s.tableHeadBg = cfg.table.headBg
      if (cfg.table.headFg != null) s.tableHeadFg = cfg.table.headFg
      if (cfg.table.headH  != null) s.tableHeadH  = cfg.table.headH
      if (cfg.table.rowFg  != null) s.tableRowFg  = cfg.table.rowFg
      if (cfg.table.altBg  != null) s.tableAltBg  = cfg.table.altBg
      if (cfg.table.rowH   != null) s.tableRowH   = cfg.table.rowH
    }
    return s
  }
}
