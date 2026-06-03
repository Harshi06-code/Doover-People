export const permissions = {
  ADMIN: {
    dashboard: true,
    clients: true,
    bookings: true,
    quotations: true,
    invoices: true,
    payments: true,
    artists: true,
    inventory: true,
    expenses: true,
    reports: true,
    promotions: true,
    settings: true,
  },
  ARTIST: {
    dashboard: true,
    assignedClients: true,
    workSubmission: true,
    invoices: false,
    reports: false,
    settings: false,
  },
};
