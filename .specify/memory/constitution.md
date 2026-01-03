<!--
SYNC IMPACT REPORT
==================
Version Change: 1.1.0 → 1.2.0 (MINOR - New testing principle added)
Modified Principles: 
  - VII. Model Response Standards → No changes (renumbered to VII)
  - NEW: VIII. Comprehensive Testing Requirements (mandatory testing standards)
Added Sections: 
  - VIII. Comprehensive Testing Requirements - Defines mandatory unit and E2E testing with >80% coverage requirement
  - Angular Standards → Testing Requirements - Expanded with E2E and stable selector guidelines
Removed Sections: None
Templates Status:
  ✅ plan-template.md - Verified (testing standards implicit in quality requirements)
  ✅ spec-template.md - Verified (acceptance criteria include test validation)
  ⚠️  tasks-template.md - REQUIRES UPDATE: Tests marked as OPTIONAL should be MANDATORY for user-facing features
  ✅ commands/*.md - Verified (testing principle applies to all implementations)
Follow-up TODOs: 
  - Update tasks-template.md to change "Tests are OPTIONAL" to "Tests are MANDATORY for user-facing features"
  - Ensure all future user stories include both unit test and E2E test tasks by default
Rationale: Elevated testing from recommendation to constitutional requirement. All user-facing features must have comprehensive test coverage (unit + E2E) to ensure quality, prevent regressions, and validate design compliance. This is a new mandatory requirement without breaking existing code, warranting MINOR version bump.
-->

# NgEditor Constitution

## Core Principles

### I. Standalone Components First

All Angular components, directives, and pipes MUST be standalone (default in Angular 21+). NgModules are prohibited except for legacy integration scenarios which require explicit architectural justification.

**Rationale**: Standalone components reduce boilerplate, improve tree-shaking, simplify lazy loading, and align with Angular's modern architecture. This is Angular's recommended approach as of v14+ and the default in v20+.

### II. Signals for State Management

Component state MUST use Angular signals (`signal()`, `computed()`, `effect()`). State transformations MUST be pure and predictable. The `mutate()` method is prohibited; use `update()` or `set()` instead.

**Rationale**: Signals provide fine-grained reactivity, simplify change detection (OnPush by default), eliminate zone.js complexity, and align with Angular's future reactive primitives.

### III. Modern Template Syntax

Templates MUST use native control flow (`@if`, `@for`, `@switch`) instead of structural directives (`*ngIf`, `*ngFor`, `*ngSwitch`). Class and style bindings MUST be used directly; `ngClass` and `ngStyle` are prohibited.

**Rationale**: Native control flow improves type safety, editor support, performance, and readability. It's the recommended syntax in Angular 17+ and signals framework maturity.

### IV. Accessibility First (NON-NEGOTIABLE)

All UI components MUST pass AXE accessibility checks and meet WCAG AA minimums including focus management, color contrast (4.5:1 for normal text), and ARIA attributes. Keyboard navigation MUST be fully functional.

**Rationale**: Accessibility is a fundamental right, not a feature. It's legally required in many jurisdictions and demonstrates professional quality. Angular provides excellent tools (`@angular/aria`, `@angular/cdk/a11y`) that must be leveraged.

### V. TypeScript Strict Mode

TypeScript strict mode MUST be enabled. Type `any` is prohibited; use `unknown` when type is uncertain. Prefer type inference when obvious. All public APIs MUST have explicit return types.

**Rationale**: Strict typing catches bugs at compile time, improves IDE support, enables confident refactoring, and serves as living documentation. The `any` type defeats TypeScript's purpose.

### VI. Component Architecture Discipline

Components MUST be small, focused on single responsibility, and use `ChangeDetectionStrategy.OnPush`. Use `input()` and `output()` functions (not decorators). Prefer inline templates for small components (<30 lines). Prefer Reactive Forms over Template-driven forms.

**Rationale**: Small, focused components are easier to test, reuse, and maintain. OnPush improves performance. Modern input/output functions provide better type safety and align with signal-based architecture.

### VII. Model Response Standards

所有的問答與文件內容 MUST 使用台灣習慣用語及繁體中文呈現。All technical documentation and code comments MUST be in English (international standard). Process flows and architectures MUST be visualized using Mermaid diagram format when ASCII/text description is insufficient.

**標準規定**:

- 用戶對話：繁體中文，台灣習慣用語（例：「通知」而非「提醒」；「元件」而非「組件」；「函式庫」而非「庫」）
- 程式碼與技術註解：English（全球標準，利於開源協作）
- 流程圖表達：Mermaid 格式 `graph TD`、`sequenceDiagram`、`stateDiagram` 等
- 複雜架構：優先使用 Mermaid diagram，輔以文字說明

**Rationale**: 繁體中文與台灣用語提升本地使用者體驗和文件可讀性；英文程式碼維持國際協作標準；Mermaid 圖表格式提供版本控制相容性、易於複用與維護。

### VIII. Comprehensive Testing Requirements (NON-NEGOTIABLE)

All user-facing features MUST have both unit tests and E2E tests. Implementation is NOT considered complete until all tests pass. Tests MUST be written to validate design specifications, not just code coverage.

**Testing Standards**:

- **Unit Tests**: All services, components, and utilities MUST have unit tests with >80% code coverage
- **E2E Tests**: All user interactions and workflows that can be tested through UI MUST have E2E test cases using Playwright
- **Test-First Approach**: Tests SHOULD be written before or alongside implementation to ensure testability
- **Test Maintenance**: Tests MUST be updated when functionality changes and MUST pass before merging
- **Accessibility Tests**: All UI components MUST include accessibility validation in E2E tests (ARIA attributes, keyboard navigation, screen reader support)

**Test Organization**:

- Unit tests: `<component-name>.spec.ts` colocated with implementation
- E2E tests: `apps/<app-name>/src/app/e2e/<feature>.spec.ts`
- Test selectors: Use stable selectors (data-testid, role, aria-label) instead of CSS classes
- Test independence: Each test MUST be independent and able to run in any order

**Rationale**: Comprehensive testing ensures code quality, prevents regressions, validates design compliance, and enables confident refactoring. E2E tests verify the complete user experience, while unit tests validate individual components. Accessibility testing ensures inclusive design. Without tests, feature implementation is incomplete and unmaintainable.

## Angular Standards

### Nx Monorepo Organization

- Use Nx CLI commands (`npx nx g @nx/angular:component`) for all code generation
- Libraries MUST be created with clear boundaries (feature, ui, data-access, util)
- Shared components belong in libraries, not directly in apps
- Use Nx project tags for enforcing architectural boundaries

### Dependency Injection

- Use `inject()` function instead of constructor injection
- Services MUST use `providedIn: 'root'` for singletons
- Design services around single responsibility
- Avoid service dependencies on components

### Templates & Styling

- Keep templates simple; complex logic belongs in component class
- Do not use arrow functions in templates (not supported)
- Do not assume globals like `new Date()` are available in templates
- Use `NgOptimizedImage` for all static images (not for inline base64)
- Prefer inline styles for small components; use relative paths for external styles

### Testing Requirements

- Components MUST be independently testable as per user story boundaries
- Use Vitest (configured in project) for unit and integration tests
- Use Playwright for E2E tests (Desktop Chrome minimum)
- All user-facing features MUST have both unit tests (>80% coverage) AND E2E tests
- Test accessibility requirements using AXE integration or Playwright accessibility assertions
- Tests MUST validate design specifications, not just achieve code coverage
- Mock external dependencies; avoid testing implementation details
- Use stable test selectors (data-testid, role, aria-label) instead of CSS classes

### Performance

- Implement lazy loading for feature routes
- Use `trackBy` functions with `@for` loops when rendering collections
- Defer loading of below-the-fold content when possible
- Monitor bundle sizes via Nx build analyzer

## Development Workflow

### Code Generation

All components, services, directives, and pipes MUST be generated using Nx CLI:

```bash
npx nx g @nx/angular:component <name>
npx nx g @nx/angular:service <name>
npx nx g @nx/angular:library <name>
```

### Quality Gates

- All code MUST pass ESLint checks (configured: `eslint.config.mjs`)
- TypeScript compilation MUST succeed with zero errors
- Accessibility checks MUST pass (AXE or equivalent)
- Code review required for all changes

### Version Control

- Feature branches follow `###-feature-name` pattern (as per spec system)
- Commits MUST be atomic and descriptive
- Breaking changes MUST be documented and approved

### Documentation

- User-facing features require documentation in `/docs` or inline JSDoc
- Complex logic MUST include inline comments explaining "why", not "what"
- README updates required for new libraries or significant features

## Governance

This constitution supersedes all other development practices. All code reviews, architectural decisions, and quality assessments MUST verify compliance with these principles.

**Amendment Process**: Changes to this constitution require:

1. Written proposal documenting rationale and impact
2. Review of affected templates (plan, spec, tasks) and update if needed
3. Team consensus (or designated maintainer approval for solo projects)
4. Version bump following semantic versioning rules
5. Update of Sync Impact Report

**Complexity Justification**: Violations of any principle MUST be documented in the `Complexity Tracking` section of the implementation plan with clear justification and explanation of why simpler alternatives are insufficient.

**Template Alignment**: Development artifacts (plan.md, spec.md, tasks.md) generated from `.specify/templates/` MUST align with these principles. Template updates MUST be propagated when constitution changes.

**Version**: 1.2.0 | **Ratified**: 2026-01-03 | **Last Amended**: 2026-01-03
