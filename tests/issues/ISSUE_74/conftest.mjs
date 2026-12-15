// 이슈 ISSUE_74 의 테스트가 함께 쓰는 입력과 도구.
// 입력은 `fixtures/` 의 실제 답변이다. `lead-` 는 표 위에 글이 있는 답변, `first-` 는 표로 시작하는 답변이다.
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const HOOK = join(here, '../../../hooks/hide-verification-table.mjs')

export const HEADER = '| 번호 | 검증 |'

export const answer = (name) => readFileSync(join(here, 'fixtures', `${name}.md`), 'utf8')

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

// 답변이 hook 에 오는 방식. VS Code 는 한 번에, 터미널은 줄 묶음으로 나눠 보낸다.
export const deliveries = {
  '한 번에': (text) => [text],
  '한 줄씩': (text) => bundles(text, 1),
  '세 줄씩': (text) => bundles(text, 3),
  '표 가운데에서 둘로': (text) => {
    const all = lines(text)
    const cut = all.findIndex((line) => line.trim() === HEADER) + 2
    return [all.slice(0, cut).join(''), all.slice(cut).join('')]
  },
}

// 기대하는 화면. 첫 검증 표의 머리줄부터 표 바로 뒤 빈 줄 하나까지를 뺀 글이다.
export function withoutTable(text) {
  const all = lines(text)
  const start = all.findIndex((line) => line.trim() === HEADER)
  let end = start
  while (end < all.length && all[end].startsWith('|')) end += 1
  if (end < all.length && all[end].trim() === '') end += 1
  return [...all.slice(0, start), ...all.slice(end)].join('')
}

// 첫 검증 표만 떼어 낸 글. 머리줄부터 마지막 행까지다.
export function tableOf(text) {
  const all = lines(text)
  const start = all.findIndex((line) => line.trim() === HEADER)
  let end = start
  while (end < all.length && all[end].startsWith('|')) end += 1
  return all.slice(start, end).join('')
}

// hook 이 묶음 사이에 상태를 적어 두는 임시 파일의 경로.
export const markFile = (id) => join(tmpdir(), `claude-verification-table-${id}`)
