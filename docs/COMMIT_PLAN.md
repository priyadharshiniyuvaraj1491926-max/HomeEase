# Suggested meaningful commit plan for Issue #12

Do not create empty commits. Make each commit only after the related code change exists and tests pass. A single GitHub PR can contain multiple commits; 20 separate PRs are not required for this one issue.

1. Add Flask application factory and configuration
2. Add SQLite connection lifecycle
3. Create service category schema
4. Create service schema and constraints
5. Add category and service indexes
6. Add category repository query
7. Add service catalogue repository query
8. Add search query support
9. Add category filtering
10. Add price range filtering
11. Add service sorting options
12. Add category API endpoint
13. Add service catalogue API endpoint
14. Add service detail endpoint
15. Add catalogue page layout
16. Add catalogue search and filter controls
17. Add asynchronous catalogue loading states
18. Add service detail page and not-found state
19. Add responsive catalogue styling
20. Add automated catalogue and filter tests

Suggested branch: `feature/issue-12-service-catalogue`

Suggested PR title: `Implement service categories and catalogue workflow`

PR body should include `Closes #12`.
