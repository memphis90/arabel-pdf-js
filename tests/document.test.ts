import { describe, it, expect } from 'vitest'
import { Document, DocumentStyle } from '../src/index.js'

describe('Document builder', () => {
  it('auto-creates a page on first element', () => {
    const doc = new Document()
    doc.p('hello')
    expect(doc.toAst().pages).toHaveLength(1)
  })

  it('builds basic typography elements', () => {
    const doc = new Document()
    doc.h1('Title').h2('Sub').p('Para').b('Bold').i('Italic').bi('Both').hr().spacer(6)
    const els = doc.toAst().pages[0].elements
    expect(els).toHaveLength(8)
    expect(els[0]).toEqual({ type: 'h1', text: 'Title' })
    expect(els[6]).toEqual({ type: 'hr' })
    expect(els[7]).toEqual({ type: 'spacer', height: 6 })
  })

  it('supports multiple pages via addPage()', () => {
    const doc = new Document()
    doc.addPage().h1('Page 1').addPage().h1('Page 2')
    expect(doc.toAst().pages).toHaveLength(2)
    expect(doc.toAst().pages[1].elements[0]).toEqual({ type: 'h1', text: 'Page 2' })
  })

  it('builds a two-column row', () => {
    const doc = new Document()
    doc.row().col(6).p('Left').endCol().col(6).p('Right').endRow()
    const row = doc.toAst().pages[0].elements[0]
    expect(row.type).toBe('row')
    if (row.type === 'row') {
      expect(row.cols).toHaveLength(2)
      expect(row.cols[0]).toEqual({ span: 6, elements: [{ type: 'p', text: 'Left' }] })
      expect(row.cols[1]).toEqual({ span: 6, elements: [{ type: 'p', text: 'Right' }] })
    }
  })

  it('supports multiple elements per column', () => {
    const doc = new Document()
    doc.row().col(12).h1('Title').p('Subtitle').hr().endRow()
    const row = doc.toAst().pages[0].elements[0]
    if (row.type === 'row') {
      expect(row.cols[0].elements).toHaveLength(3)
    }
  })

  it('Col.endRow() is sugar for endCol().endRow()', () => {
    const doc = new Document()
    doc.row().col(12).p('Only col').endRow()
    doc.p('After row')
    expect(doc.toAst().pages[0].elements).toHaveLength(2)
  })

  it('builds a table with all options', () => {
    const doc = new Document()
    doc.table(['Name', 'Qty', 'Price'])
      .widths([4, 1, 2])
      .align(['L', 'C', 'R'])
      .tr(['Service A', '1', '€ 600'])
      .tr(['Service B', '2', '€ 300'])
      .endTable()
    const el = doc.toAst().pages[0].elements[0]
    expect(el.type).toBe('table')
    if (el.type === 'table') {
      expect(el.headers).toEqual(['Name', 'Qty', 'Price'])
      expect(el.rows).toHaveLength(2)
      expect(el.widths).toEqual([4, 1, 2])
      expect(el.aligns).toEqual(['L', 'C', 'R'])
    }
  })

  it('builds a panel with bg/fg/padding', () => {
    const doc = new Document()
    doc.panel().bg([240, 240, 255]).fg([20, 20, 80]).padding(5).h2('Note').p('Content').endPanel()
    const el = doc.toAst().pages[0].elements[0]
    expect(el.type).toBe('panel')
    if (el.type === 'panel') {
      expect(el.bg).toEqual([240, 240, 255])
      expect(el.fg).toEqual([20, 20, 80])
      expect(el.padding).toBe(5)
      expect(el.elements).toHaveLength(2)
    }
  })

  it('serializes and round-trips through JSON', () => {
    const doc = new Document()
    doc.h1('Hello').table(['A', 'B']).tr(['x', 'y']).endTable()
    const json   = doc.toJson()
    const parsed = JSON.parse(json)
    expect(parsed.pages[0].elements[0].type).toBe('h1')
    expect(parsed.pages[0].elements[1].type).toBe('table')
  })

  it('reflects custom DocumentStyle in AST', () => {
    const style = new DocumentStyle().h1(24, [255, 0, 0], 'B', 18)
    const doc   = new Document(style)
    doc.h1('Styled')
    const ast = doc.toAst()
    expect(ast.style.h1?.size).toBe(24)
    expect(ast.style.h1?.color).toEqual([255, 0, 0])
    expect(ast.style.h1?.spacing).toBe(18)
  })

  it('builds a complete invoice-like document', () => {
    const doc = new Document()
    doc
      .h1('INVOICE')
      .p('# INV-2026-001')
      .hr()
      .row()
        .col(6).p('Bill to: {{clientName}}').endCol()
        .col(6).p('Due: {{dueDate}}').endRow()
      .table(['Description', 'Qty', 'Amount'])
        .widths([5, 1, 2])
        .align(['L', 'C', 'R'])
        .tr(['Arabel PDF License', '1', '€ 49,00'])
        .tr(['', 'Total', '€ 49,00'])
      .endTable()

    const ast = doc.toAst()
    expect(ast.pages[0].elements).toHaveLength(5)
  })
})
