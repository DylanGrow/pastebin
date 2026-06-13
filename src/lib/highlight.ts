/**
 * Minimal, safe syntax highlighter — no eval, no innerHTML injection.
 * Produces an array of {text, class} tokens for rendering with React
 * (so content always goes through React's XSS-safe text nodes).
 */

export interface Token {
  text: string
  cls: string  // Tailwind class
}

type Rule = { re: RegExp; cls: string }

const RULES: Record<string, Rule[]> = {
  javascript: makeJsRules(),
  typescript: makeJsRules(),
  python:     makePyRules(),
  bash:       makeBashRules(),
  json:       makeJsonRules(),
  html:       makeHtmlRules(),
  css:        makeCssRules(),
  sql:        makeSqlRules(),
  markdown:   makeMdRules(),
  rust:       makeRustRules(),
  go:         makeGoRules(),
  yaml:       makeYamlRules(),
}

function makeJsRules(): Rule[] {
  return [
    { re: /(\/\/.*$|\/\*[\s\S]*?\*\/)/m,               cls: 'text-text-muted italic' },
    { re: /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/,  cls: 'text-amber' },
    { re: /\b(const|let|var|function|return|if|else|for|while|class|import|export|default|from|async|await|new|this|typeof|instanceof|null|undefined|true|false|void|delete|in|of|try|catch|finally|throw|switch|case|break|continue)\b/, cls: 'text-green-bright' },
    { re: /\b(\d+\.?\d*(?:e[+-]?\d+)?)\b/,             cls: 'text-amber' },
    { re: /\b([A-Z][a-zA-Z0-9_]*)\b/,                  cls: 'text-green-glow' },
  ]
}

