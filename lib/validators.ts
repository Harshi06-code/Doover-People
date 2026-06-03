import { z } from 'zod';

const optionalString = z
  .string()
  .optional()
  .nullable()
  .transform((value) => (value?.trim() === '' ? null : value));

const optionalDateString = z
  .string()
  .optional()
  .nullable()
  .refine((value) => !value || !Number.isNaN(Date.parse(value)), {
    message: 'Enter a valid date',
  })
  .transform((value) => (value?.trim() === '' ? null : value));

const optionalEmail = z
  .union([z.literal(''), z.string().email('Enter a valid email')])
  .optional()
  .nullable()
  .transform((value) => (value?.trim() === '' ? null : value));

const numberField = (schema: z.ZodNumber) =>
  z
    .union([schema, z.nan()])
    .transform((value) => (Number.isNaN(value) ? 0 : value))
    .pipe(schema);

export const clientSchema = z.object({
  name: z.string().min(1, 'Client name is required'),
  mobileNumber: z.string().min(6, 'Mobile number is required'),
  whatsappNumber: optionalString,
  email: optionalEmail,
  address: optionalString,
  birthDate: optionalDateString,
  anniversaryDate: optionalDateString,
  segment: optionalString,
  notes: optionalString,
});

export type ClientFormValues = z.infer<typeof clientSchema>;

export const serviceSchema = z.object({
  name: z.string().min(1, 'Service name is required'),
  durationMinutes: numberField(z.number().min(1, 'Duration must be at least 1 minute')),
  price: numberField(z.number().min(0, 'Price must be zero or greater')),
  artistPayRate: numberField(z.number().min(0, 'Artist pay rate must be zero or greater')),
  description: optionalString,
  active: z.boolean(),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;

export const bookingSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  bookingDate: z.string().min(1, 'Booking date is required'),
  eventDate: z.string().min(1, 'Event date is required'),
  readyTime: z.string().min(1, 'Ready time is required'),
  appointmentTime: z.string().min(1, 'Appointment time is required'),
  guestCount: numberField(z.number().min(1).max(10)),
  serviceIds: z.array(z.string()).min(1, 'Select at least one service'),
  locationType: z.enum(['STUDIO', 'ON_SITE']),
  workLocation: optionalString,
  travelCharge: numberField(z.number().min(0)),
  pickupStatus: z.enum(['NONE', 'PICKUP_ARRANGED', 'NO_TRAVEL_CHARGE']),
  notes: optionalString,
  totalAmount: numberField(z.number().min(0)),
  paidAmount: numberField(z.number().min(0)),
  guests: z.array(
    z.object({
      name: z.string().min(1, 'Guest name is required'),
      contactNumber: optionalString,
      whatsappNumber: optionalString,
      services: z.array(z.string()).optional(),
    })
  ),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const quotationItemSchema = z.object({
  serviceId: optionalString,
  description: z.string().min(1, 'Item description is required'),
  category: z.string().optional(),
  quantity: numberField(z.number().min(1, 'Quantity must be at least 1')),
  unitPrice: numberField(z.number().min(0, 'Unit price must be zero or greater')),
  total: numberField(z.number().min(0, 'Total amount must be zero or greater')),
});

export type QuotationItemFormValues = z.infer<typeof quotationItemSchema>;

export const quotationSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  issueDate: z.string().min(1, 'Issue date is required'),
  eventDate: z.string().min(1, 'Event date is required'),
  validUntil: optionalDateString,
  status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED']),
  notes: optionalString,
  terms: optionalString,
  subtotal: numberField(z.number().min(0)),
  discount: numberField(z.number().min(0)),
  tax: numberField(z.number().min(0)),
  totalAmount: numberField(z.number().min(0)),
  items: z.array(quotationItemSchema).min(1, 'Add at least one quotation item'),
});

export type QuotationFormValues = z.infer<typeof quotationSchema>;

export const invoiceItemSchema = z.object({
  serviceId: optionalString,
  description: z.string().min(1, 'Item description is required'),
  category: z.string().optional(),
  quantity: numberField(z.number().min(1, 'Quantity must be at least 1')),
  unitPrice: numberField(z.number().min(0, 'Unit price must be zero or greater')),
  total: numberField(z.number().min(0, 'Total amount must be zero or greater')),
});

export type InvoiceItemFormValues = z.infer<typeof invoiceItemSchema>;

export const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  quotationId: optionalString,
  issueDate: z.string().min(1, 'Issue date is required'),
  dueDate: optionalDateString,
  status: z.enum(['DRAFT', 'SENT', 'PAID', 'PARTIAL', 'OVERDUE']),
  paymentMethod: z.enum(['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'RAZORPAY']),
  paymentLink: optionalString,
  notes: optionalString,
  terms: optionalString,
  subtotal: numberField(z.number().min(0)),
  discount: numberField(z.number().min(0)),
  tax: numberField(z.number().min(0)),
  totalAmount: numberField(z.number().min(0)),
  paidAmount: numberField(z.number().min(0)),
  balanceDue: numberField(z.number().min(0)),
  items: z.array(invoiceItemSchema).min(1, 'Add at least one invoice item'),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export const paymentSchema = z.object({
  invoiceId: z.string().min(1),
  method: z.enum(['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'RAZORPAY']),
  amount: numberField(z.number().min(0.01, 'Amount must be greater than zero')),
  reference: optionalString,
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

export const termsSchema = z.object({
  content: z.string().min(10, 'Terms content is required'),
});

export type TermsFormValues = z.infer<typeof termsSchema>;

export const artistSchema = z.object({
  name: z.string().min(1, 'Artist name is required'),
  email: optionalEmail,
  phone: optionalString,
  designation: optionalString,
  active: z.boolean(),
});

export type ArtistFormValues = z.infer<typeof artistSchema>;

export const assignmentSchema = z.object({
  bookingId: z.string().min(1, 'Booking is required'),
  bookingServiceId: z.string().min(1, 'Booking service is required'),
  artistId: z.string().min(1, 'Artist is required'),
  notes: optionalString,
});

export const assignmentUpdateSchema = z.object({
  status: z.enum(['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  notes: optionalString,
});

export type AssignmentUpdateValues = z.infer<typeof assignmentUpdateSchema>;

export const submissionSchema = z.object({
  assignmentId: z.string().min(1, 'Assignment is required'),
  artistId: z.string().min(1, 'Artist is required'),
  notes: optionalString,
});

export const settlementSchema = z.object({
  artistId: z.string().min(1, 'Artist is required'),
  periodStart: z.string().min(1, 'Period start is required'),
  periodEnd: z.string().min(1, 'Period end is required'),
  amount: numberField(z.number().min(0, 'Amount must be zero or greater')),
  notes: optionalString,
});

export type SettlementFormValues = z.infer<typeof settlementSchema>;
