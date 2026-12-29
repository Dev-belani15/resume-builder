# Contributing to TalentForge

## Local development

Run `npm ci`, configure `.env.local` with non-production provider credentials only if exercising live AI, then `npm run dev`.

Read the project [README](README.md) for platform-specific instructions and current limitations.

## Validate a change

`npm run typecheck`, `npm test`, `npm run build`

Use fictional resumes to check document import, edit accept/reject, identity masking, template preview and PDF/DOCX export. Mock the provider in automated tests.

Run the relevant checks before submitting a change. Do not claim an untested platform, deployment or integration is verified.

## Change guidelines

- Keep changes focused and explain the user-facing behavior.
- Preserve existing functionality, accessibility and supported platforms.
- Include relevant tests or manual verification steps.
- Update the README when setup, interfaces, or configuration changes.
- Submit small, descriptive commits. Review the diff for unrelated generated files and confidential information.

## Privacy and security

Never commit resume documents, API keys, personal details, logs containing resumes, or `.env` files. Keep provider keys server-side.

Use synthetic test fixtures and never test against a production account or data store without explicit authorization. See [SECURITY.md](SECURITY.md) for how to report security issues.

## Licensing

Review any license and asset credits included with the repository before contributing or redistributing work. If a license has not been supplied, seek the maintainer's permission instead of assuming an open-source license.
