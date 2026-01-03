# Quick Start: Rich Text Editor

**Feature**: 001-richeditor-features  
**Date**: 2026-01-03  
**Phase**: Phase 1 - Design

## 快速入門指南

本指南將協助您在 5 分鐘內啟動並運行富文本編輯器。

## 前置需求

- Node.js 18+ 與 npm 9+
- Angular CLI 21+
- 現代瀏覽器（Chrome 90+, Firefox 88+, Safari 14+, Edge 90+）

## 1. 安裝依賴

```bash
# 切換至專案目錄
cd ng-editor

# 安裝 Tiptap 相關套件
npm install @tiptap/core @tiptap/pm @tiptap/starter-kit

# 安裝文字樣式擴充
npm install @tiptap/extension-text-style

# 安裝圖片擴充
npm install @tiptap/extension-image
```

## 2. 生成編輯器元件

使用 Nx CLI 生成 standalone 元件：

```bash
# 生成主編輯器元件
npx nx g @nx/angular:component components/editor \
  --project=ng-editor \
  --standalone=true \
  --changeDetection=OnPush \
  --style=css

# 生成工具列元件
npx nx g @nx/angular:component components/toolbar \
  --project=ng-editor \
  --standalone=true \
  --changeDetection=OnPush \
  --style=css
```

## 3. 基本編輯器實作

### 3.1 建立編輯器元件

編輯檔案：`apps/ng-editor/src/app/components/editor/editor.component.ts`

```typescript
import { Component, OnInit, OnDestroy, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle, Color, FontSize, BackgroundColor } from '@tiptap/extension-text-style';
import Image from '@tiptap/extension-image';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="editor-container">
      <div class="editor-content" #editorElement></div>
      @if (characterCount() > 0) {
        <div class="character-count">{{ characterCount() }} 個字元</div>
      }
    </div>
  `,
  styles: [
    `
      .editor-container {
        border: 1px solid #d0d0d0;
        border-radius: 4px;
        padding: 16px;
        min-height: 200px;
      }

      .editor-content {
        min-height: 150px;
        outline: none;
      }

      .editor-content :deep(p) {
        margin: 8px 0;
      }

      .editor-content :deep(h1) {
        font-size: 2em;
        font-weight: bold;
      }
      .editor-content :deep(h2) {
        font-size: 1.5em;
        font-weight: bold;
      }
      .editor-content :deep(h3) {
        font-size: 1.17em;
        font-weight: bold;
      }

      .editor-content :deep(ul),
      .editor-content :deep(ol) {
        padding-left: 24px;
        margin: 8px 0;
      }

      .editor-content :deep(img) {
        max-width: 100%;
        height: auto;
        display: block;
        margin: 16px 0;
      }

      .character-count {
        text-align: right;
        font-size: 12px;
        color: #666;
        margin-top: 8px;
      }
    `,
  ],
})
export class EditorComponent implements OnInit, OnDestroy {
  // Inputs
  initialContent = input<any>(null);
  editable = input<boolean>(true);
  placeholder = input<string>('開始輸入...');

  // Outputs
  contentChange = output<any>();

  // State
  characterCount = signal(0);

  private editor: Editor | null = null;

  ngOnInit(): void {
    this.initializeEditor();
  }

  private initializeEditor(): void {
    const element = document.querySelector('.editor-content');
    if (!element) return;

    this.editor = new Editor({
      element: element as HTMLElement,
      extensions: [
        StarterKit,
        TextStyle,
        Color.configure({ types: ['textStyle'] }),
        FontSize.configure({ types: ['textStyle'] }),
        BackgroundColor.configure({ types: ['textStyle'] }),
        Image.configure({
          allowBase64: true,
          inline: false,
        }),
      ],
      content: this.initialContent() || '<p>開始輸入...</p>',
      editable: this.editable(),
      onUpdate: ({ editor }) => {
        const json = editor.getJSON();
        this.characterCount.set(editor.storage.characterCount?.characters() ?? 0);
        this.contentChange.emit(json);
      },
    });
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
    this.editor = null;
  }