function makePyRules(): Rule[] {
  return [
    { re: /(#.*$)/m,                                    cls: 'text-text-muted italic' },
    { re: /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/, cls: 'text-amber' },
    { re: /\b(def|class|import|from|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|pass|break|continue|try|except|finally|raise|with|as|lambda|yield|global|nonlocal|async|await)\b/, cls: 'text-green-bright' },
    { re: /\b(\d+\.?\d*)\b/,                            cls: 'text-amber' },
  ]
}

function makeBashRules(): Rule[] {
  return [
    { re: /(#.*$)/m,                                    cls: 'text-text-muted italic' },
    { re: /("(?:[^"\\]|\\.)*"|'[^']*')/,               cls: 'text-amber' },
    { re: /\b(if|then|else|elif|fi|for|do|done|while|case|esac|function|return|export|local|source|echo|cd|ls|mkdir|rm|cp|mv|grep|sed|awk|cat|chmod|chown|sudo|apt|yum|brew|git|npm|pip)\b/, cls: 'text-green-bright' },
    { re: /(\$\{?[A-Za-z_][A-Za-z0-9_]*\}?)/,         cls: 'text-green-glow' },
  ]
}

function makeJsonRules(): Rule[] {
  return [
    { re: /("(?:[^"\\]|\\.)*")\s*:/,                   cls: 'text-green-bright' },
    { re: /:\s*("(?:[^"\\]|\\.)*")/,                   cls: 'text-amber' },
    { re: /\b(true|false|null)\b/,                      cls: 'text-green-glow' },
    { re: /\b(\d+\.?\d*)\b/,                            cls: 'text-amber' },
  ]
}

function makeHtmlRules(): Rule[] {
  return [
    { re: /(<!--[\s\S]*?-->)/,                          cls: 'text-text-muted italic' },
    { re: /(<\/?[a-zA-Z][a-zA-Z0-9-]*)/,               cls: 'text-green-bright' },
    { re: /([a-zA-Z-]+)(?==)/,                         cls: 'text-green-glow' },
    { re: /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/,    cls: 'text-amber' },
    { re: /(>|<|\/)/,                                  cls: 'text-text-secondary' },
  ]
}

function makeCssRules(): Rule[] {
  return [
    { re: /(\/\*[\s\S]*?\*\/)/,                        cls: 'text-text-muted italic' },
    { re: /([.#][a-zA-Z][a-zA-Z0-9_-]*)/,             cls: 'text-green-bright' },
    { re: /([a-zA-Z-]+)(?=\s*:)/,                      cls: 'text-green-glow' },
    { re: /(:[\s]*[^;{}\n]+)/,                         cls: 'text-amber' },
  ]
}

function makeSqlRules(): Rule[] {
  return [
    { re: /(--.*$|\/\*[\s\S]*?\*\/)/m,                cls: 'text-text-muted italic' },
    { re: /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/,    cls: 'text-amber' },
    { re: /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|DROP|ALTER|TABLE|INDEX|VIEW|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AS|AND|OR|NOT|IN|LIKE|BETWEEN|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|NULL|IS|DISTINCT|COUNT|SUM|AVG|MAX|MIN|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|DEFAULT|CONSTRAINT|BEGIN|COMMIT|ROLLBACK)\b/i, cls: 'text-green-bright' },
    { re: /\b(\d+\.?\d*)\b/,                           cls: 'text-amber' },
  ]
}

function makeMdRules(): Rule[] {
  return [
    { re: /(^#{1,6}\s.+$)/m,                          cls: 'text-green-bright font-semibold' },
    { re: /(`{3}[\s\S]*?`{3}|`[^`]+`)/,              cls: 'text-amber' },
    { re: /(\*\*[^*]+\*\*|__[^_]+__)/,                cls: 'text-green-glow font-semibold' },
    { re: /(\*[^*]+\*|_[^_]+_)/,                      cls: 'text-text-secondary italic' },
    { re: /(!?\[[^\]]*\]\([^)]*\))/,                  cls: 'text-green-mid' },
    { re: /(^>\s.+$)/m,                                cls: 'text-text-secondary italic' },
    { re: /(^[-*+]\s)/m,                               cls: 'text-green-base' },
  ]
}

function makeRustRules(): Rule[] {
  return [
    { re: /(\/\/.*$|\/\*[\s\S]*?\*\/)/m,               cls: 'text-text-muted italic' },
    { re: /("(?:[^"\\]|\\.)*")/,                        cls: 'text-amber' },
    { re: /\b(fn|let|mut|const|struct|enum|impl|trait|use|pub|mod|return|if|else|match|for|while|loop|break|continue|in|ref|self|Self|super|crate|where|type|async|await|move|unsafe|extern|dyn|Box|Vec|Option|Result|Some|None|Ok|Err|true|false)\b/, cls: 'text-green-bright' },
    { re: /\b(\d+(?:_\d+)*(?:\.\d+)?(?:u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|usize|isize)?)\b/, cls: 'text-amber' },
    { re: /([a-z_][a-z0-9_]*!)/,                       cls: 'text-green-glow' },
  ]
}

function makeGoRules(): Rule[] {
  return [
    { re: /(\/\/.*$|\/\*[\s\S]*?\*\/)/m,               cls: 'text-text-muted italic' },
    { re: /("(?:[^"\\]|\\.)*"|`[^`]*`)/,               cls: 'text-amber' },
    { re: /\b(func|var|const|type|struct|interface|import|package|return|if|else|for|range|switch|case|default|break|continue|goto|defer|go|select|chan|map|make|new|nil|true|false|len|cap|append|copy|delete|panic|recover)\b/, cls: 'text-green-bright' },
    { re: /\b(\d+\.?\d*)\b/,                            cls: 'text-amber' },
  ]
}

function makeYamlRules(): Rule[] {
  return [
    { re: /(#.*$)/m,                                    cls: 'text-text-muted italic' },
    { re: /("(?:[^"\\]|\\.)*"|'[^']*')/,               cls: 'text-amber' },
    { re: /^([\w-]+)(?=\s*:)/m,                        cls: 'text-green-bright' },
    { re: /\b(true|false|null|yes|no)\b/,               cls: 'text-green-glow' },
    { re: /\b(\d+\.?\d*)\b/,                            cls: 'text-amber' },
    { re: /^(\s*-\s)/m,                                 cls: 'text-green-base' },
  ]
}

export function tokenize(content: string, lang: string): Token[][] {
  const rules = RULES[lang]
  const lines = content.split('\n')

  if (!rules) {
    return lines.map(line => [{ text: line, cls: '' }])
  }

  return lines.map(line => tokenizeLine(line, rules))
}

function tokenizeLine(line: string, rules: Rule[]): Token[] {
  if (line === '') return [{ text: '', cls: '' }]
  const tokens: Token[] = []
  let rest = line

  while (rest.length > 0) {
    let earliest: { index: number; match: RegExpExecArray; cls: string } | null = null

    for (const rule of rules) {
      rule.re.lastIndex = 0
      const m = rule.re.exec(rest)
      if (m && (earliest === null || m.index < earliest.index)) {
        earliest = { index: m.index, match: m, cls: rule.cls }
      }
    }

    if (!earliest) {
      tokens.push({ text: rest, cls: '' })
      break
    }

    if (earliest.index > 0) {
      tokens.push({ text: rest.slice(0, earliest.index), cls: '' })
    }

    const matchedText = earliest.match[1] ?? earliest.match[0]
    tokens.push({ text: matchedText, cls: earliest.cls })
    rest = rest.slice(earliest.index + (earliest.match[0].length))
  }

  return tokens
}
