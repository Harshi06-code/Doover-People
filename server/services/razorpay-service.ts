import Razorpay from 'razorpay';

const key = process.env.RAZORPAY_KEY_ID;
const secret = process.env.RAZORPAY_KEY_SECRET;

const razorpay = key && secret ? new Razorpay({ key_id: key, key_secret: secret }) : null;

export const razorpayService = {
  createPaymentLink: async (invoice: any) => {
    if (!razorpay) {
      const stubId = `stub-${Date.now()}`;
      return {
        id: stubId,
        short_url: `https://example.com/razorpay/${stubId}`,
        status: 'created',
      };
    }

    const payload = {
      amount: Number(invoice.totalAmount) * 100,
      currency: 'INR',
      accept_partial: false,
      reference_id: invoice.id,
      description: `Payment for invoice ${invoice.invoiceNumber}`,
      customer: {
        name: invoice.client.name,
        email: invoice.client.email ?? undefined,
        contact: invoice.client.mobileNumber,
      },
      notify: { sms: true, email: true },
      reminder_enable: true,
      callback_url: `${process.env.NEXTAUTH_URL ?? 'http://localhost:3004'}/invoices/${invoice.id}`,
      callback_method: 'get',
    };

    return razorpay.paymentLink.create(payload);
  },
  verifyPayment: async (paymentId: string) => {
    if (!razorpay) {
      return { id: paymentId, status: 'COMPLETED', amount: 0 };
    }
    return razorpay.payments.fetch(paymentId);
  },
};