  // 公開 API
  getContent(): any {
    return this.editor?.getJSON();
  }

  setContent(content: any): void {
    this.editor?.commands.setContent(content);
  }

  focus(): void {
    this.editor?.commands.focus();
  }
}
```

### 3.2 使用編輯器元件

在父元件中使用：

```typescript
// app.component.ts
import { Component, signal } from '@angular/core';
import { EditorComponent } from './components/editor/editor.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [EditorComponent],
  template: `
    <div class="container">
      <h1>富文本編輯器示範</h1>

      <app-editor [initialContent]="initialContent()" [editable]="true" [placeholder]="'請輸入內容...'" (contentChange)="onContentChange($event)" />

      <button (click)="saveContent()">儲存</button>
      <button (click)="clearContent()">清除</button>
    </div>
  `,
  styles: [
    `
      .container {
        max-width: 800px;
        margin: 40px auto;
        padding: 20px;
      }

      button {
        margin-top: 16px;
        margin-right: 8px;
        padding: 8px 16px;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
        background: white;
        cursor: pointer;
      }

      button:hover {
        background: #f5f5f5;
      }
    `,
  ],
})
export class AppComponent {
  initialContent = signal<any>(null);

  onContentChange(content: any): void {
    console.log('Content changed:', content);
  }

  saveContent(): void {
    const content = JSON.stringify(this.initialContent());
    localStorage.setItem('editor-content', content);
    alert('已儲存!');
  }

  clearContent(): void {
    this.initialContent.set(null);
  }
}
```

## 4. 啟動應用程式

```bash
# 開發模式啟動
npx nx serve ng-editor

# 或使用 npm script
npm start
```

開啟瀏覽器訪問 `http://localhost:4200`

## 5. 基本使用

### 5.1 文字格式化

在編輯器中：

- **粗體**: `Ctrl/Cmd + B`
- **斜體**: `Ctrl/Cmd + I`
- **底線**: `Ctrl/Cmd + U`

### 5.2 標題

鍵入 `#` + 空格 = H1  
鍵入 `##` + 空格 = H2  
鍵入 `###` + 空格 = H3

### 5.3 列表

鍵入 `-` + 空格 = 項目符號列表  
鍵入 `1.` + 空格 = 編號列表

### 5.4 撤銷/重做

- **撤銷**: `Ctrl/Cmd + Z`
- **重做**: `Ctrl/Cmd + Shift + Z`

## 6. 新增工具列（選擇性）

### 6.1 建立工具列元件

編輯檔案：`apps/ng-editor/src/app/components/toolbar/toolbar.component.ts`

```typescript
import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toolbar" role="toolbar" aria-label="編輯器工具列">
      <button type="button" (click)="toggleBold()" [class.active]="isBoldActive()" aria-label="粗體" title="粗體 (Ctrl+B)">
        <strong>B</strong>
      </button>

      <button type="button" (click)="toggleItalic()" [class.active]="isItalicActive()" aria-label="斜體" title="斜體 (Ctrl+I)">
        <em>I</em>
      </button>

      <button type="button" (click)="toggleUnderline()" [class.active]="isUnderlineActive()" aria-label="底線" title="底線 (Ctrl+U)">
        <u>U</u>
      </button>

      <div class="separator"></div>

      <button type="button" (click)="setHeading(1)" [class.active]="isHeadingActive(1)" aria-label="標題 1">H1</button>

      <button type="button" (click)="setHeading(2)" [class.active]="isHeadingActive(2)" aria-label="標題 2">H2</button>

      <button type="button" (click)="setHeading(3)" [class.active]="isHeadingActive(3)" aria-label="標題 3">H3</button>

      <div class="separator"></div>

      <button type="button" (click)="toggleBulletList()" [class.active]="isBulletListActive()" aria-label="項目符號">•</button>

      <button type="button" (click)="toggleOrderedList()" [class.active]="isOrderedListActive()" aria-label="編號列表">1.</button>
    </div>
  `,
  styles: [
    `
      .toolbar {
        display: flex;
        gap: 4px;
        padding: 8px;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
        background: #f9f9f9;
        margin-bottom: 8px;
      }

      button {
        padding: 6px 12px;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
        background: white;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.2s;
      }

      button:hover {
        background: #e0e0e0;
      }

      button.active {
        background: #0066cc;
        color: white;
        border-color: #0066cc;
      }

      button:focus-visible {
        outline: 3px solid #0066cc;
        outline-offset: 2px;
      }

      .separator {
        width: 1px;
        background: #d0d0d0;
        margin: 0 4px;
      }
    `,
  ],
})
export class ToolbarComponent {
  editor = input.required<Editor>();

