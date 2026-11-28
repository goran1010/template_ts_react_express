# Contributing

Contributions of any kind are welcome - bug fixes, new features, documentation, or tests.

## Getting Started

1. Fork the repository and create your branch from `main`
2. Follow [SETUP.md](./SETUP.md) to install dependencies, configure the environment, and run the app
3. Make your changes, write tests where appropriate, and make sure the checks pass (`npm run lint`, `npm run typecheck`, `npm test` and `npm run test:e2e`)
4. Open a pull request referencing any related issues

## Guidelines

- Never commit secrets, API keys, or `.env` files
- Keep commits focused; use conventional prefixes: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, etc.
- Write tests for new features or bug fixes
- Run `npm test` and `npm run test:e2e` locally before pushing; CI runs the same checks on every pull request
- Follow existing code style and patterns in the codebase

## Reporting Issues

For bugs or feature requests, open a GitHub issue. For security vulnerabilities, email <goran1010jovic@gmail.com> instead of opening a public issue.
