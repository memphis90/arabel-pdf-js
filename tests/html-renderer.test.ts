import { describe, it, expect } from 'vitest'
import { Document, DocumentStyle } from '../src/index.js'

describe('HtmlRenderer', () => {
  it('outputs a wrapping apdf-doc div', () => {
    const html = new Document().p('x').toHtml()
    expect(html).toContain('class="apdf-doc"')
    expect(html).toContain('class="apdf-page"')
  })

  it('renders h1 font size from style', () => {
    const html = new Document().h1('Hello').toHtml()
    expect(html).toContain('Hello')
    expect(html).toContain('20pt')
  })

  it('renders h2 with correct size', () => {
    const html = new Document().h2('Sub').toHtml()
    expect(html).toContain('14pt')
  })

  it('resolves {{vars}} placeholders', () => {
    const doc  = new Document()
    doc.p('Hello {{name}}, invoice {{invoiceNumber}}')
    const html = doc.toHtml({ name: 'Alessio', invoiceNumber: 'INV-001' })
    expect(html).toContain('Hello Alessio, invoice INV-001')
    expect(html).not.toContain('{{')
  })

  it('replaces unknown vars with [varName]', () => {
    const html = new Document().p('Dear {{unknown}}').toHtml()
    expect(html).toContain('[unknown]')
  })

  it('escapes HTML in text content', () => {
    const html = new Document().p('<script>alert(1)</script>').toHtml()
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('renders hr with style color', () => {
    const html = new Document().hr().toHtml()
    expect(html).toContain('border-top')
    expect(html).toContain('rgb(200,200,200)')
  })

  it('renders spacer with correct height', () => {
    const html = new Document().spacer(10).toHtml()
    expect(html).toContain('height:10mm')
  })

  it('renders row with percentage widths', () => {
    const doc = new Document()
    doc.row().col(8).p('Main').endCol().col(4).p('Side').endRow()
    const html = doc.toHtml()
    expect(html).toContain('66.67%')
    expect(html).toContain('33.33%')
    expect(html).toContain('Main')
    expect(html).toContain('Side')
  })

  it('renders table with header row and data rows', () => {
    const doc = new Document()
    doc.table(['Product', 'Price'])
      .tr(['Arabel PDF', '€ 49'])
      .tr(['Arabel Builder', '€ 99'])
      .endTable()
    const html = doc.toHtml()
    expect(html).toContain('Product')
    expect(html).toContain('Price')
    expect(html).toContain('Arabel PDF')
    expect(html).toContain('€ 49')
    // header bg color
    expect(html).toContain('rgb(41,98,255)')
  })

  it('renders table column alignments', () => {
    const doc = new Document()
    doc.table(['Label', 'Amount'])
      .align(['L', 'R'])
      .tr(['Service', '€ 100'])
      .endTable()
    const html = doc.toHtml()
    expect(html).toContain('text-align:right')
    expect(html).toContain('text-align:left')
  })

  it('renders panel with bg/fg colors', () => {
    const doc = new Document()
    doc.panel().bg([240, 240, 255]).fg([20, 20, 80]).p('Note').endPanel()
    const html = doc.toHtml()
    expect(html).toContain('rgb(240,240,255)')
    expect(html).toContain('rgb(20,20,80)')
    expect(html).toContain('Note')
  })

  it('applies custom DocumentStyle colors to output', () => {
    const style = new DocumentStyle().h1(22, [200, 0, 50])
    const html  = new Document(style).h1('Red Title').toHtml()
    expect(html).toContain('rgb(200,0,50)')
    expect(html).toContain('22pt')
  })

  it('renders a full invoice with vars', () => {
    const doc = new Document()
    doc
      .h1('INVOICE')
      .p('# {{invoiceNumber}}')
      .hr()
      .row().col(6).p('{{clientName}}').endCol().col(6).p('Due: {{dueDate}}').endRow()
      .table(['Description', 'Amount'])
        .tr(['Service A', '€ 600'])
      .endTable()

    const html = doc.toHtml({
      invoiceNumber: 'INV-001',
      clientName:    'Acme Corp',
      dueDate:       '2026-02-28',
    })

    expect(html).toContain('INV-001')
    expect(html).toContain('Acme Corp')
    expect(html).toContain('2026-02-28')
    expect(html).toContain('Service A')
  })
})
