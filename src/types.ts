export type RGB = [number, number, number]

export interface TextElement {
  type: 'h1' | 'h2' | 'p' | 'b' | 'i' | 'bi' | 'text'
  text: string
}

export interface HrElement {
  type: 'hr'
}

export interface SpacerElement {
  type: 'spacer'
  height?: number
}

export interface ColDef {
  span: number
  elements: DocElement[]
}

export interface RowElement {
  type: 'row'
  cols: ColDef[]
}

export interface TableElement {
  type: 'table'
  headers: string[]
  rows: string[][]
  widths?: number[]   // proportional weights (e.g. [3,1,1])
  aligns?: string[]   // 'L' | 'C' | 'R' per column
}

export interface PanelElement {
  type: 'panel'
  bg?: RGB
  fg?: RGB
  padding?: number
  elements: DocElement[]
}

export type DocElement =
  | TextElement
  | HrElement
  | SpacerElement
  | RowElement
  | TableElement
  | PanelElement

export interface PageDef {
  elements: DocElement[]
}

export interface DocumentStyleConfig {
  h1?:    { size?: number; color?: RGB; style?: string; spacing?: number }
  h2?:    { size?: number; color?: RGB; style?: string; spacing?: number }
  p?:     { size?: number; color?: RGB; style?: string; spacing?: number }
  hr?:    { color?: RGB; spacing?: number }
  table?: {
    headBg?: RGB; headFg?: RGB; headH?: number
    rowFg?:  RGB; altBg?:  RGB; rowH?:  number
  }
}

export interface DocAst {
  style: DocumentStyleConfig
  pages: PageDef[]
}
