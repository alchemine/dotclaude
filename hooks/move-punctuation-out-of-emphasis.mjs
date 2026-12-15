// 화면용 변환: 볼드나 이탤릭이 문장부호 바로 뒤에서 닫히고 닫는 별표 뒤에 글자가 붙어 강조가 풀리는 곳을, 화면에서만 강조로 보이게 고친다.
// 마크다운(CommonMark)은 문장부호 뒤의 닫는 별표를, 바로 뒤가 공백이나 문장부호일 때만 닫는 표시로 읽는다(e.g. "요.**²" 는 풀린다).
// 그래서 강조 안쪽 끝의 문장부호를 닫는 별표 뒤로 옮긴다("요.**²" → "요**.²"). 여는 별표가 같은 이유로 풀리면 안쪽 첫 문장부호를 여는 별표 앞으로 옮긴다.
// 줄마다 같은 길이(* 또는 **)의 별표 묶음을 차례로 짝짓는다. 코드 블록 안의 줄, 코드 조각 안의 별표, "\" 로 막은 별표는 건드리지 않는다.
// 짝이 홀수이거나 별표가 셋 이상 이어진 줄, 옮겨도 강조로 읽히지 않는 강조(e.g. 코드 조각으로 끝나는 강조)는 그대로 둔다.
// 터미널에서는 글이 줄 묶음으로 나뉘어 오므로, 코드 블록 안인지를 메시지마다 임시 파일에 적어 다음 묶음으로 넘긴다.
// hooks/message-display.mjs 가 이 변환을 부른다.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const FENCE = /^ {0,3}(`{3,}|~{3,})/
const isPunct = (c) => /[\p{P}\p{S}]/u.test(c)
// 줄의 처음과 끝은 공백으로 본다.
const isSpace = (c) => c === undefined || /\s/u.test(c)

// 코드 조각에 든 글자의 자리를 true 로 표시한다. 여는 "`" 묶음과 길이가 같은 다음 "`" 묶음까지가 코드 조각이다.
function codeMask(line) {
  const mask = new Array(line.length).fill(false)
  const runs = [...line.matchAll(/`+/g)].map((m) => ({ start: m.index, end: m.index + m[0].length }))
  for (let i = 0; i < runs.length; i += 1) {
    const close = runs.findIndex((r, j) => j > i && r.end - r.start === runs[i].end - runs[i].start)
    if (close < 0) continue
    mask.fill(true, runs[i].start, runs[close].end)
    i = close
  }
  return mask
}

// 강조 표시로 읽힐 수 있는 별표 묶음. 왼쪽에 붙으면 여는 쪽(left), 오른쪽에 붙으면 닫는 쪽(right)으로 읽힌다.
function delimiterRuns(line, code) {
  const runs = []
  for (const m of line.matchAll(/\*+/g)) {
    const start = m.index
    const end = start + m[0].length
    if (code[start] || line[start - 1] === '\\') continue
    const prev = line[start - 1]
    const next = line[end]
    const left = !isSpace(next) && (!isPunct(next) || isSpace(prev) || isPunct(prev))
    const right = !isSpace(prev) && (!isPunct(prev) || isSpace(next) || isPunct(next))
    if (left || right) runs.push({ start, end, length: end - start, left, right })
  }
  return runs
}

const movable = (line, code, i) => !code[i] && line[i] !== '*' && isPunct(line[i])
const plain = (line, code, i) => !code[i] && !isSpace(line[i]) && !isPunct(line[i])

// 짝 하나를 고칠 자리. 닫는 쪽은 [from, close.start) 를 close 뒤로, 여는 쪽은 [open.end, to) 를 open 앞으로 옮긴다.
function plan(line, code, open, close) {
  const moves = []
  if (!close.right) {
    let from = close.start
    while (from > open.end && movable(line, code, from - 1)) from -= 1
    if (from === close.start || from === open.end || !plain(line, code, from - 1)) return []
    moves.push({ kind: 'close', from, run: close })
  }
  if (!open.left) {
    let to = open.end
    const limit = moves.length ? moves[0].from : close.start
    while (to < limit && movable(line, code, to)) to += 1
    if (to === open.end || to === limit || !plain(line, code, to)) return []
    moves.push({ kind: 'open', to, run: open })
  }
  return moves
}

// 한 줄(줄바꿈 없이)을 받아 화면에 보일 줄을 돌려준다.
export function fixLine(line) {
  if (!line.includes('*')) return line
  const code = codeMask(line)
  const runs = delimiterRuns(line, code)
  if (runs.some((r) => r.length > 2)) return line

  const moves = []
  for (const length of [1, 2]) {
    const same = runs.filter((r) => r.length === length)
    if (same.length % 2 === 1) continue
    for (let i = 0; i < same.length; i += 2) moves.push(...plan(line, code, same[i], same[i + 1]))
  }

  // 뒤의 자리부터 옮겨야 앞의 자리가 바뀌지 않는다.
  const at = (m) => (m.kind === 'close' ? m.from : m.run.start)
  let out = line
  for (const m of moves.sort((a, b) => at(b) - at(a))) {
    const { start, end } = m.run
    if (m.kind === 'close') out = out.slice(0, m.from) + out.slice(start, end) + out.slice(m.from, start) + out.slice(end)
    else out = out.slice(0, start) + out.slice(end, m.to) + out.slice(start, end) + out.slice(m.to)
  }
  return out
}

// MessageDisplay 입력 한 묶음을 받아, 화면에 보일 글을 돌려준다.
export function movePunctuationOutOfEmphasis({ message_id: id, index, final, delta = '' }) {
  const mark = join(tmpdir(), `claude-emphasis-fence-${id}`)
  // 코드 블록 안이면 그 블록을 연 울타리("```", "~~~~" 등), 밖이면 빈 글.
  let fence = index > 0 && existsSync(mark) ? readFileSync(mark, 'utf8') : ''

  const out = []
  for (const piece of delta.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const [, line, eol] = piece.match(/^([^\r\n]*)(\r?\n?)$/)
    const marker = line.match(FENCE)?.[1]
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) fence = ''
      out.push(piece)
    } else if (marker) {
      fence = marker
      out.push(piece)
    } else {
      out.push(fixLine(line) + eol)
    }
  }

  if (!fence || final) rmSync(mark, { force: true })
  else writeFileSync(mark, fence)

  return out.join('')
}
