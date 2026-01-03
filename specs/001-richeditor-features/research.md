# Research: Rich Text Editor with Tiptap & Angular 21

**Feature**: 001-richeditor-features  
**Date**: 2026-01-03  
**Phase**: Phase 0 - Research & Technology Selection

## 研究目標

解決 Technical Context 中的不確定性，確定富文本編輯器實作的技術選型、整合模式與最佳實踐。

## 1. Tiptap 擴充套件配置

### 1.1 文字樣式擴充（顏色、高亮、字型大小）

**決策**：採用 `@tiptap/extension-text-style` 整合包架構

**理由**：

- Tiptap v3.x 將顏色/字型擴充整合至統一的 text-style 系統
- 減少套件依賴，確保一致的 mark 行為
- 所有擴充（Color, FontSize, BackgroundColor）共享相同基礎 mark

**套件結構**：

```
@tiptap/extension-text-style 包含：
├── TextStyle (基礎 mark)
├── Color (文字顏色)
├── FontSize (字型大小)
├── BackgroundColor (背景色/高亮)
└── FontFamily (字型系列)
```

**實作模式**：

```typescript
// editor-extensions.config.ts
import { TextStyle, Color, FontSize, BackgroundColor } from '@tiptap/extension-text-style';

export const textStyleExtensions = [TextStyle, Color.configure({ types: ['textStyle'] }), FontSize.configure({ types: ['textStyle'] }), BackgroundColor.configure({ types: ['textStyle'] })];

// 使用命令
editor.chain().setColor('#958DF1').run();
editor.chain().setFontSize('18px').run();
editor.chain().setBackgroundColor('#ffa8a8').run(); // 高亮效果
```

**替代方案評估**：

- ❌ 獨立 `@tiptap/extension-color` 套件 → v3 已棄用
- ❌ 自訂 CSS 類別 → 無法序列化至 JSON，維護困難
- ❌ 直接注入 HTML → 安全風險，破壞 JSON 結構

---

### 1.2 圖片處理與本地檔案支援

**決策**：結合 `@tiptap/extension-image` (allowBase64: true) 與客戶端 base64 編碼

**理由**：

- Base64 編碼將圖片保存在 JSON 文件結構內
- FileHandler 提供跨瀏覽器一致的拖放與貼上 UX
- MVP 階段無需伺服器上傳

**配置**：

```typescript
import Image from '@tiptap/extension-image';

Image.configure({
  allowBase64: true, // 必須啟用 data URLs
  inline: false, // 區塊圖片 vs 行內
  HTMLAttributes: { class: 'editor-image' },
});
```

**檔案處理模式**：

```typescript
// image-upload.service.ts
export class ImageUploadService {
  convertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async handleImageInsertion(editor: Editor, file: File, position: number) {
    const base64 = await this.convertToBase64(file);
    editor
      .chain()
      .insertContentAt(position, {
        type: 'image',
        attrs: { src: base64, alt: file.name },
      })
      .run();
  }
}
```

**替代方案評估**：

- ❌ 僅 URL 方式 → 需要伺服器基礎設施，連結可能失效
- ❌ Blob URLs → 無法跨 session 持久化
- ⚠️ 雲端儲存 + URL 參考 → 生產環境較佳但增加複雜度

**最佳實踐（生產環境）**：

1. 大型圖片儲存至 CDN/雲端
2. 編輯器內容僅存 URL 參考
3. Base64 僅用於小型圖示/縮圖 (<50KB)

---

## 2. Angular 整合模式

### 2.1 編輯器生命週期管理

**決策**：

- 在 `ngOnInit()` 初始化編輯器
- 在 `ngOnDestroy()` 銷毀編輯器防止記憶體洩漏
- 使用 Angular signals 進行響應式狀態管理

**理由**：

- Tiptap 建立的 ProseMirror 實例不會自動清理
- Angular signals 提供優於手動訂閱的變更偵測
- ViewChild 方式有 DOM 可用性時序風險

**實作模式**：

```typescript
// rich-text-editor.component.ts
import { Component, OnInit, OnDestroy, signal, effect } from '@angular/core';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';

export class RichTextEditorComponent implements OnInit, OnDestroy {
  private editor: Editor | null = null;

  // 使用 signals 的響應式狀態
  editorContent = signal<any>(null);
  isEditable = signal(true);
  characterCount = signal(0);

  ngOnInit(): void {
    this.initializeEditor();
    this.setupReactiveUpdates();
  }

  private initializeEditor(): void {
    this.editor = new Editor({
      element: document.querySelector('.editor-container'),
      extensions: [StarterKit /* 添加其他擴充 */],
      content: this.editorContent(),
      onUpdate: ({ editor }) => {
        this.editorContent.set(editor.getJSON());
        this.characterCount.set(editor.storage.characterCount?.characters() ?? 0);
      },
    });
  }

  private setupReactiveUpdates(): void {
    // 響應外部狀態變更
    effect(() => {
      const editable = this.isEditable();
      this.editor?.setEditable(editable);
    });
  }

  ngOnDestroy(): void {
    // 關鍵清理步驟
    this.editor?.destroy();
    this.editor = null;
  }

  // 父元件的公開 API
  setContent(content: any): void {
    this.editor?.commands.setContent(content, { emitUpdate: false });
  }

  getJSON(): any {
    return this.editor?.getJSON();
  }
}
```

