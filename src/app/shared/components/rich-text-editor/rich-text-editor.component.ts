import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  NgZone,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rich-text-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rich-text-editor.component.html',
  styleUrl: './rich-text-editor.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichTextEditorComponent {
  @ViewChild('editorEl') editorEl!: ElementRef<HTMLDivElement>;

  @Input() set content(val: string) {
    this._content = val;
  }
  @Input() placeholder = 'Start typing...';

  @Output() contentChange = new EventEmitter<string>();

  _content = '';
  canUndo = false;
  canRedo = false;
  currentDir: 'ltr' | 'rtl' = 'ltr';

  private history: string[] = [];
  private historyIdx = -1;

  constructor(private ngZone: NgZone, private cdr: ChangeDetectorRef) {}

  // ── Formatting ──
  formatText(fmt: 'bold' | 'italic') {
    document.execCommand(fmt, false);
    this.saveHistory();
  }

  isFormatActive(fmt: string): boolean {
    return document.queryCommandState(fmt);
  }

  formatList(type: 'ordered' | 'unordered') {
    document.execCommand(
      type === 'ordered' ? 'insertOrderedList' : 'insertUnorderedList',
      false
    );
    this.saveHistory();
  }

  alignText(alignment: 'left' | 'center' | 'right' | 'justify') {
    document.execCommand(
      'justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1),
      false
    );
    this.saveHistory();
  }

  isAlignActive(alignment: string): boolean {
    return document.queryCommandState(
      'justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1)
    );
  }

  // ── History ──
  undo() {
    if (this.historyIdx > 0) {
      this.historyIdx--;
      this.applyHistory();
    }
  }

  redo() {
    if (this.historyIdx < this.history.length - 1) {
      this.historyIdx++;
      this.applyHistory();
    }
  }

  private applyHistory() {
    this._content = this.history[this.historyIdx];
    if (this.editorEl) this.editorEl.nativeElement.innerHTML = this._content;
    this.updateHistoryBtns();
    this.contentChange.emit(this._content);
    this.cdr.markForCheck();
  }

  private saveHistory() {
    const html = this.editorEl?.nativeElement.innerHTML ?? '';
    this._content = html;

    if (this.historyIdx < this.history.length - 1)
      this.history = this.history.slice(0, this.historyIdx + 1);

    this.history.push(html);
    if (this.history.length > 50) this.history.shift();
    else this.historyIdx++;

    this.updateHistoryBtns();
    this.contentChange.emit(this._content);
  }

  private updateHistoryBtns() {
    this.canUndo = this.historyIdx > 0;
    this.canRedo = this.historyIdx < this.history.length - 1;
  }

  private focus() {
    this.editorEl?.nativeElement.focus();
  }

  // ── DOM Events ──
  onInput(e: Event) {
    this._content = (e.target as HTMLDivElement).innerHTML;
    this.contentChange.emit(this._content);
  }

  onBlur() {
    this.ngZone.run(() => {
      this.saveHistory();
      this.cdr.markForCheck();
    });
  }

  onFocus() {
    this.editorEl?.nativeElement.setAttribute('dir', this.currentDir);
  }

  onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.execCommand('insertLineBreak', false);
      this.ngZone.run(() => {
        this.saveHistory();
        this.cdr.markForCheck();
      });
    }
  }
}
