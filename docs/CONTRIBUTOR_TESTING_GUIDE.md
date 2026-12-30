# Contributor testing guide

## Local setup

- Use Python 3.10 or newer and the Node.js version documented in the README.
- Install backend dependencies with `python -m pip install -r requirements.txt`.
- Install frontend dependencies with `npm ci`.
- Keep local virtual environments, databases, and environment files out of commits.

## Backend checks

Run from the repository root:

```powershell
python -m pytest -q
```

## Frontend checks

Run from the repository root:

```powershell
npm test
npm run build
```

## Before opening a pull request

1. Pull the latest `main` and create a focused branch.
2. Add tests for changed behavior and relevant failure cases.
3. Run the appropriate test suites and build.
4. Review the diff for unrelated changes, secrets, generated files, and personal data.
5. Explain the change, validation performed, and any known limitations in the PR description.

Do not report a test as passing unless it was actually run and its result was checked.