**記憶體洩漏防護**：
`destroy()` 方法會：

- 移除事件監聽器
- 銷毀 ProseMirror 檢視
- 清除擴充儲存
- 打破循環參考

**替代方案評估**：

- ❌ Constructor 初始化 → DOM 尚未準備
- ❌ AfterViewInit + ViewChild → 更複雜，結果相同
- ❌ RxJS Observables → 比 signals 更多樣板代碼

---

### 2.2 狀態同步模式

**決策**：使用 Angular signals 實現編輯器到元件狀態的單向數據流

**實作**：

```typescript
// editor-state.service.ts
export class EditorStateService {
  // 可寫 signals 用於編輯器狀態
  private _content = signal<any>({});
  private _selection = signal<{ from: number; to: number } | null>(null);
  private _isFocused = signal(false);

  // 唯讀 signals 供消費者使用
  content = this._content.asReadonly();
  selection = this._selection.asReadonly();
  isFocused = this._isFocused.asReadonly();

  attachEditor(editor: Editor): void {
    editor.on('update', () => this._content.set(editor.getJSON()));
    editor.on('selectionUpdate', () =>
      this._selection.set({
        from: editor.state.selection.from,
        to: editor.state.selection.to,
      }),
    );
    editor.on('focus', () => this._isFocused.set(true));
    editor.on('blur', () => this._isFocused.set(false));
  }
}
```

**替代方案評估**：

- ❌ Zone.js 依賴 → 效能開銷
- ❌ 手動變更偵測 → 容易出錯
- ❌ EventEmitter 模式 → 效能不如 signals

---

## 3. 儲存與持久化

### 3.1 儲存策略

**決策**：

- **小型文件 (<1MB)**：LocalStorage + JSON 序列化
- **包含圖片的文件**：IndexedDB
- 實作大小閾值邏輯自動切換儲存後端

**理由**：

| 特性       | LocalStorage | IndexedDB     |
| ---------- | ------------ | ------------- |
| 大小限制   | 5-10MB       | 50MB - 1GB+   |
| 效能       | <1MB 快速    | 大數據更佳    |
| API 複雜度 | 簡單 (同步)  | 複雜 (非同步) |
| 圖片儲存   | Base64 困難  | Blob 高效處理 |
| 瀏覽器支援 | 通用         | 97%+ (IE 10+) |

**實作模式**：

```typescript
// editor-persistence.service.ts
export class EditorPersistenceService {
  private readonly SIZE_THRESHOLD = 1024 * 1024; // 1MB
  private readonly STORAGE_KEY = 'editor_content';

  async saveContent(content: any): Promise<void> {
    const jsonString = JSON.stringify(content);
    const sizeInBytes = new Blob([jsonString]).size;

    if (sizeInBytes < this.SIZE_THRESHOLD) {
      this.saveToLocalStorage(content);
    } else {
      await this.saveToIndexedDB(content);
    }
  }

  private saveToLocalStorage(content: any): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(content));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        // 退回至 IndexedDB
        this.saveToIndexedDB(content);
      }
    }
  }

  private async saveToIndexedDB(content: any): Promise<void> {
    const db = await this.openDatabase();
    const transaction = db.transaction(['documents'], 'readwrite');
    const store = transaction.objectStore('documents');

    await store.put({
      id: this.STORAGE_KEY,
      content: content,
      timestamp: Date.now(),
      size: new Blob([JSON.stringify(content)]).size,
    });
  }

  async loadContent(): Promise<any> {
    // 優先嘗試 LocalStorage
    const localData = localStorage.getItem(this.STORAGE_KEY);
    if (localData) return JSON.parse(localData);

    // 退回至 IndexedDB
    return this.loadFromIndexedDB();
  }
}
```

**內容大小最佳化**：

```typescript
// 儲存前壓縮圖片
export class ImageOptimizer {
  compressImage(base64: string, maxWidth: number = 800): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ratio = maxWidth / img.width;
        canvas.width = maxWidth;
        canvas.height = img.height * ratio;

        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL('image/jpeg', 0.8)); // 80% 品質
      };
      img.src = base64;
    });
  }
}
```

**替代方案評估**：

- ❌ SessionStorage → 關閉分頁時遺失
- ❌ File System Access API → 瀏覽器支援有限，需用戶許可
- ❌ 僅雲端儲存 → 需驗證，網路依賴

---

## 4. 無障礙實作

### 4.1 ARIA 屬性與鍵盤導航

**決策**：

- 透過 `editorProps` 應用 ARIA 屬性
- 實作自訂鍵盤快捷鍵處理工具列動作
- 確保工具列與編輯器文字最小 4.5:1 對比度

