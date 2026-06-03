import { NextResponse } from 'next/server';
import { quotationService } from '@/server/services/quotation-service';
import { generatePdfBuffer, formatCurrency } from '@/server/pdf';

export async function GET(_: Request, { params }: { params: { quotationId: string } }) {
  try {
    const quotation = await quotationService.getById(params.quotationId);
    if (!quotation) {
      return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
    }

    const pdfBuffer = await generatePdfBuffer((doc) => {
      doc.fontSize(20).text('Quotation', { align: 'center' }).moveDown();
      doc.fontSize(12).text(`Quotation ID: ${quotation.id}`);
      doc.text(`Issued: ${quotation.issueDate.toDateString()}`);
      doc.text(`Event Date: ${quotation.eventDate.toDateString()}`);
      if (quotation.validUntil) {
        doc.text(`Valid Until: ${quotation.validUntil.toDateString()}`);
      }
      doc.moveDown();
      doc.text(`Client: ${quotation.client.name}`);
      if (quotation.client.email) doc.text(`Email: ${quotation.client.email}`);
      if (quotation.client.mobileNumber) doc.text(`Phone: ${quotation.client.mobileNumber}`);
      doc.moveDown();
      quotation.items.forEach((item: any, index: number) => {
        doc.text(`${index + 1}. ${item.description}`);
        doc.text(`   Category: ${item.category} | Qty: ${item.quantity} | Unit: ${formatCurrency(item.unitPrice)} | Total: ${formatCurrency(item.total)}`);
      });
      doc.moveDown();
      doc.text(`Subtotal: ${formatCurrency(Number(quotation.subtotal))}`);
      doc.text(`Discount: ${formatCurrency(Number(quotation.discount))}`);
      doc.text(`Tax: ${formatCurrency(Number(quotation.tax))}`);
      doc.text(`Total: ${formatCurrency(Number(quotation.totalAmount))}`);
      if (quotation.notes) {
        doc.moveDown();
        doc.text('Notes:');
        doc.text(quotation.notes);
      }
      if (quotation.terms) {
        doc.moveDown();
        doc.text('Terms:');
        doc.text(quotation.terms);
      }
    });

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="quotation-${quotation.id}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error('Quotation PDF error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate PDF' }, { status: 500 });
  }
}
