/**
 * 시나리오 1: 입출력 칸의 수와 이름 길이를 바꾼 변형.
 *
 * 이슈
 *   입력 칸이 한 줄에 나란히 놓이면 한 칸에서 나온 선이 옆 칸들의 번호표 밑을 지나간다.
 *
 * 원인 분석
 *   칸 아래로 나가는 가로 통로가 번호표 높이에서 시작한다.
 *
 * 솔루션
 *   칸 아래로 나가는 통로를 번호표 아래 끝을 지난 자리부터 두고, 통로끼리의 간격을 5 로 줄인다.
 *
 * 테스트
 *   - 사용자가 하는 일: 입출력 칸이 여럿인 정의로 logics.png 를 그린다.
 *   - 예제 입력: 기준은 로컬의 dotfiles 정의다. 위 또는 아래 한쪽의 입출력 칸 수만 2, 5, 6, 11 개로 바꾼 변형과,
 *     한쪽 칸 5개의 이름만 네 번 되풀이해 길게 만든 변형을 쓴다.
 *   - 통과 조건: 선이 다른 번호표 밑을 지나는 곳이 없고, 선은 모두 #9aa4b5 이며, 입력 칸에서 처음 나오는 번호는 1 부터 이어진다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { LINE, REAL, draw, hasReal, inputNumbers, lineColors, real, underBadges, withIoCount, withLongTitles } from './conftest.mjs'

const skip = !hasReal('dotfiles') && `${REAL.dotfiles} 이 없다`
const SIDE_NAMES = { top: '입력 칸', bottom: '출력 칸' }

const variants = []
for (const side of ['top', 'bottom']) {
  for (const n of [2, 5, 6, 11]) variants.push([`${SIDE_NAMES[side]} ${n}개`, () => withIoCount(real('dotfiles'), side, n)])
  variants.push([`이름이 긴 ${SIDE_NAMES[side]} 5개`, () => withLongTitles(withIoCount(real('dotfiles'), side, 5), side, 4)])
}

for (const [name, make] of variants) {
  test(`${name}: 선이 다른 번호표 밑을 지나지 않고, 모두 한 가지 색이며, 입력 번호가 이어진다`, { skip }, () => {
    const drawing = draw(make())
    const found = underBadges(drawing)
    assert.equal(found.length, 0, `${found.length}곳: ${JSON.stringify(found.map((f) => f.at))}`)
    assert.deepEqual(lineColors(drawing), [LINE], `선 색: ${lineColors(drawing)}`)
    const numbers = inputNumbers(drawing)
    assert.deepEqual(numbers, numbers.map((_, i) => i + 1), `입력 칸의 번호: ${numbers}`)
  })
}
