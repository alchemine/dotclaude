// 화면용 변환: 답변의 첫 "---" 줄보다 앞에 있는 검증 표를 화면에서만 지운다. 기록과 Claude 가 보는 글에는 표가 그대로 남는다.
// 검증 표는 열이 번호와 검증 둘뿐인 "| 번호 | 검증 |" 줄로 시작해 "|" 로 시작하는 줄이 이어지는 동안이고, 표 바로 뒤의 빈 줄 하나도 함께 지운다.
// 첫 "---" 줄을 지나면 그 답변에서는 더 찾지 않아, 본문에 다시 나오는 같은 머리줄의 표는 남는다.
// VS Code 와 비대화 실행에서는 글 전체가 한 번에 오고, 터미널에서는 줄 묶음으로 나뉘어 온다.
// 나뉘어 올 때는 표를 지우는 중인지와 "---" 를 지났는지를 메시지마다 임시 파일에 적어 다음 묶음으로 넘긴다.
// hooks/message-display.mjs 가 이 변환을 부른다. 이 파일을 직접 실행하면 MessageDisplay hook 하나로 동작한다.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HEADER = /^\s*\|\s*번호\s*\|\s*검증\s*\|\s*$/
const RULE = /^\s*-{3,}\s*$/

// MessageDisplay 입력 한 묶음을 받아, 화면에 보일 글을 돌려준다.
export function hideVerificationTable({ message_id: id, index, final, delta = '' }) {
  const mark = join(tmpdir(), `claude-verification-table-${id}`)

  // search: 머리줄을 찾는 중, table: 표를 지우는 중, done: "---" 를 지나 더 찾지 않음
  let state = index > 0 && existsSync(mark) ? readFileSync(mark, 'utf8') : 'search'

  const kept = []
  for (const line of delta.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    if (state === 'table') {
      const row = line.startsWith('|')
      if (!row) state = 'search'
      if (row || line.trim() === '') continue
    }
    if (state === 'search') {
      if (HEADER.test(line)) {
        state = 'table'
        continue
      }
      if (RULE.test(line)) state = 'done'
    }
    kept.push(line)
  }

  if (state === 'search' || final) rmSync(mark, { force: true })
  else writeFileSync(mark, state)

  return kept.join('')
}

// 직접 실행하면 hook 으로 동작한다. 입력을 읽을 수 없거나 지울 줄이 없는 묶음이면 아무것도 출력하지 않아, 원문이 그대로 보인다.
if (import.meta.main) {
  let input
  try {
    input = JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    process.exit(0)
  }
  const shown = hideVerificationTable(input)
  if (shown !== (input.delta ?? '')) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'MessageDisplay', displayContent: shown } }))
  }
}
