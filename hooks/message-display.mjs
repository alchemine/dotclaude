// MessageDisplay hook: 답변을 화면에 보이기 전에 화면용 변환을 차례로 적용한다. 기록과 Claude 가 보는 글은 그대로다.
// 같은 이벤트의 hook 은 병렬로 돌고, 여러 hook 의 displayContent 를 합치는 규칙은 hooks 문서에 없다.
// 그래서 변환마다 파일을 따로 두고, 이 hook 하나만 등록해 앞 변환의 결과를 다음 변환에 넘긴다.
// 변환 하나가 실패하면 그 변환만 건너뛴다. 입력을 읽을 수 없거나 바뀐 것이 없으면 아무것도 출력하지 않아, 원문이 그대로 보인다.
import { readFileSync } from 'node:fs'

import { appendTopicTree } from './append-topic-tree.mjs'
import { hideVerificationTable } from './hide-verification-table.mjs'
import { movePunctuationOutOfEmphasis } from './move-punctuation-out-of-emphasis.mjs'

const TRANSFORMS = [hideVerificationTable, movePunctuationOutOfEmphasis, appendTopicTree]

let input
try {
  input = JSON.parse(readFileSync(0, 'utf8'))
} catch {
  process.exit(0)
}

const original = input.delta ?? ''
let shown = original
for (const transform of TRANSFORMS) {
  try {
    shown = transform({ ...input, delta: shown })
  } catch {
    // 이 변환만 건너뛴다.
  }
}

if (shown !== original) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'MessageDisplay', displayContent: shown } }))
}
