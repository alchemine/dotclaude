// 이슈 ISSUE_79 의 테스트가 함께 쓰는 입력과 도구.
// 입력은 `fixtures/` 의 실제 답변이다. `answer-` 는 이 리포 세션의 답변, `screenshot-79` 는 이슈 화면에 실린 줄이다.
// 실행하는 hook 은 `MessageDisplay` 에 등록하는 hook 이다. 환경 변수 `MESSAGE_DISPLAY_HOOK` 으로 다른 hook 을 줄 수 있다(e.g. 수정 전 등록된 hook).
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const HOOK = process.env.MESSAGE_DISPLAY_HOOK ?? join(here, '../../../hooks/message-display.mjs')

export const HEADER = '| 번호 | 검증 |'

export const answer = (name) => readFileSync(join(here, 'fixtures', `${name}.md`), 'utf8')

// 답변마다 화면에서 깨져 보이던 곳과, 강조로 보이게 고친 모양.
export const FIXES = {
  'answer-0f0dd79f': [['**두 자리 숫자도 동그라미 안에 들어가요.**²', '**두 자리 숫자도 동그라미 안에 들어가요**.²']],
  'answer-1a91d807': [['**첫째 안을 써 봤어요.**⁴', '**첫째 안을 써 봤어요**.⁴']],
  'answer-4b75032c': [['내용이 달라요.**³', '내용이 달라요**.³']],
  'answer-556a54ce': [['호가 보여요.**²', '호가 보여요**.²']],
  'answer-87fe9257': [['**"맨 위 README와 항목마다 폴더"**가', '**"맨 위 README와 항목마다 폴더**"가']],
  'answer-e06acc23': [['항목마다 폴더"**가', '항목마다 폴더**"가']],
  'answer-f0dab917': [['**"값으로 이어진 것끼리만 묶는다"**예요', '**"값으로 이어진 것끼리만 묶는다**"예요']],
  'screenshot-79': [['바뀌지 않아요.**²', '바뀌지 않아요**.²']],
}

export const ANSWERS = Object.keys(FIXES)

// 글을 줄로 나눈다. 줄 끝의 줄바꿈은 그 줄에 붙여 둔다.
export const lines = (text) => text.match(/[^\n]*\n|[^\n]+$/g) ?? []

// hook 을 한 번 실행해 종료 코드와 출력을 돌려준다. 입력이 글자열이면 그대로, 아니면 JSON 으로 넘긴다.
export function run(input) {
  const { status, stdout } = spawnSync('node', [HOOK], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
  })
  return { status, stdout }
}

// 답변 하나를 묶음으로 나눠 차례로 보내고, 화면에 보이는 글을 이어 붙여 돌려준다.
// hook 이 아무것도 출력하지 않은 묶음은 받은 글이 그대로 보인다.
export function show(chunks, id = randomUUID()) {
  return chunks
    .map((delta, index) => {
      const { status, stdout } = run({ message_id: id, index, final: index === chunks.length - 1, delta })
      if (status !== 0) throw new Error(`hook 이 종료 코드 ${status} 로 끝남`)
      return stdout === '' ? delta : JSON.parse(stdout).hookSpecificOutput.displayContent
    })
    .join('')
}

const bundles = (text, size) => {
  const all = lines(text)
  const out = []
  for (let i = 0; i < all.length; i += size) out.push(all.slice(i, i + size).join(''))
  return out
}

// 답변이 hook 에 오는 방식. VS Code 와 비대화 실행은 한 번에, 터미널은 줄 묶음으로 나눠 보낸다.
export const deliveries = {
  '한 번에': (text) => [text],
  '한 줄씩': (text) => bundles(text, 1),
  '세 줄씩': (text) => bundles(text, 3),
}

// 첫 `---` 줄 앞의 첫 검증 표와 그 바로 뒤 빈 줄 하나를 뺀 글. 검증 표가 없으면 글 그대로다.
export function withoutTable(text) {
  const all = lines(text)
  const rule = all.findIndex((line) => /^\s*-{3,}\s*$/.test(line))
  const start = all.findIndex((line, i) => line.trim() === HEADER && (rule < 0 || i < rule))
  if (start < 0) return text
  let end = start
  while (end < all.length && all[end].startsWith('|')) end += 1
  if (end < all.length && all[end].trim() === '') end += 1
  return [...all.slice(0, start), ...all.slice(end)].join('')
}

// 기대하는 화면. 깨진 곳을 고치고, 검증 표를 뺀 글이다.
export function expected(name) {
  let text = answer(name)
  for (const [broken, fixed] of FIXES[name]) text = text.replace(broken, fixed)
  return withoutTable(text)
}

// hook 이 묶음 사이에 코드 블록 상태를 적어 두는 임시 파일의 경로.
export const fenceFile = (id) => join(tmpdir(), `claude-emphasis-fence-${id}`)
export const tableFile = (id) => join(tmpdir(), `claude-verification-table-${id}`)
