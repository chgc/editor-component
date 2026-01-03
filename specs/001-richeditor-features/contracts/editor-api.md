# Editor API Contracts

**Feature**: 001-richeditor-features  
**Date**: 2026-01-03  
**Phase**: Phase 1 - Design

## API 概覽

本文件定義富文本編輯器的公開 API 合約，包含元件介面、服務方法與事件規格。

## 1. EditorComponent API

### 公開屬性 (Inputs)

```typescript
/**
 * 編輯器元件的輸入屬性
 */
export interface EditorComponentInputs {
  /**
   * 初始內容（Tiptap JSON 格式）
   * @default null
   */
  initialContent: signal<EditorDocument | null>;

  /**
   * 是否可編輯
   * @default true
   */
  editable: signal<boolean>;

  /**
   * 佔位符文字
   * @default '開始輸入...'
   */
  placeholder: signal<string>;

  /**
   * 是否自動聚焦
   * @default false
   */
  autofocus: signal<boolean>;

  /**
   * 最大字元數限制
   * @default undefined (無限制)
   */
  maxCharacters: signal<number | undefined>;
}
```

### 公開方法 (Outputs/Events)

```typescript
/**
 * 編輯器元件的輸出事件
 */
export interface EditorComponentOutputs {
  /**
   * 內容變更事件
   * @emits EditorDocument - 完整的文件內容
   */
  contentChange: OutputEmitterRef<EditorDocument>;

  /**
   * 焦點事件
   * @emits void
   */
  editorFocus: OutputEmitterRef<void>;

  /**
   * 失焦事件
   * @emits void
   */
  editorBlur: OutputEmitterRef<void>;

  /**
   * 字元數變更事件
   * @emits number - 當前字元數
   */
  characterCountChange: OutputEmitterRef<number>;
}
```

### 公開方法

```typescript
/**
 * 編輯器元件的公開方法
 */
export interface EditorComponentMethods {
  /**
   * 取得編輯器內容（JSON 格式）
   * @returns EditorDocument
   */
  getContent(): EditorDocument;

  /**
   * 取得編輯器內容（HTML 格式）
   * @returns string - HTML 字串
   */
  getHTML(): string;

  /**
   * 設定編輯器內容
   * @param content - Tiptap JSON 格式內容
   * @param emitUpdate - 是否觸發 contentChange 事件
   */
  setContent(content: EditorDocument, emitUpdate?: boolean): void;

  /**
   * 清空編輯器內容
   */
  clearContent(): void;

  /**
   * 聚焦編輯器
   * @param position - 'start' | 'end' | number - 游標位置
   */
  focus(position?: 'start' | 'end' | number): void;

  /**
   * 失焦編輯器
   */
  blur(): void;

  /**
   * 取得當前字元數
   * @returns number
   */
  getCharacterCount(): number;

  /**
   * 銷毀編輯器
   */
  destroy(): void;
}
```

**使用範例**：

```typescript
// parent.component.ts
export class ParentComponent {
  @ViewChild(EditorComponent) editor!: EditorComponent;

  initialContent = signal<EditorDocument | null>(null);
  isEditable = signal(true);

  onSave() {
    const content = this.editor.getContent();
    this.saveToBackend(content);
  }

  onContentChange(content: EditorDocument) {
    console.log('Content updated:', content);
  }
}
```

```html
<!-- parent.component.html -->
<app-editor [initialContent]="initialContent()" [editable]="isEditable()" [placeholder]="'請輸入內容...'" [autofocus]="true" (contentChange)="onContentChange($event)" (editorFocus)="onFocus()" />
```

---

## 2. EditorStateService API

### 服務介面

```typescript
/**
 * 編輯器狀態管理服務
 * 使用 Angular signals 提供響應式狀態
 */
export interface EditorStateService {
  // 唯讀狀態 signals
  readonly content: Signal<EditorDocument | null>;
  readonly selection: Signal<{ from: number; to: number } | null>;
  readonly isFocused: Signal<boolean>;
  readonly characterCount: Signal<number>;
  readonly wordCount: Signal<number>;
  readonly canUndo: Signal<boolean>;
  readonly canRedo: Signal<boolean>;

  /**
   * 附加 Tiptap 編輯器實例
   * @param editor - Tiptap Editor 實例
   */
  attachEditor(editor: Editor): void;

  /**
   * 分離編輯器實例
   */
  detachEditor(): void;

  /**
   * 取得當前內容
   * @returns EditorDocument | null
   */
  getCurrentContent(): EditorDocument | null;

  /**
   * 取得當前選取範圍
   * @returns { from: number; to: number } | null
   */
  getCurrentSelection(): { from: number; to: number } | null;
}
```

