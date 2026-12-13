// MessageDisplay hook: 답변 맨 위의 검증 표를 화면에서만 지운다. 기록과 Claude 가 보는 글에는 표가 그대로 남는다.
// 표는 "| 번호 | 검증 |" 줄로 시작해 "|" 로 시작하는 줄이 이어지는 동안이고, 표 바로 뒤의 빈 줄 하나도 함께 지운다.
// VS Code 와 비대화 실행에서는 글 전체가 한 번에 오고, 터미널에서는 줄 묶음으로 나뉘어 온다.
// 나뉘어 올 때는 표가 다음 묶음으로 이어지는지를 메시지마다 임시 파일로 표시해 둔다.
// 입력을 읽을 수 없거나 표로 시작하지 않는 글이면 아무것도 출력하지 않아, 원문이 그대로 보인다.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HEADER = /^\s*\|\s*번호\s*\|\s*검증\s*\|/

let input
try {
  input = JSON.parse(readFileSync(0, 'utf8'))
} catch {
  process.exit(0)
}
const { message_id: id, index, final, delta = '' } = input
const mark = join(tmpdir(), `claude-verification-table-${id}`)

let inTable = index === 0 ? HEADER.test(delta) : existsSync(mark)
if (!inTable) process.exit(0)

let seenRow = index > 0
const kept = []
for (const line of delta.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
  if (!inTable) kept.push(line)
  else if (line.startsWith('|')) seenRow = true
  else if (line.trim() === '') inTable = !seenRow
  else {
    inTable = false
    kept.push(line)
  }
}

if (inTable && !final) writeFileSync(mark, '')
else rmSync(mark, { force: true })

process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'MessageDisplay', displayContent: kept.join('') } }))
