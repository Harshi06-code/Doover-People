import { NextResponse } from 'next/server';
import { invoiceService } from '@/server/services/invoice-service';
import { generatePdfBuffer, formatCurrency } from '@/server/pdf';

export async function GET(_: Request, { params }: { params: { invoiceId: string } }) {
  try {
    const invoice = await invoiceService.getById(params.invoiceId);
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const pdfBuffer = await generatePdfBuffer((doc) => {
      doc.fontSize(20).text('Invoice', { align: 'center' }).moveDown();
      doc.fontSize(12).text(`Invoice Number: ${invoice.invoiceNumber}`);
      doc.text(`Issued: ${invoice.issueDate.toDateString()}`);
      if (invoice.dueDate) doc.text(`Due Date: ${invoice.dueDate.toDateString()}`);
      doc.text(`Status: ${invoice.status}`);
      doc.moveDown();
      doc.text(`Client: ${invoice.client.name}`);
      if (invoice.client.email) doc.text(`Email: ${invoice.client.email}`);
      if (invoice.client.mobileNumber) doc.text(`Phone: ${invoice.client.mobileNumber}`);
      doc.text(`Payment Method: ${invoice.paymentMethod}`);
      doc.moveDown();
      invoice.items.forEach((item: any, index: number) => {
        doc.text(`${index + 1}. ${item.description}`);
        doc.text(`   Category: ${item.category} | Qty: ${item.quantity} | Unit: ${formatCurrency(item.unitPrice)} | Total: ${formatCurrency(item.total)}`);
      });
      doc.moveDown();
      doc.text(`Subtotal: ${formatCurrency(Number(invoice.subtotal))}`);
      doc.text(`Discount: ${formatCurrency(Number(invoice.discount))}`);
      doc.text(`Tax: ${formatCurrency(Number(invoice.tax))}`);
      doc.text(`Total: ${formatCurrency(Number(invoice.totalAmount))}`);
      doc.text(`Paid: ${formatCurrency(Number(invoice.paidAmount))}`);
      doc.text(`Balance Due: ${formatCurrency(Number(invoice.balanceDue))}`);
      if (invoice.notes) {
        doc.moveDown();
        doc.text('Notes:');
        doc.text(invoice.notes);
      }
      if (invoice.terms) {
        doc.moveDown();
        doc.text('Terms:');
        doc.text(invoice.terms);
      }
    });

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error('Invoice PDF error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate PDF' }, { status: 500 });
  }
}
