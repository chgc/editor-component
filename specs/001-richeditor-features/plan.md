# Implementation Plan: Rich Text Editor with Formatting & Media

**Branch**: `001-richeditor-features` | **Date**: 2026-01-03 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-richeditor-features/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

建立富文本編輯器功能，支援文字格式化（粗體、斜體、底線、顏色、高亮、字型大小）、圖片插入與顯示、以及結構化內容（標題、列表）。使用 Tiptap (基於 ProseMirror) 作為編輯器核心，整合至 Angular 21 standalone 元件架構，實現 WYSIWYG 編輯體驗。

## Technical Context

**Language/Version**: TypeScript 5.9.2, Angular 21.0.0  
**Primary Dependencies**:

- @tiptap/core - 編輯器核心引擎
- @tiptap/pm - ProseMirror 基礎層
- @tiptap/starter-kit - 基本擴充套件 (Document, Paragraph, Text, Bold, Italic, Heading, Lists)
- @tiptap/extension-color - 文字顏色
- @tiptap/extension-text-style - 文字樣式基礎 (字型大小)
- @tiptap/extension-highlight - 文字高亮背景色
- @tiptap/extension-image - 圖片支援
- RxJS 7.8.0 - 狀態管理與事件流

**Storage**: LocalStorage 或 IndexedDB（初期用於內容持久化），未來可擴充至 backend API  
**Testing**: Vitest 4.0.8 (已配置在專案中) + @angular/build:unit-test, AXE accessibility testing  
**Target Platform**: 現代瀏覽器 (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+) 支援 ES2020  
**Project Type**: Web application (Angular SPA in Nx monorepo)  
**Performance Goals**:

- 編輯器初始化 <500ms
- 格式化操作回應 <100ms
- 5MB 圖片載入與顯示 <3s
- 10,000 字文件無明顯延遲 (60fps)

**Constraints**:

- WCAG AA 無障礙標準（色彩對比 4.5:1，鍵盤導航，ARIA 屬性）
- OnPush change detection 策略
- Bundle size 增加 <200KB (gzipped)
- 需支援離線編輯 (LocalStorage)

**Scale/Scope**:

- 單一編輯器元件
- 3 個優先級用戶故事 (P1: 文字格式化, P2: 圖片, P3: 結構化內容)
- ~5-8 個子元件 (toolbar, editor-content, image-upload, etc.)
- ~3-5 個 services (editor-state, storage, image-handler)

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

**✅ I. Standalone Components First**

- 所有編輯器元件將使用 Angular 21 standalone 架構
- 不使用 NgModules
- **Status**: PASS - 設計符合原則

**✅ II. Signals for State Management**

- 編輯器狀態（內容、選擇、格式）將使用 `signal()`, `computed()`, `effect()`
- 不使用 `mutate()`，僅用 `set()` 和 `update()`
- **Status**: PASS - 設計符合原則

**✅ III. Modern Template Syntax**

- 使用 `@if`, `@for`, `@switch` 原生控制流
- 不使用 `*ngIf`, `*ngFor`, `ngClass`, `ngStyle`
- **Status**: PASS - 設計符合原則

**✅ IV. Accessibility First (NON-NEGOTIABLE)**

- 工具列按鈕具備 ARIA labels 和 roles
- 編輯器區域具備適當 ARIA 屬性 (contenteditable, role="textbox")
- 鍵盤快捷鍵完整支援 (Ctrl+B, Ctrl+I 等)
- 色彩對比符合 WCAG AA (4.5:1)
- 焦點管理正確（toolbar → editor → images）
- 需使用 AXE 測試驗證
- **Status**: PASS - 將在設計階段納入並測試

**✅ V. TypeScript Strict Mode**

- 已啟用 TypeScript strict mode (tsconfig.json)
- 禁用 `any`，使用 `unknown` 處理不確定類型
- 所有 public API 具備明確回傳類型
- **Status**: PASS - 專案已配置

**✅ VI. Component Architecture Discipline**

- 元件使用 `ChangeDetectionStrategy.OnPush`
- 使用 `input()` 和 `output()` 函數（非裝飾器）
- 小型元件使用 inline templates (<30 lines)
- 若需表單，優先使用 Reactive Forms
- **Status**: PASS - 設計符合原則

