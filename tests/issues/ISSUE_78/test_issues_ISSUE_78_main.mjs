/**
 * 대표 시나리오: 실제 정의의 선, 번호표, 번호.
 *
 * 이슈
 *   선이 다른 칸의 번호표 밑으로 지나가 다른 선과 만나는 곳이 가려지고, 선마다 색이 달라 진하기가 달라 보인다.
 *   번호가 flows 에 적힌 순서여서 맨 위 입력 칸이 1, 3, 5, 7, 18 처럼 건너뛴다.
 *
 * 원인 분석
 *   칸 사이의 가로 통로가 번호표 높이에 놓이고, 선을 보내는 묶음의 색으로 칠한다. 번호를 flows 의 순서로 매긴다.
 *
 * 솔루션
 *   가로 통로를 번호표 아래로 내리고, 선은 회색 하나로 칠하며 번호표 테두리에만 묶음 색을 남긴다.
 *   번호는 그림에서 보낸 칸의 자리 순서로 매기고, 이름이 같은 값은 번호 하나를 쓴다.
 *
 * 테스트
 *   - 사용자가 하는 일: 프로젝트에서 python3 ~/.claude/scripts/logics/visualization.py 로 logics.png 를 그린다.
 *   - 예제 입력: 로컬에 있는 실제 정의 둘. 묶음이 셋씩 있고 입출력 칸이 위아래에 있다.
 *   - 통과 조건: 선이 다른 번호표 밑을 지나는 곳이 없고, 선은 모두 #9aa4b5 이며, 번호표 테두리는 묶음 색이나 #4f76ad 다.
 *     입력 칸에서 처음 나오는 번호는 왼쪽부터 1, 2, 3 으로 이어지고, 번호의 수는 값 이름의 수와 같다.
 */
import assert from 'node:assert/strict'
import test from 'node:test'

import { IO_BADGE, LANE_COLORS, LINE, REAL, badgeColors, draw, hasReal, inputNumbers, lineColors, real, underBadges } from './conftest.mjs'

for (const name of Object.keys(REAL)) {
  const skip = !hasReal(name) && `${REAL[name]} 이 없다`

  test(`${name}: 선이 다른 번호표 밑을 지나지 않는다`, { skip }, () => {
    const found = underBadges(draw(real(name)))
    assert.equal(found.length, 0, `${found.length}곳: ${JSON.stringify(found.map((f) => f.at))}`)
  })

  test(`${name}: 선은 모두 한 가지 색이고 번호표 테두리는 묶음 색이다`, { skip }, () => {
    const drawing = draw(real(name))
    assert.deepEqual(lineColors(drawing), [LINE], `선 색: ${lineColors(drawing)}`)
    const badges = badgeColors(drawing)
    assert.ok(badges.length > 1, `번호표 테두리 색: ${badges}`)
    for (const color of badges) assert.ok([...LANE_COLORS, IO_BADGE].includes(color), `번호표 테두리 색 ${color}`)
  })

  test(`${name}: 입력 칸에서 처음 나오는 번호는 1 부터 이어지고, 이름이 같은 값은 번호 하나다`, { skip }, () => {
    const logics = real(name)
    const drawing = draw(logics)
    const numbers = inputNumbers(drawing)
    assert.deepEqual(numbers, numbers.map((_, i) => i + 1), `입력 칸의 번호: ${numbers}`)
    const names = new Set(logics.flows.map(([, , value]) => value))
    assert.equal(new Set(drawing.badges.map((b) => b.no)).size, names.size)
  })
}