**使用範例**：

```typescript
export class ToolbarComponent {
  constructor(private editorState: EditorStateService) {}

  characterCount = this.editorState.characterCount;
  canUndo = this.editorState.canUndo;
  canRedo = this.editorState.canRedo;

  undo() {
    if (this.canUndo()) {
      // 執行 undo
    }
  }
}
```

---

## 3. StorageService API

### 服務介面

```typescript
/**
 * 編輯器內容持久化服務
 * 支援 LocalStorage 與 IndexedDB
 */
export interface StorageService {
  /**
   * 儲存文件
   * @param document - 編輯器文件
   * @returns Promise<void>
   */
  saveDocument(document: EditorDocument): Promise<void>;

  /**
   * 載入文件
   * @param id - 文件 ID
   * @returns Promise<EditorDocument | null>
   */
  loadDocument(id: string): Promise<EditorDocument | null>;

  /**
   * 列出所有文件
   * @returns Promise<DocumentMetadata[]>
   */
  listDocuments(): Promise<DocumentMetadata[]>;

  /**
   * 刪除文件
   * @param id - 文件 ID
   * @returns Promise<void>
   */
  deleteDocument(id: string): Promise<void>;

  /**
   * 清空所有文件
   * @returns Promise<void>
   */
  clearAllDocuments(): Promise<void>;

  /**
   * 取得儲存空間使用量
   * @returns Promise<StorageQuota>
   */
  getStorageQuota(): Promise<StorageQuota>;
}

export interface StorageQuota {
  used: number; // 已使用 bytes
  available: number; // 可用 bytes
  percentage: number; // 使用百分比
}
```

**使用範例**：

```typescript
export class DocumentListComponent {
  constructor(private storage: StorageService) {}

  async loadDocuments() {
    const docs = await this.storage.listDocuments();
    this.documents.set(docs);
  }

  async openDocument(id: string) {
    const doc = await this.storage.loadDocument(id);
    if (doc) {
      this.editor.setContent(doc);
    }
  }

  async saveCurrentDocument() {
    const content = this.editor.getContent();
    await this.storage.saveDocument(content);
    this.showNotification('已儲存');
  }
}
```

---

## 4. ImageHandlerService API

### 服務介面

```typescript
/**
 * 圖片處理服務
 * 處理圖片上傳、壓縮與 base64 轉換
 */
export interface ImageHandlerService {
  /**
   * 處理圖片檔案
   * @param file - 圖片檔案
   * @param options - 處理選項
   * @returns Promise<ImageData>
   */
  processImage(file: File, options?: ImageProcessOptions): Promise<ImageData>;

  /**
   * 轉換為 base64
   * @param file - 圖片檔案
   * @returns Promise<string>
   */
  convertToBase64(file: File): Promise<string>;

  /**
   * 壓縮圖片
   * @param base64 - Base64 圖片資料
   * @param options - 壓縮選項
   * @returns Promise<string>
   */
  compressImage(base64: string, options?: CompressionOptions): Promise<string>;

  /**
   * 驗證圖片格式
   * @param file - 圖片檔案
   * @returns boolean
   */
  validateFormat(file: File): boolean;

  /**
   * 驗證圖片大小
   * @param file - 圖片檔案
   * @param maxSize - 最大大小（bytes）
   * @returns boolean
   */
  validateSize(file: File, maxSize?: number): boolean;
}

export interface ImageProcessOptions {
  maxWidth?: number; // 最大寬度（預設：800px）
  maxHeight?: number; // 最大高度（預設：無限制）
  quality?: number; // 品質 0-1（預設：0.8）
  format?: 'jpeg' | 'png'; // 輸出格式（預設：保持原格式）
}

export interface CompressionOptions {
  maxWidth: number;
  quality: number;
}
```

**使用範例**：

```typescript
export class ImageUploadComponent {
  constructor(private imageHandler: ImageHandlerService) {}

  async handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    // 驗證
    if (!this.imageHandler.validateFormat(file)) {
      this.showError('不支援的圖片格式');
      return;
    }

    if (!this.imageHandler.validateSize(file, 5 * 1024 * 1024)) {
      this.showError('圖片大小超過 5MB');
      return;
    }

    // 處理圖片
    try {
      const imageData = await this.imageHandler.processImage(file, {
        maxWidth: 800,
        quality: 0.8,
      });

      this.editor.commands.insertImage(imageData);
    } catch (error) {
      this.showError('圖片處理失敗');
    }
  }
}
```

