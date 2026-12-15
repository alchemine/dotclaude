// 이슈 ISSUE_76 의 테스트가 함께 쓰는 입력과 도구.
// 입력은 로컬에 있는 실제 logics.json 이다. 비공개 리포의 것이어서 이 리포에 복사하지 않고 실행할 때 읽는다.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = join(here, '../../..')
const PAGE = join(ROOT, 'scripts/logics/page.html')
const GUIDE = join(ROOT, 'docs/logics/README.md')
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

// 그림의 폭. page.html 의 #page 폭 1200 에서 좌우 안쪽 여백 16 을 뺀 것이다.
const PANE = 1200 - 2 * 16
const MARGIN = 24
// 입출력 칸의 줄이 넘지 않아야 하는 폭
export const ROW_LIMIT = PANE - 2 * MARGIN
export const GAP_X = 28
export const PER_ROW = 5

// 실제 정의. 파일이 없는 기계에서는 그 정의를 쓰는 테스트를 건너뛴다.
export const REAL = {
  'comic-translator': join(homedir(), 'workspace/repo/comic-translator/docs/logics/logics.json'),
  dotfiles: join(homedir(), 'workspace/repo/dotfiles/docs/logics/logics.json'),
}
export const hasReal = (name) => existsSync(REAL[name])
export const real = (name) => JSON.parse(readFileSync(REAL[name], 'utf8'))

// docs/logics/README.md 에 실린 예시 정의
export const guideExample = () => JSON.parse(readFileSync(GUIDE, 'utf8').match(/## logics\.json\s+```json\n([\s\S]*?)```/)[1])

const unescape = (text) =>
  text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')

// visualization.py 와 같은 방식으로 정의를 page.html 에 넣고, 화면 없는 Chrome 으로 그린 결과를 읽는다.
// 칸마다 이름, 입출력 칸인지, 자리와 크기를, 그리고 선 묶음의 불투명도를 돌려준다.
export function render(logics) {
  const dir = mkdtempSync(join(tmpdir(), 'logics-'))
  const page = join(dir, 'page.html')
  const definition = JSON.stringify(logics).replaceAll('</', '<\\/')
  writeFileSync(page, readFileSync(PAGE, 'utf8').replaceAll('__LOGICS__', () => definition))
  const { status, stdout, stderr } = spawnSync(
    CHROME,
    ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--dump-dom', pathToFileURL(page).href],
    { encoding: 'utf8', timeout: 120000 },
  )
  rmSync(dir, { recursive: true, force: true })
  if (status !== 0) throw new Error(`Chrome 이 종료 코드 ${status} 로 끝남: ${stderr}`)
  const error = stdout.match(/data-error="([^"]*)"/)
  if (error) throw new Error(`그리다 난 오류: ${error[1]}`)
  const nodes = [...stdout.matchAll(/<g class="node">(.*?)<\/g>/gs)].map(([, body]) => {
    const rect = body.match(/<rect ([^>]*)>/)[1]
    const num = (name) => Number(rect.match(new RegExp(`\\b${name}="([^"]*)"`))[1])
    const title = unescape(body.match(/<text[^>]*>(.*?)<\/text>/s)[1])
    return { title, io: rect.includes('stroke-dasharray'), x: num('x'), y: num('y'), w: num('width'), h: num('height') }
  })
  const opacity = Number(stdout.match(/<g opacity="([^"]*)"/)[1])
  return { nodes, opacity }
}

// 값을 보내는 입출력 칸은 위, 받기만 하는 입출력 칸은 아래에 놓인다. 정의에 적은 순서대로 id 를 돌려준다.
export function sides(logics) {
  const senders = new Set(logics.flows.map(([from]) => from))
  const ids = Object.keys(logics.io)
  return { top: ids.filter((id) => senders.has(id)), bottom: ids.filter((id) => !senders.has(id)) }
}

// 한쪽 입출력 칸의 수를 n 개로 바꾼 변형.
// 줄일 때는 뒤에서부터 칸과 그 칸에 닿는 흐름을 뺀다.
// 늘릴 때는 그쪽 첫 칸을 이름 뒤에 번호를 붙여 복사하고, 그 칸에 닿는 흐름도 함께 복사한다.
export function withIoCount(base, side, n) {
  const logics = structuredClone(base)
  const ids = sides(logics)[side]
  for (const id of ids.slice(n)) {
    delete logics.io[id]
    logics.flows = logics.flows.filter(([from, to]) => from !== id && to !== id)
  }
  const first = ids[0]
  for (let k = ids.length + 1; k <= n; k += 1) {
    const id = `${first}_${k}`
    logics.io[id] = `${base.io[first]} ${k}`
    const copies = base.flows
      .filter(([from, to]) => (side === 'top' ? from : to) === first)
      .map(([from, to, name]) => (side === 'top' ? [id, to, name] : [from, id, name]))
    logics.flows.push(...copies)
  }
  return logics
}

// 한쪽 입출력 칸의 이름을 times 번 되풀이해 길게 만든 변형
export function withLongTitles(base, side, times) {
  const logics = structuredClone(base)
  for (const id of sides(logics)[side]) logics.io[id] = Array(times).fill(logics.io[id]).join(' ')
  return logics
}

// 한쪽 입출력 칸을 그려진 줄로 나눈다. 정의 순서대로 칸을 보며, 위치가 바뀌면 새 줄로 본다.
export function rowsOf(drawing, logics, side) {
  const cells = sides(logics)[side].map((id) => {
    const cell = drawing.nodes.find((n) => n.io && n.title === logics.io[id])
    if (!cell) throw new Error(`입출력 칸 ${id} 가 그림에 없다`)
    return cell
  })
  const rows = []
  for (const cell of cells) {
    const last = rows.at(-1)
    if (last && last.at(-1).y + last.at(-1).h / 2 === cell.y + cell.h / 2) last.push(cell)
    else rows.push([cell])
  }
  return rows
}

export const rowWidth = (row) => row.at(-1).x + row.at(-1).w - row[0].x

// 입출력 칸의 줄이 갖출 것. 줄마다 5개 이하, 정의 순서대로 왼쪽에서 오른쪽, 겹치지 않음, 그림 폭 안,
// 줄은 위에서 아래로 차례, 입력 칸은 모든 처리 칸 위에, 출력 칸은 모든 처리 칸 아래.
export function checkRows(assert, drawing, logics, side) {
  const rows = rowsOf(drawing, logics, side)
  for (const row of rows) {
    assert.ok(row.length <= PER_ROW, `한 줄에 ${row.length}개가 놓였다`)
    row.slice(1).forEach((cell, i) => assert.ok(row[i].x + row[i].w <= cell.x, `${row[i].title} 과 ${cell.title} 가 겹치거나 순서가 바뀌었다`))
    assert.ok(rowWidth(row) <= ROW_LIMIT, `줄의 폭 ${rowWidth(row)} 가 ${ROW_LIMIT} 를 넘는다`)
  }
  rows.slice(1).forEach((row, i) => assert.ok(rows[i][0].y + rows[i][0].h <= row[0].y, '다음 줄이 앞 줄보다 위에 있다'))
  const cells = rows.flat()
  const others = drawing.nodes.filter((n) => !n.io)
  if (side === 'top') assert.ok(Math.max(...cells.map((c) => c.y + c.h)) < Math.min(...others.map((n) => n.y)), '입력 칸이 처리 칸보다 위에 있지 않다')
  else assert.ok(Math.min(...cells.map((c) => c.y)) > Math.max(...others.map((n) => n.y + n.h)), '출력 칸이 처리 칸보다 아래에 있지 않다')
  return rows
}
