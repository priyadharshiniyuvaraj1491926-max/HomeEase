# Customer data handling guidance

## Data handled by HomeEase

The current application stores customer name, email address, password hash, session version, and booking information. It also stores service catalogue, provider, administrator audit, and booking status records.

## Handling principles

- Collect only information required to provide the account and booking workflow.
- Never store plaintext passwords; use the existing password-hashing flow.
- Do not include passwords, cookies, authorization material, or full customer records in logs.
- Restrict database and backup access to trusted operators.
- Use authenticated ownership checks before returning customer booking data.
- Keep administrator privileges limited to approved operational users.

## Support and screenshots

Before sharing logs or screenshots, remove email addresses, names, booking identifiers, cookies, and any other personal details not required to explain the issue.

## Retention and deletion

Define retention periods before production use. Backups should follow the same access controls as the primary database and should be deleted according to the approved retention schedule.

This guide is operational guidance, not a legal compliance certification. Deployment owners must confirm applicable privacy requirements for their operating region.