**ARIA 配置**：

```typescript
export const accessibleEditorConfig = {
  editorProps: {
    attributes: {
      role: 'textbox',
      'aria-label': '富文本編輯器',
      'aria-multiline': 'true',
      'aria-describedby': 'editor-help-text',
    },
  },
};

// 在元件模板中：
// <div id="editor-help-text" class="sr-only">
//   使用工具列按鈕或鍵盤快捷鍵格式化文字
// </div>
```

**鍵盤快捷鍵模式**：

```typescript
// custom-shortcuts.extension.ts
import { Extension } from '@tiptap/core';

export const CustomShortcuts = Extension.create({
  name: 'customShortcuts',

  addKeyboardShortcuts() {
    return {
      'Mod-Shift-c': () => {
        // 開啟顏色選擇器
        this.editor.commands.focus();
        document.getElementById('color-picker')?.focus();
        return true;
      },
      'Mod-Shift-f': () => {
        // 開啟字型大小選單
        this.editor.commands.focus();
        document.getElementById('font-size-menu')?.focus();
        return true;
      },
      Escape: () => {
        // 從工具列返回編輯器焦點
        this.editor.commands.focus();
        return true;
      },
    };
  },
});
```

**工具列焦點管理**：

```typescript
// toolbar.component.ts
export class ToolbarComponent {
  private toolbarButtons: HTMLElement[] = [];

  ngAfterViewInit() {
    this.toolbarButtons = Array.from(this.elementRef.nativeElement.querySelectorAll('button'));
    this.setupFocusLoop();
  }

  private setupFocusLoop(): void {
    this.toolbarButtons.forEach((button, index) => {
      button.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const nextIndex = (index + 1) % this.toolbarButtons.length;
          this.toolbarButtons[nextIndex].focus();
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prevIndex = (index - 1 + this.toolbarButtons.length) % this.toolbarButtons.length;
          this.toolbarButtons[prevIndex].focus();
        }
      });
    });
  }
}
```

**色彩對比需求**：

```scss
// toolbar.component.scss
:root {
  // WCAG AA 最小對比度
  --toolbar-bg: #ffffff;
  --toolbar-text: #1a1a1a; // 15.3:1 對比度
  --toolbar-button-hover: #f5f5f5;
  --toolbar-button-active: #e0e0e0;
  --toolbar-border: #d0d0d0; // 4.6:1 對比度

  // 編輯器內容
  --editor-text: #2c2c2c; // 13.5:1 對比度
  --editor-bg: #ffffff;
}

.toolbar-button {
  color: var(--toolbar-text);
  background: var(--toolbar-bg);
  border: 1px solid var(--toolbar-border);

  // 確保焦點指示器有充分對比度
  &:focus-visible {
    outline: 3px solid #0066cc; // 4.5:1 最小值
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
```

**螢幕閱讀器通知**：

```typescript
// a11y-announcer.service.ts
export class AccessibilityAnnouncerService {
  private announcer: HTMLElement

  constructor() {
    this.announcer = document.createElement('div')
    this.announcer.setAttribute('aria-live', 'polite')
    this.announcer.setAttribute('aria-atomic', 'true')
    this.announcer.className = 'sr-only'
    document.body.appendChild(this.announcer)
  }

  announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    this.announcer.setAttribute('aria-live', priority)
    this.announcer.textContent = message

    // 通知後清除
    setTimeout(() => this.announcer.textContent = '', 1000)
  }
}

// 在元件中使用：
onTextFormatted(format: string): void {
  this.editor.chain().focus().toggleBold().run()
  this.a11y.announce(`文字已格式化為${format}`)
}
```

**替代方案評估**：

- ❌ 手動焦點管理 → 更容易出錯
- ❌ 無 ARIA 屬性 → 無法通過無障礙稽核
- ❌ 僅自訂焦點指示器 → 對螢幕閱讀器不足

---

## 關鍵決策總結

| 類別             | 決策                                   | 主要理由                 |
| ---------------- | -------------------------------------- | ------------------------ |
| **擴充套件**     | 使用 @tiptap/extension-text-style 套組 | v3 整合，一致 API        |
| **圖片儲存**     | Base64 + allowBase64: true             | 自包含文件，無需伺服器   |
| **Angular 整合** | Signals + 生命週期鉤子                 | 更佳變更偵測，更簡潔代碼 |
| **儲存**         | 混合 LocalStorage/IndexedDB            | 不同大小最佳效能         |
| **無障礙**       | ARIA + 自訂快捷鍵 + 對比度             | WCAG 2.1 AA 合規         |

此架構提供可從原型擴展至生產的基礎，支援增量增強（CDN 圖片、伺服器持久化、協作編輯）。

## 未解決議題

無 - 所有 Technical Context 的 NEEDS CLARIFICATION 項目已解決。

## 下一步

進入 Phase 1：設計階段

- 生成 data-model.md（實體與關係）
- 生成 contracts/（編輯器 API 合約）
- 生成 quickstart.md（快速入門指南）
