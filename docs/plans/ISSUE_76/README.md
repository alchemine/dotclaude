### 이슈

1. 로직 그림 `logics.png` 의 선이 진해서 칸과 글자가 잘 읽히지 않는다.
   * ASIS: 선을 불투명도 0.6 으로 그린다.
   * TOBE: 선을 불투명도 0.4 로 그린다.
2. 입출력 칸이 한 줄에 하나씩 세로로 쌓여 그림이 위아래로 길어진다.
   * ASIS: 값을 보내는 입출력 칸은 그림 위에, 받기만 하는 입출력 칸은 그림 아래에 한 줄에 하나씩 놓인다. 입력이 넷이면 그림 위에 네 줄이 생긴다.
   * TOBE: 위와 아래 모두 한 줄에 5개까지 가로로 놓고, 6번째부터 다음 줄로 넘긴다.
3. `/task` 의 작업 키만 보고는 GitHub 이슈인지 Jira 티켓인지 알 수 없다.
   * ASIS: 작업 키가 GitHub 이슈 번호이면 이슈 문서 폴더와 재현 테스트 폴더의 이름이 `76` 처럼 번호만 남는다.
   * TOBE: GitHub 이슈는 `ISSUE_76`, Jira 티켓은 `CMT_123` 처럼 출처를 앞에 붙인다.

### 원인 분석

1. `scripts/logics/page.html` 의 선 불투명도가 0.6 으로 정해져 있다.
2. `page.html` 의 배치는 맨 바깥의 칸과 상자를 모두 한 줄에 하나씩 놓는다. 입출력 칸도 맨 바깥의 칸이어서 한 줄을 혼자 쓴다.
3. `commands/task.md` 는 폴더 이름에 쓰는 키를 "작업 키의 `-` 를 `_` 로 바꾼 것"으로 정한다. Jira 키는 `CMT-123` 처럼 출처가 들어 있지만, GitHub 이슈 번호에는 출처가 없다.

### 솔루션

1. 선을 불투명도 0.4 로 더 흐리게 그린다.
   - `page.html` 의 `EDGE_ALPHA` 를 0.6 에서 0.4 로 바꾼다.
   - logic graph 화면에서 고른 칸에 닿지 않는 선은 0.3 으로 흐리게 한다(`docs/visualization/logic-graph/README.md` 의 외형). 그보다는 진하게 두어 그 선과 구분되게 한다.
2. 입출력 칸을 한 줄에 5개까지 가로로 놓는다. 위와 아래 모두 같다.
   - 맨 바깥을 줄 단위로 놓는다. 상자는 지금처럼 한 줄을 혼자 쓰고, 입출력 칸은 정의에 적은 순서대로 한 줄에 5개까지 칸 사이 가로 간격 28 로 잇는다.
   - 5개가 되기 전이라도 줄의 폭이 그림의 폭을 넘으면 다음 줄로 넘긴다. 상자 안의 줄과 같은 규칙이다.
   - 줄은 가운데에 맞추고, 같은 줄의 칸은 높이 가운데를 맞춘다.
   - `docs/logics/README.md` 의 `io` 와 `logics.png` 설명에 이 배치를 적는다.
3. 작업 키에 출처를 붙인다. 제목은 넣지 않는다.
   - `commands/task.md` 2절에 폴더와 파일 이름에 쓰는 `${KEY}` 를 정한다. GitHub 이슈는 `ISSUE_${번호}`, Jira 티켓은 키의 `-` 를 `_` 로 바꾼 것이다.
   - `_` 로 잇는 것은 이름이 스크립트의 이름으로 쓰일 수 있어서다. 제목은 `docs/plans/README.md` 의 한 줄에 있으므로 폴더 이름에 넣지 않는다.
   - 이미 있는 `tests/issues/74/` 를 `tests/issues/ISSUE_74/` 로, 그 안의 테스트 파일 이름을 `test_issues_ISSUE_74_*.mjs` 로 옮긴다.
4. 이 리포의 `docs/logics/` 는 프로젝트마다 두는 로직 문서의 쓰는 법을 적은 가이드다. 그래서 이 리포 자체의 로직 문서는 쓰지 않는다.

### 테스트

#### 대표 시나리오

