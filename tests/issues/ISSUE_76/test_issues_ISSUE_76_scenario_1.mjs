/**
 * 시나리오 1: 입출력 칸의 수와 이름 길이를 바꾼 변형.
 *
 * 이슈
 *   입출력 칸이 한 줄에 하나씩 세로로 쌓인다.
 *
 * 원인 분석
 *   입출력 칸도 맨 바깥의 칸이어서, 맨 바깥을 한 줄에 하나씩 놓는 배치에서 한 줄을 혼자 쓴다.
 *
 * 솔루션
 *   입출력 칸을 정의 순서대로 한 줄에 5개까지 가로로 놓고, 폭을 넘으면 5개가 되기 전이라도 다음 줄로 넘긴다.
 *
 * 테스트
 *   - 사용자가 하는 일: 입출력 칸이 여럿인 정의로 logics.png 를 그린다.
 *   - 예제 입력: 기준은 로컬의 dotfiles 정의다. 위 또는 아래 한쪽의 입출력 칸 수만 1, 2, 5, 6, 10, 11 개로 바꾼 변형과,
 *     한쪽 칸 5개의 이름만 네 번 되풀이해 길게 만든 변형을 쓴다.
 *   - 통과 조건: 줄마다 5개 이하, 정의 순서대로 왼쪽에서 오른쪽, 서로 겹치지 않음, 그림 폭 안,
 *     입력 칸은 처리 칸 위와 출력 칸은 처리 칸 아래. 칸 수만 바꾼 변형은 줄 수가 칸 수를 5로 나눠 올린 수이고,
 *     이름이 긴 변형은 두 줄 이상이다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { GAP_X, PER_ROW, REAL, ROW_LIMIT, checkRows, hasReal, real, render, rowsOf, sides, withIoCount, withLongTitles } from './conftest.mjs'

const skip = !hasReal('dotfiles') && `${REAL.dotfiles} 이 없다`
const COUNTS = [1, 2, 5, 6, 10, 11]
const SIDE_NAMES = { top: '입력 칸', bottom: '출력 칸' }

for (const side of ['top', 'bottom']) {
  for (const n of COUNTS) {
    // ISSUE_78 에서 출력 칸은 한 줄에 하나씩 세로로 놓기로 바꿨다.
    const expected = side === 'top' ? Math.ceil(n / PER_ROW) : n
    test(`${SIDE_NAMES[side]} ${n}개는 ${expected}줄에 놓인다`, { skip }, () => {
      const logics = withIoCount(real('dotfiles'), side, n)
      assert.equal(sides(logics)[side].length, n)
      const rows = checkRows(assert, render(logics), logics, side)
      assert.equal(rows.length, expected, `${rows.length}줄에 놓였다`)
    })
  }

  test(`이름이 긴 ${SIDE_NAMES[side]} 5개는 그림 폭을 넘지 않게 다음 줄로 넘어간다`, { skip }, () => {
    const logics = withLongTitles(withIoCount(real('dotfiles'), side, PER_ROW), side, 4)
    const drawing = render(logics)
    const cells = rowsOf(drawing, logics, side).flat()
    // 다섯 칸을 한 줄에 이으면 폭을 넘는 변형인지 먼저 본다.
    assert.ok(cells.reduce((sum, c) => sum + c.w, 0) + GAP_X * (cells.length - 1) > ROW_LIMIT, '변형의 이름이 충분히 길지 않다')
    const rows = checkRows(assert, drawing, logics, side)
    assert.ok(rows.length >= 2, `${rows.length}줄에 놓였다`)
  })
}
