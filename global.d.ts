declare module 'pdfkit' {
  import { Readable } from 'stream';
  class PDFDocument extends Readable {
    constructor(options?: any);
    text(text: string, x?: number, y?: number, options?: any): this;
    moveDown(): this;
    end(): void;
    on(event: string, listener: (...args: any[]) => void): this;
  }
  export default PDFDocument;
}
