# Tasks: Rich Text Editor with Formatting & Media

**Input**: Design documents from `/specs/001-richeditor-features/`  
**Prerequisites**:

- plan.md (技術架構、依賴、專案結構)
- spec.md (3 個用戶故事、需求)
- research.md (技術選型、最佳實踐)
- data-model.md (資料結構)
- contracts/editor-api.md (API 合約)
- quickstart.md (快速入門指南)

**Tests**: 依規格要求，包含單元測試與整合測試任務

**Organization**: 任務按用戶故事（US1-P1, US2-P2, US3-P3）分組，支援獨立實作與測試

## 格式說明

- **[P]**: 可並行執行的任務（不同檔案、無依賴）
- **[US#]**: 任務屬於的用戶故事（US1=P1, US2=P2, US3=P3）
- 所有任務包含確切的檔案路徑

## 路徑約定

基於 plan.md 的 Nx monorepo 結構：

```
apps/ng-editor/src/app/
├── components/        # 元件
├── services/          # 服務
├── models/            # 型別模型
└── utils/             # 輔助函數
```

---

## Phase 1: Setup（專案初始化）

**目的**: 專案結構初始化與依賴安裝

- [x] T001 安裝 Tiptap 核心依賴套件（@tiptap/core, @tiptap/pm, @tiptap/starter-kit）
- [x] T002 [P] 安裝 Tiptap 擴充套件（text-style, color, highlight, image）
- [x] T003 [P] 建立 `apps/ng-editor/src/app/models/` 目錄與型別模型基礎檔案
- [x] T004 [P] 建立 `apps/ng-editor/src/app/components/` 目錄與元件骨架
- [x] T005 [P] 建立 `apps/ng-editor/src/app/services/` 目錄與服務骨架
- [x] T006 [P] 建立 `apps/ng-editor/src/app/utils/` 目錄與輔助函數
- [x] T007 配置 ESLint 與 Prettier（若未配置）

**檢查點**: 基本專案結構就緒，可開始基礎架構實作

---

## Phase 2: Foundational（基礎架構）

**目的**: 編輯器核心基礎設施，所有用戶故事依賴此階段

**⚠️ 關鍵**: 此階段未完成前，用戶故事任務無法開始

- [x] T008 建立資料模型型別定義：`apps/ng-editor/src/app/models/editor-content.model.ts` (EditorDocument, ContentNode, Mark, ImageData)
- [x] T009 [P] 建立 `apps/ng-editor/src/app/models/formatting.model.ts` (TextStyle, Color, FontSize attributes)
- [x] T010 [P] 建立 `apps/ng-editor/src/app/models/index.ts` 型別重新匯出
- [x] T011 建立 EditorStateService：`apps/ng-editor/src/app/services/editor-state.service.ts` (signal-based 狀態管理)
- [x] T012 [P] 建立 StorageService：`apps/ng-editor/src/app/services/storage.service.ts` (LocalStorage/IndexedDB 持久化)
- [x] T013 [P] 建立 ImageHandlerService：`apps/ng-editor/src/app/services/image-handler.service.ts` (base64 轉換、圖片驗證)
- [x] T014 建立 Tiptap 擴充設定：`apps/ng-editor/src/app/utils/editor-extensions.ts` (整合所有擴充)
- [x] T015 [P] 建立無障礙輔助函數：`apps/ng-editor/src/app/utils/accessibility-helpers.ts` (ARIA attributes, focus management)
- [x] T016 [P] 產生 EditorComponent 骨架：`apps/ng-editor/src/app/components/editor/editor.component.ts` (standalone, OnPush)
- [x] T017 [P] 產生 EditorComponent 樣式：`apps/ng-editor/src/app/components/editor/editor.component.css`
- [x] T018 建立 Tiptap 核心整合：在 EditorComponent 中初始化 Editor 實例，實作生命週期（OnInit, OnDestroy）
- [ ] T019 [P] 測試：EditorStateService 單元測試 `apps/ng-editor/src/app/services/editor-state.service.spec.ts`
- [ ] T020 [P] 測試：StorageService 單元測試 `apps/ng-editor/src/app/services/storage.service.spec.ts`
- [ ] T021 [P] 測試：ImageHandlerService 單元測試 `apps/ng-editor/src/app/services/image-handler.service.spec.ts`
- [ ] T022 建立基本 EditorComponent 單元測試 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`

**檢查點**: 編輯器核心架構完成，所有用戶故事可並行開始

---

## Phase 3: User Story 1 - 文字格式化與高亮 (Priority: P1) 🎯 MVP

**目標**: 支援粗體、斜體、底線、文字顏色、高亮、字型大小等基礎格式化。使用戶可在 5 分鐘內完成基本格式化描述。

**獨立測試**: 開啟編輯器 → 輸入文字 → 套用粗體/斜體/高亮 → 驗證格式正確套用與保存 → 重新載入驗證格式保留

### US1 的測試任務

- [ ] T023 [P] [US1] 合約測試：TextStyle mark 序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T024 [P] [US1] 合約測試：Color attribute 序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T025 [P] [US1] 合約測試：FontSize attribute 序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T026 [P] [US1] 合約測試：BackgroundColor (Highlight) 序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T027 [US1] 整合測試：文字格式化工作流程 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`

### US1 的實作任務

- [x] T028 [P] [US1] 實作 ToolbarComponent 骨架：`apps/ng-editor/src/app/components/toolbar/toolbar.component.ts` (standalone, input/output)
- [x] T029 [P] [US1] 實作 ToolbarComponent 樣式：`apps/ng-editor/src/app/components/toolbar/toolbar.component.css`
- [x] T030 [P] [US1] 在 EditorComponent 初始化 TextStyle, Color, FontSize, BackgroundColor 擴充
- [x] T031 [P] [US1] 實作粗體/斜體/底線命令：在 ToolbarComponent 加入對應按鈕與命令呼叫
- [x] T032 [P] [US1] 實作顏色選擇器元件：`apps/ng-editor/src/app/components/color-picker/color-picker.component.ts` (包含預設顏色清單)
- [x] T033 [P] [US1] 實作字型大小選擇器元件：`apps/ng-editor/src/app/components/font-size-picker/font-size-picker.component.ts` (預設: 12pt-24pt)
- [x] T034 [US1] 在 ToolbarComponent 整合顏色選擇器與字型大小選擇器
- [x] T035 [US1] 實作快鍵鍵綁定：Ctrl/Cmd+B (粗體), Ctrl/Cmd+I (斜體), Ctrl/Cmd+U (底線)
- [x] T036 [P] [US1] 實作 EditorComponent 公開方法：getContent(), getHTML(), setContent()
- [x] T037 [US1] 整合 EditorStateService：編輯器更新時更新狀態信號（content, characterCount）
- [x] T038 [US1] 實作內容儲存與重新載入：與 StorageService 整合，確保格式保留
- [x] T039 [P] [US1] 無障礙改進：工具列按鈕加入 ARIA label, role, title attributes
- [x] T040 [US1] 驗證快速入門指南可獨立執行（針對 US1 功能）

**檢查點**: User Story 1 完全可用並獨立測試。此時編輯器支援基本文字格式化，可做為 MVP 交付。

---

## Phase 4: User Story 2 - 圖片插入與顯示 (Priority: P2)

**目標**: 支援本地圖片插入（拖放、上傳、貼上），行內顯示，保留圖片資料。使用戶可在描述中插入視覺內容。

**獨立測試**: 開啟編輯器 → 上傳/拖放圖片 → 驗證圖片行內顯示 → 儲存 → 重新載入驗證圖片保留

### US2 的測試任務

- [ ] T041 [P] [US2] 合約測試：Image node 序列化（base64） `apps/ng-editor/src/app/services/image-handler.service.spec.ts`
- [ ] T042 [P] [US2] 合約測試：ImageData 型別驗證（alt text, size limits） `apps/ng-editor/src/app/services/image-handler.service.spec.ts`
- [ ] T043 [P] [US2] 合約測試：圖片壓縮（5MB -> <500KB） `apps/ng-editor/src/app/services/image-handler.service.spec.ts`
- [ ] T044 [US2] 整合測試：圖片上傳工作流程 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`

### US2 的實作任務

- [ ] T045 [P] [US2] 在 EditorComponent 初始化 Image 擴充 (allowBase64: true)
- [ ] T046 [P] [US2] 完善 ImageHandlerService：實作 processImage(), convertToBase64(), compressImage(), validateSize()
- [ ] T047 [P] [US2] 實作圖片上傳元件：`apps/ng-editor/src/app/components/image-upload/image-upload.component.ts`
- [ ] T048 [P] [US2] 實作圖片上傳樣式：`apps/ng-editor/src/app/components/image-upload/image-upload.component.css`
- [ ] T049 [US2] 在 EditorComponent 整合拖放與檔案選擇：監聽 drop/paste 事件，呼叫 ImageHandlerService
- [ ] T050 [US2] 實作圖片刪除功能：點擊圖片時顯示刪除按鈕或選單
- [ ] T051 [US2] 實作圖片大小調整（可選）：圖片選取時顯示 resize handles
- [ ] T052 [US2] 實作圖片替代文字（alt text）：上傳後可編輯 alt 屬性（無障礙）
- [ ] T053 [US2] 更新 StorageService：確保圖片 base64 資料正確持久化至 IndexedDB
- [ ] T054 [P] [US2] 無障礙改進：圖片加入 alt text, role="img", tab 可導航
- [ ] T055 [US2] 驗證圖片操作在 US1 基礎上正確運作（組合測試）

**檢查點**: User Story 2 完全可用。編輯器現在同時支援文字格式化與圖片插入。

---

## Phase 5: User Story 3 - 結構化內容：標題與列表 (Priority: P3)

**目標**: 支援 H1-H3 標題樣式、項目符號列表、編號列表、清單項目嵌套。使用戶可組織結構化描述內容。

**獨立測試**: 開啟編輯器 → 建立標題（H1/H2/H3） → 建立項目符號/編號列表 → 驗證結構正確 → 儲存並重新載入驗證保留

### US3 的測試任務

- [ ] T056 [P] [US3] 合約測試：Heading node 序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T057 [P] [US3] 合約測試：BulletList/OrderedList node 序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T058 [P] [US3] 合約測試：ListItem 嵌套結構序列化 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`
- [ ] T059 [US3] 整合測試：標題與列表建立工作流程 `apps/ng-editor/src/app/components/editor/editor.component.spec.ts`

### US3 的實作任務

- [ ] T060 [P] [US3] 在 ToolbarComponent 加入標題按鈕（H1, H2, H3）與命令實作
- [ ] T061 [P] [US3] 在 ToolbarComponent 加入列表按鈕（項目符號, 編號）與命令實作
- [ ] T062 [US3] 實作快捷鍵：# + 空格 → H1, ## + 空格 → H2, ### + 空格 → H3
- [ ] T063 [US3] 實作快捷鍵：- 或 \* + 空格 → 項目符號列表, 1. + 空格 → 編號列表
- [ ] T064 [US3] 實作列表項目縮排：Tab 增加層級, Shift+Tab 減少層級
- [ ] T065 [US3] 實作列表項目換行：Enter 新增項目, Backspace 合併項目
- [ ] T066 [P] [US3] 無障礙改進：標題使用語意化 <h1>-<h3> tag, 列表使用 <ul>/<ol>/<li>
- [ ] T067 [US3] 驗證標題與列表在 US1 + US2 基礎上正確運作（三功能組合測試）

**檢查點**: User Story 3 完全可用。編輯器現在支援完整的文字格式化、圖片插入、結構化內容。

---

## Phase 6: Polish & 交叉關切事項

**目的**: 非功能性改進與整體品質提升

- [ ] T068 [P] 完整單元測試涵蓋：所有元件與服務 >80% 覆蓋率
- [ ] T069 [P] 無障礙測試：使用 AXE 或 axe-core 驗證 WCAG AA 合規
- [ ] T070 [P] 效能測試：編輯器初始化 <500ms, 格式操作回應 <100ms
- [ ] T071 [P] Bundle size 檢驗：Tiptap 相關增加 <200KB (gzipped)
- [ ] T072 [P] 文件更新：README.md 加入編輯器使用說明
- [ ] T073 [P] 文件更新：components/ 目錄下各元件加入 JSDoc 註解
- [ ] T074 執行 quickstart.md 完整驗證：確保新開發人員可按指南獨立執行
- [ ] T075 重構與代碼清理：移除未使用的程式碼，統一程式碼風格
- [ ] T076 [P] 瀏覽器相容性測試：Chrome, Firefox, Safari, Edge 最新版
- [ ] T077 離線功能驗證：編輯內容在 DevTools 斷網模式下可正常保存
- [ ] T078 記憶體洩漏檢測：長時間編輯，多次 destroy/recreate editor，驗證無記憶體積累
- [ ] T079 生成發行筆記：記錄此功能的主要能力、已知限制、未來改進方向

**檢查點**: 編輯器功能完成、文件完整、測試充分、品質達標。

---

## 依賴與執行順序

### Phase 依賴

```mermaid
graph TD
    P1["Phase 1: Setup"] --> P2["Phase 2: Foundational"]
    P2 --> US1["Phase 3: US1 (P1)"]
    P2 --> US2["Phase 4: US2 (P2)"]
    P2 --> US3["Phase 5: US3 (P3)"]
    US1 --> P6["Phase 6: Polish"]
    US2 --> P6
    US3 --> P6
```

### 用戶故事依賴

| 故事            | 優先級   | 獨立可測 | 依賴         |
| --------------- | -------- | -------- | ------------ |
| US1: 文字格式化 | P1 (MVP) | ✅ 是    | Phase 2 only |
| US2: 圖片插入   | P2       | ✅ 是    | Phase 2 only |
| US3: 標題與列表 | P3       | ✅ 是    | Phase 2 only |

三個用戶故事在 Phase 2 完成後可**完全並行**開始。

### 並行機會

**Setup Phase (T001-T007)**:

- T002-T007 可完全並行執行（不同檔案，無依賴）

**Foundational Phase (T008-T022)**:

- T009-T010, T012-T013, T015-T017, T019-T021 可並行執行
- T011 依賴 T008 完成
- T018 依賴 T014, T011 完成
- T022 依賴 T016, T018 完成

**User Story Phases (T023+)**:

- Phase 3, 4, 5 可**完全並行**執行（不同元件，不同檔案，無交叉依賴）

### 用戶故事內並行

**US1 內部並行**:

```
T023-T026: 測試可並行
T028-T029, T031-T033: 元件可並行
T035-T039: 功能實作可並行（除依賴項）
```

**US2 內部並行**:

```
T041-T043: 測試可並行
T045-T048: 圖片處理可並行
```

**US3 內部並行**:

```
T056-T058: 測試可並行
T060-T061, T066: 功能實作可並行
```

---

## 並行執行範例

### 單人開發（順序執行）

```
1. 完成 Setup (T001-T007): ~2-3 小時
2. 完成 Foundational (T008-T022): ~8-10 小時
3. 完成 US1 (T023-T040): ~6-8 小時  → MVP 可測試
4. 完成 US2 (T041-T055): ~6-8 小時
5. 完成 US3 (T056-T067): ~4-6 小時
6. 完成 Polish (T068-T079): ~4-6 小時
```

### 三人團隊（並行開發）

```
Day 1:
- Developer A, B, C 一起完成 Setup + Foundational

Day 2-3:
- Developer A: US1 (T023-T040)
- Developer B: US2 (T041-T055)
- Developer C: US3 (T056-T067)
並行進行，互不阻礙

Day 4:
- 全體完成 Polish (T068-T079)
```

---

## 實作策略

### MVP 優先（僅 US1）

1. ✅ 完成 Phase 1 + Phase 2
2. ✅ 完成 Phase 3 (US1)
3. **停止並驗證**: 獨立測試 US1，確認文字格式化功能完整可用
4. **部署/演示** MVP 版本（僅支援文字格式化）
5. 根據反饋決定是否繼續 US2, US3

### 增量交付

1. Phase 1 + 2 完成 → Foundation 就緒
2. - US1 → 測試 → 交付 MVP (文字格式化)
3. - US2 → 測試 → 交付增強 (加圖片)
4. - US3 → 測試 → 交付完整功能 (加結構)
5. 每個故事獨立添加價值，不破壞現有功能

### 預期時程

- **Setup**: 2-3 小時
- **Foundational**: 8-10 小時
- **US1 (MVP)**: 6-8 小時 → 總計 16-21 小時可交付 MVP
- **US2 + US3 + Polish**: 14-20 小時 → 總計 30-41 小時完整產品

---

## 檢查清單與暫停點

### 必須驗證的檢查點

| 檢查點           | 驗證方式                | 通過標準                                  |
| ---------------- | ----------------------- | ----------------------------------------- |
| **Phase 1 完成** | 所有 T001-T007 ✅       | npm install 成功，目錄結構正確            |
| **Phase 2 完成** | 所有 T008-T022 ✅       | 所有服務與模型編譯無誤，基本單元測試 >80% |
| **US1 可用**     | T023-T040 ✅ + 手動測試 | 文字格式化工作，快捷鍵有效，格式保存      |
| **US2 可用**     | T041-T055 ✅ + 手動測試 | 圖片上傳，行內顯示，persist 正確          |
| **US3 可用**     | T056-T067 ✅ + 手動測試 | 標題/列表建立，鍵盤快捷鍵正常             |
| **品質達標**     | T068-T079 ✅            | 測試 >80%, WCAG AA, <200KB bundle 增加    |

---

## 注意事項

- 每個任務都包含確切檔案路徑，避免模糊
- [P] 標記的任務無跨檔案依賴，可安全並行
- [US#] 標記確保可追蹤任務歸屬於哪個用戶故事
- 測試優先寫（TDD 方式），先確保失敗再實作
- 每個故事完成後停頓驗證，確保獨立可測性
- 避免故事間交叉依賴，確保任意停下點都可交付
- 針對每個[P]任務提交一次 commit，保持歷史清晰
