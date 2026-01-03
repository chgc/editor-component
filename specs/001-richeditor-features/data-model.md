# Data Model: Rich Text Editor

**Feature**: 001-richeditor-features  
**Date**: 2026-01-03  
**Phase**: Phase 1 - Design

## 資料模型概覽

本文件定義富文本編輯器的核心資料結構，基於 Tiptap/ProseMirror JSON schema 與 Angular TypeScript 型別系統。

```mermaid
erDiagram
    EditorDocument ||--o{ ContentNode : contains
    ContentNode ||--o{ Mark : has
    ContentNode ||--o{ ContentNode : children
    EditorDocument ||--o{ ImageData : embeds
    EditorDocument {
        string id
        string type
        object content
        number version
        timestamp createdAt
        timestamp updatedAt
    }
    ContentNode {
        string type
        object attrs
        array marks
        array content
        string text
    }
    Mark {
        string type
        object attrs
    }
    ImageData {
        string src
        string alt
        number width
        number height
        string title
    }
```

## 核心實體

### 1. EditorDocument

**描述**：編輯器文件的最頂層容器，包含所有內容與元數據。

**屬性**：

| 欄位     | 型別             | 必填 | 描述                             |
| -------- | ---------------- | ---- | -------------------------------- |
| id       | string           | ✓    | 唯一識別碼（UUID v4）            |
| type     | 'doc'            | ✓    | 固定為 'doc'（Tiptap root node） |
| content  | ContentNode[]    | ✓    | 文件內容節點陣列                 |
| version  | number           | ✓    | 文件版本號（遞增）               |
| metadata | DocumentMetadata | ✓    | 元數據物件                       |

**TypeScript 定義**：

```typescript
export interface EditorDocument {
  id: string;
  type: 'doc';
  content: ContentNode[];
  version: number;
  metadata: DocumentMetadata;
}

export interface DocumentMetadata {
  createdAt: Date;
  updatedAt: Date;
  characterCount: number;
  wordCount: number;
  title?: string;
  tags?: string[];
}
```

**範例**：

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "type": "doc",
  "content": [
    /* ContentNode array */
  ],
  "version": 3,
  "metadata": {
    "createdAt": "2026-01-03T10:00:00Z",
    "updatedAt": "2026-01-03T10:15:00Z",
    "characterCount": 1234,
    "wordCount": 200,
    "title": "我的第一個文件"
  }
}
```

---

### 2. ContentNode

**描述**：文件內容的基本單元，可為 Block（段落、標題、列表）或 Inline（文字、圖片）。

**節點類型**：

- **Block Nodes**: paragraph, heading, bulletList, orderedList, listItem
- **Inline Nodes**: text, image

**屬性**：

| 欄位    | 型別          | 必填 | 描述                                             |
| ------- | ------------- | ---- | ------------------------------------------------ |
| type    | string        | ✓    | 節點類型 (paragraph, heading, text, image, etc.) |
| attrs   | object        | ✗    | 節點屬性（如 heading level, image src）          |
| marks   | Mark[]        | ✗    | 應用的 marks 陣列（格式化）                      |
| content | ContentNode[] | ✗    | 子節點陣列（Block nodes）                        |
| text    | string        | ✗    | 文字內容（僅 text nodes）                        |

**TypeScript 定義**：

```typescript
export type ContentNode = ParagraphNode | HeadingNode | TextNode | ImageNode | BulletListNode | OrderedListNode | ListItemNode;

export interface BaseNode {
  type: string;
  attrs?: Record<string, any>;
  marks?: Mark[];
  content?: ContentNode[];
}

export interface ParagraphNode extends BaseNode {
  type: 'paragraph';
  content?: (TextNode | ImageNode)[];
}

export interface HeadingNode extends BaseNode {
  type: 'heading';
  attrs: {
    level: 1 | 2 | 3 | 4 | 5 | 6;
  };
  content?: TextNode[];
}

export interface TextNode {
  type: 'text';
  text: string;
  marks?: Mark[];
}

export interface ImageNode extends BaseNode {
  type: 'image';
  attrs: ImageData;
}

export interface BulletListNode extends BaseNode {
  type: 'bulletList';
  content: ListItemNode[];
}

export interface OrderedListNode extends BaseNode {
  type: 'orderedList';
  attrs?: {
    start?: number;
  };
  content: ListItemNode[];
}

export interface ListItemNode extends BaseNode {
  type: 'listItem';
  content?: ContentNode[];
}
```

**範例（段落含格式化文字）**：

```json
{
  "type": "paragraph",
  "content": [
    {
      "type": "text",
      "text": "這是 ",
      "marks": []
    },
    {
      "type": "text",
      "text": "粗體文字",
      "marks": [{ "type": "bold" }]
    },
    {
      "type": "text",
      "text": " 和 ",
      "marks": []
    },
    {
      "type": "text",
      "text": "高亮文字",
      "marks": [
        {
          "type": "textStyle",
          "attrs": { "backgroundColor": "#ffa8a8" }
        }
      ]
    }
  ]
}
```

---

### 3. Mark

**描述**：應用於 text nodes 的格式化標記（bold, italic, color, fontSize 等）。

**Mark 類型**：

- **bold**: 粗體
- **italic**: 斜體
- **underline**: 底線
- **textStyle**: 文字樣式容器（color, fontSize, backgroundColor）
- **link**: 連結（未來擴充）

**屬性**：

| 欄位  | 型別   | 必填 | 描述                            |
| ----- | ------ | ---- | ------------------------------- |
| type  | string | ✓    | Mark 類型                       |
| attrs | object | ✗    | Mark 屬性（如 color, fontSize） |

**TypeScript 定義**：

```typescript
export type Mark = BoldMark | ItalicMark | UnderlineMark | TextStyleMark | LinkMark;

