# Python guide
Python 프로젝트의 포맷, lint, 에디터 설정, CI 검사를 만들거나 고칠 때 읽는 문서다.
커밋 전에 CI와 같은 검사를 로컬에서 돌리는 절차는 `docs/git/git.md`의 "커밋, PR, merge" 1번에 있다.


## 포맷과 lint
1. `[필수]` 포맷과 lint는 ruff 하나로 할 것(`ruff format`, `ruff check`).
   - black, isort, flake8를 함께 두지 말 것.
   - 이유: 포매터가 둘이면 같은 파일을 서로 다르게 고쳐, 저장할 때와 검사할 때 결과가 달라진다.
2. `[필수]` ruff는 `pyproject.toml`의 개발 의존성 그룹(`[dependency-groups]`의 `dev`)에 넣고, lock 파일(e.g. `uv.lock`)로 버전을 고정할 것.
   - 운영 이미지는 이 그룹을 설치하지 말 것(e.g. `uv sync --no-dev`).
3. `[권장]` 줄 길이 등 포맷 설정은 ruff 기본값(88자)을 쓸 것.
   - 바꿀 때는 `pyproject.toml`의 `[tool.ruff]`에만 적을 것.


## 에디터
1. `[필수]` 저장할 때 ruff로 포맷하는 VS Code 설정 파일을 리포 안에 두고, git이 추적하게 할 것(`.gitignore`에 넣지 말 것). 커밋은 `docs/git/git.md`의 절차를 따른다.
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
1. `[필수]` push와 PR마다 lock 파일의 ruff로 `ruff check .`과 `ruff format --check .`을 돌리는 워크플로를 둘 것.
   - e.g. `.github/workflows/lint.yml`:
     ```yaml
     steps:
       - uses: actions/checkout@v7
       - uses: astral-sh/setup-uv@v10.4.1
       - run: uv sync --locked --only-group dev
       - run: uv run ruff check .
       - run: uv run ruff format --check .
     ```
   - action 버전은 작성할 때 각 리포의 최신 릴리스 태그로 확인할 것.
2. `[금지]` pre-commit 훅으로 포맷과 lint를 강제하지 말 것.
   - 이유: 커밋할 때마다 막혀 불편하다. 강제는 CI가 맡는다.
