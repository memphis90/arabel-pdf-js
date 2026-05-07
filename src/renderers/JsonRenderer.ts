import type { DocAst } from '../types.js'

export class JsonRenderer {
  render(ast: DocAst, indent?: number): string {
    return JSON.stringify(ast, null, indent)
  }

  parse(json: string): DocAst {
    return JSON.parse(json) as DocAst
  }
}