export interface BoldMark {
  type: 'bold';
}

export interface ItalicMark {
  type: 'italic';
}

export interface UnderlineMark {
  type: 'underline';
}

export interface TextStyleMark {
  type: 'textStyle';
  attrs: {
    color?: string; // 文字顏色 (hex, rgb, named)
    fontSize?: string; // 字型大小 (px, rem, em)
    backgroundColor?: string; // 背景色/高亮 (hex, rgb, named)
    fontFamily?: string; // 字型系列（未來擴充）
  };
}

export interface LinkMark {
  type: 'link';
  attrs: {
    href: string;
    target?: '_blank' | '_self';
    title?: string;
  };
}
```

**驗證規則**：

```typescript
export const MarkValidation = {
  color: (value: string) => /^(#[0-9A-Fa-f]{6}|rgb|hsl|[a-z]+)/.test(value),
  fontSize: (value: string) => /^\d+(px|rem|em|%)$/.test(value),
  backgroundColor: (value: string) => /^(#[0-9A-Fa-f]{6}|rgb|hsl|[a-z]+)/.test(value),
};
```

**範例**：

```json
[
  { "type": "bold" },
  {
    "type": "textStyle",
    "attrs": {
      "color": "#958DF1",
      "fontSize": "18px",
      "backgroundColor": "#ffa8a8"
    }
  }
]
```

---

### 4. ImageData

**描述**：圖片節點的屬性資料，支援 base64 data URLs 或外部 URLs。

**屬性**：

| 欄位   | 型別   | 必填 | 描述                                      |
| ------ | ------ | ---- | ----------------------------------------- |
| src    | string | ✓    | 圖片來源（data:image/... 或 https://...） |
| alt    | string | ✓    | 替代文字（無障礙需求）                    |
| title  | string | ✗    | 圖片標題（hover tooltip）                 |
| width  | number | ✗    | 寬度（像素）                              |
| height | number | ✗    | 高度（像素）                              |

**TypeScript 定義**：

```typescript
export interface ImageData {
  src: string;
  alt: string;
  title?: string;
  width?: number;
  height?: number;
}

// 驗證器
export const ImageDataValidation = {
  isBase64: (src: string) => src.startsWith('data:image/'),
  isUrl: (src: string) => /^https?:\/\//.test(src),
  maxSize: 5 * 1024 * 1024, // 5MB
  supportedFormats: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
};
```

**範例**：

```json
{
  "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...",
  "alt": "產品示意圖",
  "title": "2026 新款設計",
  "width": 800,
  "height": 600
}
```

---

## 關係圖

```mermaid
graph TD
    A[EditorDocument] -->|contains| B[ContentNode Array]
    B --> C{Node Type}
    C -->|Block| D[Paragraph/Heading/List]
    C -->|Inline| E[Text/Image]
    E -->|has| F[Marks Array]
    F --> G[Bold/Italic/TextStyle]
    G -->|attrs| H[Color/FontSize/BG]
    E -->|Image| I[ImageData]
```

## 狀態轉換

```mermaid
stateDiagram-v2
    [*] --> Empty: 初始化編輯器
    Empty --> Editing: 用戶輸入
    Editing --> Formatted: 應用格式
    Formatted --> Editing: 繼續編輯
    Editing --> Saving: 儲存請求
    Saving --> Saved: 持久化成功
    Saved --> Editing: 繼續編輯
    Saved --> [*]: 關閉編輯器

    note right of Formatted
        格式狀態包含：
        - Bold/Italic
        - Color/FontSize
        - Highlight
    end note
```

## 儲存格式

### LocalStorage 格式

```json
{
  "documents": {
    "550e8400-e29b-41d4-a716-446655440000": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "type": "doc",
      "content": [
        /* Tiptap JSON */
      ],
      "version": 3,
      "metadata": {
        /* ... */
      }
    }
  }
}
```

### IndexedDB Schema

```typescript
export interface IndexedDBSchema {
  documents: {
    key: string; // Document ID
    value: EditorDocument;
    indexes: {
      'by-updated': Date;
      'by-created': Date;
      'by-title': string;
    };
  };
}
```

## 型別匯出

所有型別定義將放置於：

```
apps/ng-editor/src/app/models/
├── editor-content.model.ts    // EditorDocument, ContentNode
├── formatting.model.ts        // Mark types
├── image-data.model.ts        // ImageData
└── index.ts                   // Re-exports
```
