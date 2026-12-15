/**
 * 대표 시나리오: 실제 정의의 입출력 칸과 선.
 *
 * 이슈
 *   입출력 칸이 한 줄에 하나씩 세로로 쌓여 그림이 위아래로 길어지고, 선이 진해 칸과 글자가 잘 읽히지 않는다.
 *
 * 원인 분석
 *   맨 바깥의 칸과 상자를 모두 한 줄에 하나씩 놓고, 선의 불투명도가 0.6 으로 정해져 있다.
 *
 * 솔루션
 *   입출력 칸을 한 줄에 5개까지 가로로 놓고, 선의 불투명도를 0.4 로 낮춘다.
 *
 * 테스트
 *   - 사용자가 하는 일: 프로젝트에서 python3 ~/.claude/scripts/logics/visualization.py 로 logics.png 를 그린다.
 *   - 예제 입력: 로컬에 있는 실제 정의 둘. comic-translator 는 입력 칸 1개와 출력 칸 3개, dotfiles 는 입력 칸 4개와 출력 칸 4개다.
 *   - 통과 조건: 입력 칸과 출력 칸이 각각 한 줄에 놓이고, 선의 불투명도가 0.6 보다 낮다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { REAL, checkRows, hasReal, real, render, sides } from './conftest.mjs'

for (const name of Object.keys(REAL)) {
  // ISSUE_78 에서 출력 칸은 한 줄에 하나씩 세로로 놓기로 바꿨다.
  test(`${name}: 입력 칸은 한 줄에, 출력 칸은 한 줄에 하나씩 놓이고 선이 더 흐리다`, { skip: !hasReal(name) && `${REAL[name]} 이 없다` }, () => {
    const logics = real(name)
    const drawing = render(logics)
    for (const side of ['top', 'bottom']) {
      const rows = checkRows(assert, drawing, logics, side)
      const expected = side === 'top' ? 1 : sides(logics).bottom.length
      assert.equal(rows.length, expected, `${side} 의 입출력 칸이 ${rows.length}줄에 놓였다`)
    }
    assert.ok(drawing.opacity < 0.6, `선의 불투명도가 ${drawing.opacity} 다`)
  })
}
