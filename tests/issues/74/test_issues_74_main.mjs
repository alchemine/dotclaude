/**
 * 대표 시나리오: 표 위에 글이 있는 답변.
 *
 * 이슈
 *   답변이 검증 표보다 다른 글로 먼저 시작하면 표가 화면에 그대로 보인다.
 *
 * 원인 분석
 *   hook 은 답변의 첫 줄이 표 머리줄일 때만 표를 지운다.
 *
 * 솔루션
 *   첫 `---` 줄이 나오기 전까지 줄마다 머리줄인지 확인하고, 머리줄을 만나면 그 표와 바로 뒤의 빈 줄 하나를 지운다.
 *
 * 테스트
 *   - 사용자가 하는 일: VS Code 에서 답변을 받는다. 답변 글 전체가 hook 에 한 번에 온다.
 *   - 예제 입력: 2026-12-15 의 한 세션에서 표가 화면에 남았던 실제 답변 다섯 건.
 *     `lead-0516ae00` 은 이슈에 실린 화면의 답변이다.
 *   - 통과 조건: 화면에 보이는 글에 표 머리줄이 없고, 표와 그 뒤 빈 줄 하나를 뺀 나머지는 한 글자도 다르지 않다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { HEADER, answer, show, withoutTable } from './conftest.mjs'

const ANSWERS = ['lead-0516ae00', 'lead-0b60d7bd', 'lead-7699f2ff', 'lead-ba181d61', 'lead-c09bc5f1']

for (const name of ANSWERS) {
  test(`${name}: 표 위에 글이 있어도 검증 표를 지운다`, () => {
    const text = answer(name)
    const shown = show([text])
    assert.ok(!shown.includes(HEADER), '검증 표의 머리줄이 화면에 남아 있다')
    assert.equal(shown, withoutTable(text))
  })
}
