import fs from 'fs';
import path from 'path';

export async function generatePdfBuffer(render: (doc: any) => void) {
  const requireFn = eval('require');
  const PDFDocument = requireFn('pdfkit');
  const doc = new PDFDocument({ size: 'A4', margin: 48 });

  // Provide a robust fallback for common font names (e.g. 'Helvetica')
  // by resolving a platform TTF font and routing font calls to it.
  const candidates = [
    // Windows
    'C:\\Windows\\Fonts\\arial.ttf',
    'C:\\Windows\\Fonts\\Calibri.ttf',
    // macOS
    '/Library/Fonts/Arial.ttf',
    '/System/Library/Fonts/SFNSDisplay.ttf',
    // Linux
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
  ];

  let fallbackFont: string | undefined;
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      fallbackFont = p;
      break;
    }
  }

  if (fallbackFont) {
    const originalFont = doc.font.bind(doc);
    // Intercept requests for core AFM fonts and use the TTF fallback instead.
    // This avoids pdfkit trying to read bundled AFM files from .next paths.
    // Keep the same API signature as the original `font` method.
    // @ts-ignore - dynamic replacement of method
    doc.font = function (nameOrPath: any, ...args: any[]) {
      if (typeof nameOrPath === 'string') {
        const base = path.basename(nameOrPath).toLowerCase();
        if (
          base === 'helvetica' ||
          base === 'helvetica.afm' ||
          base === 'times-roman' ||
          base === 'courier'
        ) {
          return originalFont(fallbackFont as string, ...args);
        }
      }
      return originalFont(nameOrPath as any, ...args);
    } as any;
  }

  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));
  doc.on('end', () => {});
  render(doc);
  doc.end();
  await new Promise((resolve) => doc.on('end', resolve));
  return Buffer.concat(chunks);
}

export function formatCurrency(amount: number | string) {
  const value = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `₹${value.toFixed(2)}`;
}