  toggleBold(): void {
    this.editor().chain().focus().toggleBold().run();
  }

  toggleItalic(): void {
    this.editor().chain().focus().toggleItalic().run();
  }

  toggleUnderline(): void {
    this.editor().chain().focus().toggleUnderline().run();
  }

  setHeading(level: 1 | 2 | 3): void {
    this.editor().chain().focus().toggleHeading({ level }).run();
  }

  toggleBulletList(): void {
    this.editor().chain().focus().toggleBulletList().run();
  }

  toggleOrderedList(): void {
    this.editor().chain().focus().toggleOrderedList().run();
  }

  isBoldActive(): boolean {
    return this.editor().isActive('bold');
  }

  isItalicActive(): boolean {
    return this.editor().isActive('italic');
  }

  isUnderlineActive(): boolean {
    return this.editor().isActive('underline');
  }

  isHeadingActive(level: number): boolean {
    return this.editor().isActive('heading', { level });
  }

  isBulletListActive(): boolean {
    return this.editor().isActive('bulletList');
  }

  isOrderedListActive(): boolean {
    return this.editor().isActive('orderedList');
  }
}
```

### 6.2 整合工具列

修改編輯器元件以暴露 editor 實例：

```typescript
// editor.component.ts
export class EditorComponent {
  // ... 現有代碼 ...

  // 暴露 editor 實例供工具列使用
  getEditor(): Editor | null {
    return this.editor;
  }
}
```

在父元件中使用：

```typescript
// app.component.ts
import { Component, signal, ViewChild } from '@angular/core';
import { EditorComponent } from './components/editor/editor.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [EditorComponent, ToolbarComponent],
  template: `
    <div class="container">
      <h1>富文本編輯器</h1>

      @if (editor?.getEditor(); as editorInstance) {
        <app-toolbar [editor]="editorInstance" />
      }

      <app-editor #editor />
    </div>
  `,
})
export class AppComponent {
  @ViewChild('editor') editor!: EditorComponent;
}
```

## 7. 下一步

完成基本設定後，您可以：

1. **新增顏色選擇器**: 實作文字顏色與高亮功能
2. **新增圖片上傳**: 實作拖放圖片上傳
3. **新增字型大小**: 實作字型大小選擇器
4. **新增持久化**: 整合 LocalStorage 或 IndexedDB
5. **新增無障礙**: 完善 ARIA 標籤與鍵盤導航

詳細實作請參考：

- [Data Model](./data-model.md) - 資料結構定義
- [API Contracts](./contracts/editor-api.md) - 完整 API 文件
- [Research](./research.md) - 技術研究與最佳實踐

## 常見問題

### Q: 編輯器內容無法顯示？

**A**: 確認：

1. `element` 正確取得 DOM 元素
2. 在 `ngOnInit` 而非 `constructor` 初始化
3. 檢查 console 是否有錯誤訊息

### Q: 如何取得編輯器內容？

**A**: 使用公開方法：

```typescript
const json = this.editor.getContent(); // JSON 格式
const html = this.editor.getHTML(); // HTML 格式
```

### Q: 如何清空編輯器？

**A**: 呼叫：

```typescript
this.editor.setContent(null);
// 或
this.editor.commands.clearContent();
```

### Q: 記憶體洩漏問題？

**A**: 務必在 `ngOnDestroy` 呼叫 `editor.destroy()`

## 技術支援

- 專案文件: `specs/001-richeditor-features/`
- Tiptap 官方文件: https://tiptap.dev/
- Angular 官方文件: https://angular.dev/