**✅ VII. Model Response Standards**

- 所有文件使用繁體中文與台灣用語
- 程式碼註解使用英文
- 流程圖使用 Mermaid 格式
- **Status**: PASS - 本文件已遵循

**結論**: 所有 Constitution 原則檢查通過，無需 Complexity Tracking。

## Project Structure

### Documentation (this feature)

```text
specs/001-richeditor-features/
├── plan.md              # 本文件 (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── editor-api.yaml  # Tiptap Editor API contracts
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (Nx Monorepo - Angular Web App)

```text
apps/ng-editor/
└── src/
    └── app/
        ├── components/
        │   ├── editor/                    # 主編輯器元件
        │   │   ├── editor.component.ts
        │   │   ├── editor.component.css
        │   │   └── editor.component.spec.ts
        │   ├── toolbar/                   # 格式化工具列
        │   │   ├── toolbar.component.ts
        │   │   ├── toolbar-button.component.ts
        │   │   └── toolbar.component.spec.ts
        │   ├── image-upload/              # 圖片上傳處理
        │   │   ├── image-upload.component.ts
        │   │   └── image-upload.component.spec.ts
        │   └── font-size-picker/          # 字型大小選擇器
        │       ├── font-size-picker.component.ts
        │       └── font-size-picker.component.spec.ts
        ├── services/
        │   ├── editor-state.service.ts    # 編輯器狀態管理 (signals)
        │   ├── editor-state.service.spec.ts
        │   ├── storage.service.ts         # LocalStorage/IndexedDB 持久化
        │   ├── storage.service.spec.ts
        │   ├── image-handler.service.ts   # 圖片處理 (upload, base64)
        │   └── image-handler.service.spec.ts
        ├── models/
        │   ├── editor-content.model.ts    # Tiptap JSON schema types
        │   ├── formatting.model.ts        # 格式化選項 types
        │   └── image-data.model.ts        # 圖片資料 types
        └── utils/
            ├── editor-extensions.ts       # Tiptap extensions configuration
            └── accessibility-helpers.ts   # ARIA & keyboard nav helpers
```

**Structure Decision**: 選擇 Nx monorepo 內的 Angular web application 結構。所有富文本編輯器相關元件、服務與模型放置於 `apps/ng-editor/src/app/` 下，遵循 Angular 慣例的資料夾組織（components, services, models, utils）。未來如需擴充為 library，可透過 Nx 重構至 `libs/` 目錄。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                  | Why Needed         | Simpler Alternative Rejected Because |
| -------------------------- | ------------------ | ------------------------------------ |
| [e.g., 4th project]        | [current need]     | [why 3 projects insufficient]        |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient]  |

**無違反項目** - 所有設計符合 Constitution 原則，無需複雜度追蹤。

---

## Phase 0 Complete: Research

✅ **已完成** - 詳見 [research.md](./research.md)

**研究成果**:

- Tiptap 擴充套件配置策略（TextStyle, Color, FontSize, Highlight, Image）
- Angular signals 整合模式
- LocalStorage/IndexedDB 混合儲存策略
- WCAG AA 無障礙實作模式

---

## Phase 1 Complete: Design

✅ **已完成**

**交付物**:

- [data-model.md](./data-model.md) - 資料模型定義
- [contracts/editor-api.md](./contracts/editor-api.md) - API 合約
- [quickstart.md](./quickstart.md) - 快速入門指南

**設計驗證**:

- ✅ 所有實體與關係已定義
- ✅ API 合約涵蓋所有功能需求
- ✅ 快速入門指南可獨立執行

---

## Constitution Re-Check (Post-Design)

所有原則在設計階段重新驗證，持續符合 Constitution 要求。無違反項目。

---

## Next Steps

**Phase 2** (由 `/speckit.tasks` 命令執行):

- 生成 tasks.md（將功能規格分解為可執行任務）

**實作階段**:

1. 使用 Nx CLI 生成元件與服務
2. 安裝 Tiptap 依賴
3. 實作 P1-P3 user stories
4. 測試與無障礙驗證
