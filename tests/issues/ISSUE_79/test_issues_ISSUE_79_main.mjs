/**
 * 대표 시나리오: 문장부호 바로 뒤에서 닫힌 강조가 있는 실제 답변.
 *
 * 이슈
 *   볼드나 이탤릭이 문장부호 바로 뒤에서 닫히고 닫는 별표 뒤에 글자가 붙으면 별표가 화면에 그대로 보인다.
 *   검증 표 hook 과 함께 돌 때 두 변경이 합쳐진다는 보장이 없다.
 *
 * 원인 분석
 *   마크다운은 문장부호 뒤의 닫는 별표를, 바로 뒤가 공백이나 문장부호일 때만 닫는 표시로 읽는다.
 *   같은 이벤트의 hook 은 병렬로 돌고, 여러 hook 의 displayContent 를 합치는 규칙이 문서에 없다.
 *
 * 솔루션
 *   화면에 보일 때만 강조 안쪽 끝의 문장부호를 닫는 별표 밖으로 옮긴다.
 *   등록하는 hook 하나가 검증 표 지우기, 강조 고치기를 차례로 적용한다.
 *
 * 테스트
 *   - 사용자가 하는 일: VS Code 에서 답변을 받는다. 답변 글 전체가 hook 에 한 번에 온다.
 *   - 예제 입력: 이 리포 세션에서 강조가 깨져 보였던 실제 답변 일곱 건과, 이슈 화면에 실린 줄 한 건.
 *     일곱 건 중 `answer-0f0dd79f`, `answer-4b75032c`, `answer-556a54ce` 는 검증 표도 함께 있다.
 *   - 통과 조건: 깨진 모양이 화면에 남지 않고, 화면의 글이 깨진 곳만 고치고 검증 표를 뺀 글과 한 글자도 다르지 않다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { ANSWERS, FIXES, HEADER, answer, expected, show } from './conftest.mjs'

for (const name of ANSWERS) {
  test(`${name}: 깨진 강조를 고치고 검증 표를 지운다`, () => {
    const shown = show([answer(name)])
    for (const [broken] of FIXES[name]) assert.ok(!shown.includes(broken), `깨진 모양이 화면에 남아 있다: ${broken}`)
    assert.ok(!shown.includes(`\n${HEADER}\n`) && !shown.startsWith(HEADER), '검증 표의 머리줄이 화면에 남아 있다')
    assert.equal(shown, expected(name))
  })
}
