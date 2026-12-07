# Python guide

Python 프로젝트의 포맷, lint, 에디터 설정, CI 검사를 만들거나 고칠 때 읽는 문서다.


## 포맷과 lint

1. 포맷과 lint 는 ruff 하나로 한다. 명령은 `ruff format` 과 `ruff check` 다.
   - black, isort, flake8 을 함께 두지 않는다.
   - 포매터가 둘이면 같은 파일을 서로 다르게 고쳐, 저장할 때와 검사할 때 결과가 달라진다.
2. ruff 는 `pyproject.toml` 의 `[dependency-groups]` 아래 `dev` 그룹에 넣고, `uv.lock` 같은 lock 파일로 버전을 고정한다.
   - 운영 이미지는 이 그룹을 설치하지 않는다. 예: `uv sync --no-dev`.
3. 줄 길이 같은 포맷 설정은 ruff 기본값을 쓴다. 기본 줄 길이는 88자다.
   - 바꿀 때는 `pyproject.toml` 의 `[tool.ruff]` 에만 적는다.


## 에디터

1. 저장할 때 ruff 로 포맷하는 VS Code 설정 파일을 리포 안에 두고, git 이 추적하게 한다. `.gitignore` 에 넣지 않는다.
   - `.vscode/settings.json`:
     ```json
     "[python]": {
       "editor.formatOnSave": true,
       "editor.defaultFormatter": "charliermarsh.ruff",
       "editor.codeActionsOnSave": { "source.organizeImports.ruff": "explicit" }
     }
     ```
   - `.vscode/extensions.json`: `{ "recommendations": ["charliermarsh.ruff"] }`


## CI

1. push 와 PR 마다 lock 파일의 ruff 로 `ruff check .` 과 `ruff format --check .` 을 돌리는 워크플로를 둔다.
   - 예: `.github/workflows/lint.yml`
     ```yaml
     steps:
       - uses: actions/checkout@<최신 릴리스 태그>
       - uses: astral-sh/setup-uv@<최신 릴리스 태그>
       - run: uv sync --locked --only-group dev
       - run: uv run ruff check .
       - run: uv run ruff format --check .
     ```
   - action 버전은 워크플로를 쓸 때 각 리포의 최신 릴리스 태그를 확인해 적는다.
2. 커밋 전에 CI 와 같은 명령을 로컬에서 돌려 통과시킨다.
3. pre-commit 훅으로 포맷과 lint 를 강제하지 않는다.
   - 커밋할 때마다 막혀 불편하다. 강제는 CI 가 맡는다.
