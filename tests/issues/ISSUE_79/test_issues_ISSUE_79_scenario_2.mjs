/**
 * 시나리오 2: 답변이 hook 에 오는 방식.
 *
 * 이슈
 *   문장부호 바로 뒤에서 닫힌 강조가 화면에 별표째로 보이고, 검증 표 hook 과 결과가 합쳐진다는 보장이 없다.
 *
 * 원인 분석
 *   터미널은 답변을 줄 묶음으로 나눠 hook 에 보낸다. 코드 블록을 여는 줄과 그 안의 줄이 다른 묶음에 올 수 있다.
 *
 * 솔루션
 *   - 코드 블록 안인지를 메시지마다 임시 파일에 적어 다음 묶음으로 넘긴다.
 *   - 등록하는 hook 하나가 묶음마다 검증 표 지우기, 강조 고치기를 차례로 적용한다.
 *
 * 테스트
 *   - 사용자가 하는 일: VS Code 나 터미널에서 답변을 받는다.
 *   - 예제 입력: 대표 시나리오의 실제 답변 여덟 건. 글은 그대로 두고 오는 방식만 한 번에, 한 줄씩, 세 줄씩으로 바꾼다.
 *   - 통과 조건: 어느 방식으로 오든 화면의 글이, 깨진 곳만 고치고 검증 표를 뺀 글과 같다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { ANSWERS, answer, deliveries, expected, show } from './conftest.mjs'

for (const name of ANSWERS) {
  for (const [delivery, split] of Object.entries(deliveries)) {
    test(`${name}, ${delivery}: 강조를 고치고 검증 표를 지운다`, () => {
      assert.equal(show(split(answer(name))), expected(name))
    })
  }
}