입력은 로컬에 있는 실제 정의 두 개다. 두 정의는 비공개 리포에 있어 이 리포에 복사하지 않고, 테스트가 실행할 때 읽는다. 파일이 없는 기계에서는 건너뛴다.

Table 1. 실제 정의 두 개의 입출력 칸 줄 수, 선의 불투명도, 그림 높이.

| 입력 | Before | After |
|---|---|---|
| comic-translator. 입력 칸 1개, 출력 칸 3개 | 입력 1줄, 출력 3줄, 불투명도 0.6, 높이 1666 | 입력 1줄, 출력 1줄, 불투명도 0.4, 높이 1482 |
| dotfiles. 입력 칸 4개, 출력 칸 4개 | 입력 4줄, 출력 4줄, 불투명도 0.6, 높이 1778 | 입력 1줄, 출력 1줄, 불투명도 0.4, 높이 1226 |

높이는 `visualization.py` 가 찍은 페이지의 세로 픽셀이다.

#### 전체 테스트

테스트 파일: [conftest.mjs](https://github.com/alchemine/dotclaude/blob/8994545281a30ad1f8690c17cceaa3260f7c18e3/tests/issues/ISSUE_76/conftest.mjs), [test_issues_ISSUE_76_main.mjs](https://github.com/alchemine/dotclaude/blob/8994545281a30ad1f8690c17cceaa3260f7c18e3/tests/issues/ISSUE_76/test_issues_ISSUE_76_main.mjs), [test_issues_ISSUE_76_scenario_1.mjs](https://github.com/alchemine/dotclaude/blob/8994545281a30ad1f8690c17cceaa3260f7c18e3/tests/issues/ISSUE_76/test_issues_ISSUE_76_scenario_1.mjs), [test_issues_ISSUE_76_unittest.mjs](https://github.com/alchemine/dotclaude/blob/8994545281a30ad1f8690c17cceaa3260f7c18e3/tests/issues/ISSUE_76/test_issues_ISSUE_76_unittest.mjs)

Table 2. 검증 내용과 수정 전후.

| 검증 내용 | 개선점 | Before | After |
|---|---|---|---|
| 대표: 실제 정의의 입력 칸이 한 줄에 놓인다 | 입출력 칸 가로 배치 | 실패. dotfiles 4줄 | 통과. 둘 다 1줄 |
| 대표: 실제 정의의 출력 칸이 한 줄에 놓인다 | 입출력 칸 가로 배치 | 실패. comic-translator 3줄, dotfiles 4줄 | 통과. 둘 다 1줄 |
| 대표: 선의 불투명도가 0.6 보다 낮다 | 선을 더 흐리게 | 실패. 0.6 | 통과. 0.4 |
| 시나리오: 입출력 칸 수를 1, 2, 5, 6, 10, 11 개로 바꾼 변형에서 줄마다 5개 이하, 줄 수는 5개씩 나눈 수 | 입출력 칸 가로 배치 | 12건 중 2건 통과. n개가 n줄 | 12건 통과 |
| 시나리오: 같은 줄의 칸은 높이가 같고 정의 순서대로 왼쪽에서 오른쪽으로 놓이며 서로 겹치지 않는다 | 입출력 칸 가로 배치 | 통과. 한 줄에 하나씩이어서 성립 | 통과 |
| 시나리오: 입력 칸은 모든 처리 칸보다 위에, 출력 칸은 아래에 있다 | 입출력 칸 가로 배치 | 통과 | 통과 |
| 시나리오: 이름이 긴 입출력 칸 5개는 그림 폭을 넘지 않게 다음 줄로 넘어간다 | 입출력 칸 가로 배치 | 통과. 한 줄에 하나씩이어서 성립 | 통과. 2줄 이상 |
| 단위: 선의 불투명도가 0.3 보다 높고 0.6 보다 낮다 | 선을 더 흐리게 | 실패. 0.6 | 통과. 0.4 |

- 17개 중 3개(18%) → 17개(100%) 통과.
- 이름을 옮긴 `tests/issues/ISSUE_74/` 를 포함해 `tests/issues/` 의 테스트 73개가 모두 통과한다.

### References

- GitHub 이슈: https://github.com/alchemine/dotclaude/issues/76