---

## 5. Tiptap Editor Commands API

### 格式化命令

```typescript
/**
 * Tiptap 編輯器命令介面
 * 所有命令回傳 boolean 表示執行成功/失敗
 */
export interface EditorCommands {
  // 文字格式
  toggleBold(): boolean;
  toggleItalic(): boolean;
  toggleUnderline(): boolean;

  // 顏色與樣式
  setColor(color: string): boolean;
  unsetColor(): boolean;
  setFontSize(size: string): boolean;
  unsetFontSize(): boolean;
  setHighlight(color: string): boolean;
  unsetHighlight(): boolean;

  // 標題
  setHeading(level: 1 | 2 | 3 | 4 | 5 | 6): boolean;
  toggleHeading(level: 1 | 2 | 3 | 4 | 5 | 6): boolean;

  // 列表
  toggleBulletList(): boolean;
  toggleOrderedList(): boolean;

  // 圖片
  insertImage(attrs: ImageData): boolean;
  deleteImage(): boolean;

  // 內容操作
  clearContent(): boolean;
  setContent(content: any): boolean;

  // 歷史
  undo(): boolean;
  redo(): boolean;

  // 選取
  selectAll(): boolean;
  deleteSelection(): boolean;

  // 焦點
  focus(position?: 'start' | 'end' | number): boolean;
  blur(): boolean;
}
```

### 命令鏈（Chainable Commands）

```typescript
/**
 * 可鏈式呼叫的命令介面
 * 使用 .chain().command1().command2().run() 模式
 */
export interface ChainedCommands {
  chain(): ChainableCommands;
}

export interface ChainableCommands {
  toggleBold(): ChainableCommands;
  toggleItalic(): ChainableCommands;
  setColor(color: string): ChainableCommands;
  setFontSize(size: string): ChainableCommands;
  insertImage(attrs: ImageData): ChainableCommands;
  focus(): ChainableCommands;
  run(): boolean;
}
```

**使用範例**：

```typescript
// 單一命令
editor.commands.toggleBold();

// 鏈式命令
editor.chain().toggleBold().setColor('#958DF1').focus().run();
```

---

## 6. 事件系統

### 編輯器事件

```typescript
/**
 * Tiptap 編輯器事件型別
 */
export interface EditorEvents {
  /**
   * 內容更新事件
   */
  update: { editor: Editor };

  /**
   * 選取範圍更新事件
   */
  selectionUpdate: { editor: Editor };

  /**
   * 焦點事件
   */
  focus: { editor: Editor; event: FocusEvent };

  /**
   * 失焦事件
   */
  blur: { editor: Editor; event: FocusEvent };

  /**
   * 交易事件（每次內容變更）
   */
  transaction: { editor: Editor; transaction: Transaction };

  /**
   * 銷毀事件
   */
  destroy: void;

  /**
   * 建立事件
   */
  create: { editor: Editor };
}
```

**事件訂閱範例**：

```typescript
editor.on('update', ({ editor }) => {
  const content = editor.getJSON();
  console.log('Content updated:', content);
});

editor.on('selectionUpdate', ({ editor }) => {
  const selection = editor.state.selection;
  console.log('Selection:', selection.from, selection.to);
});

editor.on('focus', () => {
  console.log('Editor focused');
});
```

---

## 7. 型別定義匯出

所有 API 型別將從以下路徑匯出：

```typescript
// apps/ng-editor/src/app/components/editor/editor.types.ts
export * from './editor-component.types';
export * from './editor-commands.types';
export * from './editor-events.types';

// apps/ng-editor/src/app/services/storage.types.ts
export * from './storage-service.types';

// apps/ng-editor/src/app/services/image-handler.types.ts
export * from './image-handler-service.types';
```

---

## API 版本控制

**當前版本**: v1.0.0

**變更策略**：

- **MAJOR**: 破壞性變更（介面移除、型別不相容）
- **MINOR**: 新增功能（新方法、新選項）
- **PATCH**: Bug 修復（不影響介面）

**相容性承諾**：

- 公開 API 保持向後相容至少 2 個 MAJOR 版本
- 棄用功能將在移除前至少保留 1 個 MAJOR 版本，並提供遷移指南
