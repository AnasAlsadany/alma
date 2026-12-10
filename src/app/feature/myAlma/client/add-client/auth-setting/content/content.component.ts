import { Component, Input, OnInit, ViewChild, ElementRef, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.css' , '../../add-client.component.css' , '../auth-setting.component.css']
})
export class ContentComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  @ViewChild('imageFileInput', { static: false }) imageFileInput!: ElementRef<HTMLInputElement>;

  content: string = '';
  contentTitle: string = '';
  canUndo: boolean = false;
  canRedo: boolean = false;
  currentTextDirection: 'ltr' | 'rtl' = 'ltr';
  safeContent: SafeHtml = '';

  // Editor state
  private editorHistory: string[] = [];
  private currentHistoryIndex: number = -1;
  private maxHistorySize: number = 50;
  private editorElement: HTMLElement | null = null;

  constructor(
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    // Component initialization
  }

  // Text formatting methods
  formatText(format: 'bold' | 'italic') {
    this.ensureEditorFocus();
    document.execCommand(format, false);
    this.updateHistory();
  }

  isFormatActive(format: 'bold' | 'italic'): boolean {
    return document.queryCommandState(format);
  }

  // List formatting methods
  formatList(type: 'ordered' | 'unordered') {
    this.ensureEditorFocus();
    if (type === 'ordered') {
      document.execCommand('insertOrderedList', false);
    } else {
      document.execCommand('insertUnorderedList', false);
    }
    this.updateHistory();
  }

  isListActive(type: 'ordered' | 'unordered'): boolean {
    return document.queryCommandState(type === 'ordered' ? 'insertOrderedList' : 'insertUnorderedList');
  }

  // Text direction methods
  setTextDirection(direction: 'ltr' | 'rtl') {
    this.ensureEditorFocus();
    this.currentTextDirection = direction;

    // Apply direction to the editor element
    if (this.editorElement) {
      this.editorElement.setAttribute('dir', direction);
      this.editorElement.style.direction = direction;
      this.editorElement.style.textAlign = direction === 'rtl' ? 'right' : 'left';

      // Force reflow to ensure direction is applied
      this.editorElement.style.display = 'none';
      this.editorElement.offsetHeight; // Force reflow
      this.editorElement.style.display = 'block';
    }

    // Update the content with proper direction
    this.applyDirectionToContent(direction);

    this.updateHistory();
  }

  isDirectionActive(direction: 'ltr' | 'rtl'): boolean {
    return this.currentTextDirection === direction;
  }

  // Apply direction to existing content
  private applyDirectionToContent(direction: 'ltr' | 'rtl') {
    if (this.editorElement && this.content) {
      // Create a temporary div to parse and modify the content
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = this.content;

      // Apply direction to all text nodes and elements
      this.applyDirectionToNode(tempDiv, direction);

      // Update the editor content
      this.editorElement.innerHTML = tempDiv.innerHTML;
      this.content = tempDiv.innerHTML;
      this.updateSafeContent();
    }
  }

  private applyDirectionToNode(node: Node, direction: 'ltr' | 'rtl') {
    if (node.nodeType === Node.TEXT_NODE) {
      // For text nodes, ensure they inherit the parent direction
      const parent = node.parentElement;
      if (parent) {
        parent.style.direction = direction;
        parent.style.textAlign = direction === 'rtl' ? 'right' : 'left';
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement;

      // Apply direction to the element
      element.style.direction = direction;
      element.style.textAlign = direction === 'rtl' ? 'right' : 'left';

      // Recursively apply to child nodes
      for (let i = 0; i < element.childNodes.length; i++) {
        this.applyDirectionToNode(element.childNodes[i], direction);
      }
    }
  }

  // Text alignment methods
  alignText(alignment: 'left' | 'center' | 'right' | 'justify') {
    this.ensureEditorFocus();
    const command = 'justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1);
    document.execCommand(command, false);
    this.updateHistory();
  }

  isAlignmentActive(alignment: 'left' | 'center' | 'right' | 'justify'): boolean {
    const command = 'justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1);
    return document.queryCommandState(command);
  }

  // Indentation methods
  increaseIndent() {
    this.ensureEditorFocus();
    document.execCommand('indent', false);
    this.updateHistory();
  }

  decreaseIndent() {
    this.ensureEditorFocus();
    document.execCommand('outdent', false);
    this.updateHistory();
  }

  // Image upload methods
  triggerImageUpload() {
    this.imageFileInput.nativeElement.click();
  }

  onImageFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const file = target.files[0];
      this.insertLocalImage(file);
    }
    // Reset the input value to allow selecting the same file again
    target.value = '';
  }

  private insertLocalImage(file: File) {
    // Create a FileReader to read the image file
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      // Insert the image using the data URL
      this.ensureEditorFocus();
      document.execCommand('insertImage', false, imageUrl);
      this.updateHistory();
    };
    reader.readAsDataURL(file);
  }

  // History management methods
  undo() {
    if (this.canUndo && this.currentHistoryIndex > 0) {
      this.currentHistoryIndex--;
      this.content = this.editorHistory[this.currentHistoryIndex];
      this.updateHistoryButtons();
      this.applyContentToEditor();
    }
  }

  redo() {
    if (this.canRedo && this.currentHistoryIndex < this.editorHistory.length - 1) {
      this.currentHistoryIndex++;
      this.content = this.editorHistory[this.currentHistoryIndex];
      this.updateHistoryButtons();
      this.applyContentToEditor();
    }
  }

  private updateHistory() {
    const currentContent = this.content;

    // Remove any future history if we're not at the end
    if (this.currentHistoryIndex < this.editorHistory.length - 1) {
      this.editorHistory = this.editorHistory.slice(0, this.currentHistoryIndex + 1);
    }

    // Add current content to history
    this.editorHistory.push(currentContent);
    this.currentHistoryIndex = this.editorHistory.length - 1;

    // Limit history size
    if (this.editorHistory.length > this.maxHistorySize) {
      this.editorHistory.shift();
      this.currentHistoryIndex--;
    }

    this.updateHistoryButtons();
    this.updateSafeContent();
  }

  private updateHistoryButtons() {
    this.canUndo = this.currentHistoryIndex > 0;
    this.canRedo = this.currentHistoryIndex < this.editorHistory.length - 1;
  }

  private updateSafeContent() {
    this.safeContent = this.sanitizer.bypassSecurityTrustHtml(this.content);
  }

  // Editor focus management
  private ensureEditorFocus() {
    if (!this.editorElement) {
      this.editorElement = document.querySelector('.editor-content') as HTMLElement;
    }
    if (this.editorElement) {
      this.editorElement.focus();
    }
  }

  private applyContentToEditor() {
    if (this.editorElement) {
      this.editorElement.innerHTML = this.content;
      // Reapply current direction after content restoration
      this.editorElement.setAttribute('dir', this.currentTextDirection);
      this.editorElement.style.direction = this.currentTextDirection;
      this.editorElement.style.textAlign = this.currentTextDirection === 'rtl' ? 'right' : 'left';

      // Apply direction to the restored content
      this.applyDirectionToContent(this.currentTextDirection);
    }
  }

  // Event handlers
  onContentChange(event: Event) {
    const target = event.target as HTMLElement;
    this.content = target.innerHTML;
    this.updateSafeContent();
  }

  onKeyDown(event: KeyboardEvent) {
    // Handle Enter key for new lines
    if (event.key === 'Enter') {
      event.preventDefault();

      // Check if we're in a list
      if (document.queryCommandState('insertOrderedList') || document.queryCommandState('insertUnorderedList')) {
        // If in a list, let the default behavior handle it
        return;
      }

      // Insert a new line break
      document.execCommand('insertLineBreak', false);

      // Use NgZone to ensure proper change detection
      this.ngZone.run(() => {
        this.updateHistory();
        this.cdr.detectChanges();
      });
    }
  }

  onEditorFocus() {
    // Handle editor focus
    this.editorElement = document.querySelector('.editor-content') as HTMLElement;
    // Ensure direction is properly set when editor gains focus
    if (this.editorElement) {
      this.editorElement.setAttribute('dir', this.currentTextDirection);
      this.editorElement.style.direction = this.currentTextDirection;
      this.editorElement.style.textAlign = this.currentTextDirection === 'rtl' ? 'right' : 'left';
    }
  }

  onEditorBlur() {
    // Use NgZone to ensure proper change detection
    this.ngZone.run(() => {
      this.updateHistory();
      this.cdr.detectChanges();
    });
  }
}
