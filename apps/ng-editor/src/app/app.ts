import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { EditorComponent } from './components/editor/editor.component';
import { EditorDocument } from './models';

@Component({
  imports: [EditorComponent, RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected title = 'Rich Text Editor';
  protected initialContent = signal<EditorDocument | null>(null);
  protected documentId = 'main-document';

  onContentChange(content: EditorDocument): void {
    console.log('Content updated:', content);
  }
}
