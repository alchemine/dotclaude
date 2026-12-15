// 이슈 ISSUE_78 의 테스트가 함께 쓰는 입력과 도구.
// 입력과 변형은 ISSUE_76 의 것을 함께 쓴다. 실제 정의는 비공개 리포의 것이어서 실행할 때 읽는다.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export { REAL, guideExample, hasReal, real, withIoCount, withLongTitles } from '../ISSUE_76/conftest.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = join(here, '../../..')
const PAGE = join(ROOT, 'scripts/logics/page.html')
const SCRIPT = join(ROOT, 'scripts/logics/visualization.py')
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BADGE_R = 6

export const LINE = '#9aa4b5'
export const IO_BADGE = '#4f76ad'
export const LANE_COLORS = ['#38bdf8', '#4ade80', '#f472b6', '#fde047', '#2dd4bf', '#a3e635']

// visualization.py 와 같은 방식으로 그린 뒤, 선마다 색과 꺾이는 점, 번호표마다 자리와 테두리 색과 번호,
// 구분선과 그 글자, 데이터 표의 머리글과 칸을 돌려준다.
export function draw(logics) {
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
  const lines = [...stdout.matchAll(/<path d="(M[^"]+)" fill="none" stroke="([^"]+)"/g)].map(([, d, color]) => ({
    color,
    // 호가 끝나는 점도 넣는다. 호는 다른 선을 넘어가는 자리이고, 양 끝이 같은 가로줄 위에 있어 가로 조각을 이어 준다.
    pts: [...d.matchAll(/(?:[ML]|A[-\d.]+,[-\d.]+ \d \d \d )([-\d.]+),([-\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]),
  }))
  const badges = [...stdout.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="[^"]+" fill="[^"]+" stroke="([^"]+)"><\/circle><text[^>]*>(\d+)<\/text>/g)].map(
    ([, cx, cy, color, no]) => ({ cx: Number(cx), cy: Number(cy), color, no: Number(no) }),
  )
  const dividers = [...stdout.matchAll(/<line x1="[^"]+" x2="[^"]+" y1="([^"]+)" y2="[^"]+" stroke="[^"]+" stroke-width="2"><\/line>/g)].map(([, y]) => Number(y))
  const labels = [...stdout.matchAll(/<text x="[^"]+" y="[^"]+" fill="#e6e9ef" font-weight="bold" font-size="12">([^<]+)<\/text>/g)].map(([, t]) => t)
  const values = stdout.match(/<div class="legend" id="values"[^>]*>(.*?)<\/div>\s*<\/div>/s)[1]
  const heads = [...values.matchAll(/<span class="head">([^<]*)<\/span>/g)].map(([, t]) => t)
  const cells = [...values.matchAll(/<span class="clamp[^"]*">([^<]*)<\/span>/g)].map(([, t]) => t)
  return { lines, badges, dividers, labels, heads, cells }
}

// 선이 자기 번호표가 아닌 번호표 밑을 지나는 곳.
// 가로 조각은 번호표의 가운데가 조각의 양 끝 사이에 있고 높이가 번호표 안이면 지나는 것으로 본다.
// 세로 조각은 같은 방식으로 보되, 선이 칸을 떠나는 세로 조각은 자기 번호표를 지나므로 가운데가 같은 x 인 번호표는 뺀다.
// 옆 칸으로 곧게 가는 선은 자기 번호표를 선 위, 보내는 칸 오른쪽 끝에서 BADGE_R + 4 떨어진 자리에 얹으므로 그 번호표는 뺀다.
export function underBadges({ lines, badges }) {
  const found = []
  for (const line of lines) {
    const own = line.pts.length === 2 && line.pts[0][1] === line.pts[1][1] ? [line.pts[0][0] + BADGE_R + 4, line.pts[0][1]] : null
    line.pts.slice(1).forEach((b, k) => {
      const a = line.pts[k]
      for (const badge of badges) {
        if (own && badge.cx === own[0] && badge.cy === own[1]) continue
        if (a[1] === b[1]) {
          const [lo, hi] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])]
          if (Math.abs(badge.cy - a[1]) < BADGE_R && lo < badge.cx && badge.cx < hi) found.push({ at: [badge.cx, a[1]], badge })
        } else if (a[0] === b[0] && badge.cx !== a[0]) {
          const [lo, hi] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])]
          if (Math.abs(badge.cx - a[0]) < BADGE_R && lo < badge.cy && badge.cy < hi) found.push({ at: [a[0], badge.cy], badge })
        }
      }
    })
  }
  // 한 줄기의 갈래들은 처음 몇 조각을 함께 지나므로, 같은 자리는 한 번만 센다.
  return [...new Map(found.map((f) => [f.at.join(','), f])).values()]
}

export const lineColors = ({ lines }) => [...new Set(lines.map((l) => l.color))]
export const badgeColors = ({ badges }) => [...new Set(badges.map((b) => b.color))]

// 입력 칸이 보낸 번호표를 위에서 아래, 왼쪽에서 오른쪽으로 읽어 처음 나오는 번호만 남긴다.
// 이름이 같은 값은 번호 하나를 쓰므로 같은 번호가 다시 나올 수 있다.
export const inputNumbers = ({ badges }) => [...new Set(badges.filter((b) => b.color === IO_BADGE).sort((a, b) => a.cy - b.cy || a.cx - b.cx).map((b) => b.no))]

// visualization.py 에 정의를 넘겨 실행하고, 종료 코드와 알린 문제를 돌려준다.
export function check(logics) {
  const dir = mkdtempSync(join(tmpdir(), 'logics-'))
  writeFileSync(join(dir, 'logics.json'), JSON.stringify(logics))
  const { status, stdout, stderr } = spawnSync('python3', [SCRIPT, dir], { encoding: 'utf8', timeout: 120000 })
  rmSync(dir, { recursive: true, force: true })
  return { status, problems: stderr.trim().split('\n').filter(Boolean), stdout }
}
