/**
 * 시나리오 1: 답변이 hook 에 오는 방식.
 *
 * 이슈
 *   답변이 검증 표보다 다른 글로 먼저 시작하면 표가 화면에 그대로 보인다.
 *
 * 원인 분석
 *   - hook 은 답변의 첫 묶음이 표 머리줄로 시작하는지만 확인한다.
 *   - 글이 여러 묶음으로 나뉘어 올 때 둘째 묶음부터는 표 머리줄을 찾지 않는다.
 *
 * 솔루션
 *   - 첫 `---` 줄이 나오기 전까지 묶음마다, 줄마다 머리줄인지 확인한다.
 *   - "표를 지우는 중"과 "`---` 를 지남"을 메시지마다 임시 파일에 적어 다음 묶음으로 넘긴다.
 *
 * 테스트
 *   - 사용자가 하는 일: VS Code 나 터미널에서 답변을 받는다. VS Code 는 글 전체를 한 번에, 터미널은 줄 묶음으로 나눠 hook 에 보낸다.
 *   - 예제 입력: 실제 답변 열 건. 표 위에 글이 있는 답변 여섯 건과 표로 시작하는 답변 네 건이다.
 *     답변마다 글은 그대로 두고 오는 방식만 넷으로 바꾼다: 한 번에, 한 줄씩, 세 줄씩, 표 가운데에서 둘로.
 *   - 통과 조건: 어느 방식으로 오든 화면에 보이는 글이, 표와 그 뒤 빈 줄 하나를 뺀 글과 같다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { HEADER, answer, deliveries, lines, show, withoutTable } from './conftest.mjs'

const ANSWERS = [
  'lead-c7ac8a27',
  'lead-d92dafb8',
  'lead-30d6fa22',
  'lead-94990c03',
  'lead-1e623e18',
  'lead-65de6f20',
  'first-e9cb4a5e',
  'first-03990e13',
  'first-2f5d812b',
  'first-935d56ad',
]

for (const name of ANSWERS) {
  for (const [delivery, split] of Object.entries(deliveries)) {
    test(`${name}, ${delivery}: 검증 표만 지운다`, () => {
      const text = answer(name)
      const shown = show(split(text))
      assert.ok(!lines(shown).some((line) => line.trim() === HEADER), '검증 표의 머리줄이 화면에 남아 있다')
      assert.equal(shown, withoutTable(text))
    })
  }
}
