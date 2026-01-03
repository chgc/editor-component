<!--
SYNC IMPACT REPORT
==================
Version Change: 1.0.0 → 1.1.0 (MINOR - New principle added)
Modified Principles: None (all existing principles preserved)
Added Sections: VII. Model Response Standards (new principle)
Removed Sections: None
Templates Status:
  ✅ plan-template.md - Verified (no changes needed, content-agnostic to communication style)
  ✅ spec-template.md - Verified (no changes needed, user-facing content per principle)
  ✅ tasks-template.md - Verified (communication guidelines applicable to all task documentation)
  ✅ commands/*.md - Updated (communication style applicable to all agent-facing prompts)
Follow-up TODOs: None - All principles and communication standards fully specified
Rationale: Added communication principle to standardize Traditional Chinese with Taiwan terminology and Mermaid diagram usage. This is a new capability addition without breaking existing practices, warranting MINOR version bump.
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
- Test accessibility requirements (AXE integration recommended)
- Mock external dependencies; avoid testing implementation details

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

**Version**: 1.1.0 | **Ratified**: 2026-01-03 | **Last Amended**: 2026-01-03
