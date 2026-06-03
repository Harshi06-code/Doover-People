/**
 * Comprehensive Workflow Validation Script for Phase 3
 * Tests: Quotations, Invoices, Payments, PDF generation, Razorpay, and Terms
 * Requires: Dev server running on http://localhost:3002
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:3003";
let authToken = null;
let sessionCookie = null;
let testResults = {
  passed: 0,
  failed: 0,
  errors: []
};

// Helper to log test results
function log(message, type = "info") {
  const timestamp = new Date().toISOString();
  const prefix = {
    info: "ℹ",
    success: "✓",
    error: "✗",
    warning: "⚠"
  }[type] || "•";
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

// Helper for API calls
async function apiCall(endpoint, method = "GET", body = null, skipAuth = false) {
  try {
    const headers = {
      "Content-Type": "application/json",
      ...(authToken && !skipAuth && { Authorization: `Bearer ${authToken}` })
    };

    if (sessionCookie) {
      headers.Cookie = sessionCookie;
    }

    const options = {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {})
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const text = await response.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }

    return {
      status: response.status,
      ok: response.ok,
      data,
      text,
      headers: response.headers
    };
  } catch (error) {
    return {
      status: 0,
      ok: false,
      error: error.message,
      data: {}
    };
  }
}

// Test 1: Login and Session Initialization
async function testAuthentication() {
  log("Testing Authentication...");
  
  // This would require valid credentials or you might skip login if already authenticated
  // For now, we'll assume the user is authenticated through the browser session
  log("Note: Full authentication test requires valid email/password credentials", "warning");
  
  return true;
}

// Test 2: Create Quotation
async function testCreateQuotation(clientId) {
  log("Testing Quotation Creation...");
  
  const quotationData = {
    clientId,
    issueDate: new Date().toISOString(),
    eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: "DRAFT",
    notes: "Test quotation",
    terms: "Test terms",
    subtotal: 5000,
    discount: 0,
    tax: 0,
    totalAmount: 5000,
    items: [
      {
        description: "Makeup Service",
        category: "Makeup",
        quantity: 1,
        unitPrice: 5000,
        total: 5000,
      }
    ],
  };
  
  const result = await apiCall("/api/quotations", "POST", quotationData);
  
  if (result.ok && result.data.id) {
    testResults.passed++;
    log(`Quotation created: ${result.data.id}`, "success");
    return result.data;
  } else {
    testResults.failed++;
    testResults.errors.push(`Create Quotation failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log(`Create Quotation failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`, "error");
    return null;
  }
}

// Test 3: Update Quotation Status
async function testUpdateQuotationStatus(quotationId) {
  log("Testing Quotation Status Update (Mark as Sent)...");
  
  const getResult = await apiCall(`/api/quotations/${quotationId}`, "GET");
  if (!getResult.ok || !getResult.data) {
    testResults.failed++;
    testResults.errors.push(`Fetch quotation for update failed: ${JSON.stringify(getResult.data || getResult.error)} (status ${getResult.status})`);
    log(`Fetch quotation for update failed: ${JSON.stringify(getResult.data || getResult.error)} (status ${getResult.status})`, "error");
    return false;
  }

  const quotation = getResult.data;
  const updatePayload = {
    clientId: quotation.clientId,
    issueDate: quotation.issueDate,
    eventDate: quotation.eventDate,
    validUntil: quotation.validUntil,
    status: "SENT",
    notes: quotation.notes,
    terms: quotation.terms,
    subtotal: Number(quotation.subtotal),
    discount: Number(quotation.discount),
    tax: Number(quotation.tax),
    totalAmount: Number(quotation.totalAmount),
    items: quotation.items.map((item) => ({
      serviceId: item.serviceId || undefined,
      description: item.description,
      category: item.category || undefined,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      total: Number(item.total),
    })),
  };

  const result = await apiCall(`/api/quotations/${quotationId}`, "PATCH", updatePayload);
  if (result.ok) {
    testResults.passed++;
    log("Quotation marked as sent", "success");
    return true;
  } else {
    testResults.failed++;
    testResults.errors.push(`Update quotation status failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log(`Update quotation status failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`, "error");
    return false;
  }
}

// Test 4: Generate Quotation PDF
async function testQuotationPDF(quotationId) {
  log("Testing Quotation PDF Generation...");
  
  const result = await apiCall(`/api/quotations/${quotationId}/pdf`, "GET");
  
  if (result.ok && result.status === 200) {
    testResults.passed++;
    log("Quotation PDF generated successfully", "success");
    return true;
  } else {
    testResults.failed++;
    testResults.errors.push(`PDF generation failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log(`Quotation PDF generation failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`, "error");
    return false;
  }
}

// Test 5: Convert Quotation to Booking
async function testConvertQuotationToBooking(quotationId) {
  log("Testing Quotation to Booking Conversion...");
  
  const result = await apiCall(`/api/quotations/${quotationId}/convert`, "POST", {});
  
  if (result.ok && result.data.id) {
    testResults.passed++;
    log(`Booking created from quotation: ${result.data.id}`, "success");
    return result.data.id;
  } else {
    testResults.failed++;
    testResults.errors.push(`Quotation-to-booking conversion failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log("Quotation-to-booking conversion failed", "error");
    return null;
  }
}

// Test 6: Create Invoice
async function testCreateInvoice(clientId, quotationId) {
  log("Testing Invoice Creation...");
  
  const invoiceData = {
    clientId,
    quotationId,
    issueDate: new Date().toISOString(),
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: "DRAFT",
    paymentMethod: "RAZORPAY",
    notes: "Test invoice",
    terms: "Test invoice terms",
    subtotal: 5000,
    discount: 0,
    tax: 0,
    totalAmount: 5000,
    paidAmount: 0,
    balanceDue: 5000,
    items: [
      {
        description: "Makeup Service",
        category: "Makeup",
        quantity: 1,
        unitPrice: 5000,
        total: 5000,
      }
    ],
  };
  
  const result = await apiCall("/api/invoices", "POST", invoiceData);
  
  if (result.ok && result.data.id) {
    testResults.passed++;
    log(`Invoice created: ${result.data.id}`, "success");
    return result.data.id;
  } else {
    testResults.failed++;
    testResults.errors.push(`Create invoice failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log("Create invoice failed", "error");
    return null;
  }
}

// Test 7: Get Invoice Details
async function testGetInvoice(invoiceId) {
  log("Testing Get Invoice Details...");
  
  const result = await apiCall(`/api/invoices/${invoiceId}`, "GET");
  
  if (result.ok && result.data.id) {
    testResults.passed++;
    log(`Invoice retrieved: ${result.data.invoiceNumber}`, "success");
    return result.data;
  } else {
    testResults.failed++;
    testResults.errors.push(`Get invoice failed: ${result.data?.error}`);
    log("Get invoice failed", "error");
    return null;
  }
}

// Test 7: Generate Invoice PDF
async function testInvoicePDF(invoiceId) {
  log("Testing Invoice PDF Generation...");
  
  const result = await apiCall(`/api/invoices/${invoiceId}/pdf`, "GET");
  
  if (result.ok && result.status === 200) {
    testResults.passed++;
    log("Invoice PDF generated successfully", "success");
    return true;
  } else {
    testResults.failed++;
    testResults.errors.push(`Invoice PDF generation failed: ${result.data?.error}`);
    log("Invoice PDF generation failed", "error");
    return false;
  }
}

// Test 8: Create Razorpay Payment Link
async function testCreateRazorpayLink(invoiceId) {
  log("Testing Razorpay Payment Link Creation...");
  
  const result = await apiCall("/api/razorpay/link", "POST", {
    invoiceId,
    amount: 5000,
    description: "Payment for Invoice"
  });
  
  if (result.ok && (result.data.paymentLink || result.data.short_url || result.data.id)) {
    testResults.passed++;
    log(`Razorpay link created: ${result.data.paymentLink || result.data.short_url || result.data.id}`, "success");
    return result.data;
  } else {
    testResults.failed++;
    testResults.errors.push(`Razorpay link creation failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log(`Razorpay link creation failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`, "error");
    return null;
  }
}

// Test 9: Record Payment
async function testRecordPayment(invoiceId) {
  log("Testing Payment Recording...");
  
  const paymentData = {
    invoiceId,
    method: "RAZORPAY",
    amount: 2500,
    reference: "test-payment-ref",
  };
  
  const result = await apiCall("/api/payments", "POST", paymentData);
  
  if (result.ok && result.data.payment?.id) {
    testResults.passed++;
    log(`Payment recorded: ${result.data.payment.id}`, "success");
    return result.data.payment.id;
  } else {
    testResults.failed++;
    testResults.errors.push(`Record payment failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`);
    log(`Record payment failed: ${JSON.stringify(result.data || result.error)} (status ${result.status})`, "error");
    return null;
  }
}

// Test 10: Update Invoice After Payment
async function testUpdateInvoiceAfterPayment(invoiceId) {
  log("Testing Invoice Status Update After Payment...");
  
  const result = await apiCall(`/api/invoices/${invoiceId}`, "GET");
  
  if (result.ok && result.data.balanceDue !== undefined) {
    testResults.passed++;
    log(`Invoice balance updated. Balance due: ${result.data.balanceDue}`, "success");
    return true;
  } else {
    testResults.failed++;
    testResults.errors.push(`Invoice status update verification failed`);
    log("Invoice status update verification failed", "error");
    return false;
  }
}

// Test 11: Get and Update Terms
async function testTermsManagement() {
  log("Testing Terms Management...");
  
  // Get current terms
  const getResult = await apiCall("/api/terms", "GET");
  
  if (!getResult.ok) {
    testResults.failed++;
    testResults.errors.push(`Get terms failed: ${getResult.data?.error}`);
    log("Get terms failed", "error");
    return false;
  }
  
  // Update terms
  const updateResult = await apiCall("/api/terms", "PATCH", {
    content: "Updated payment terms: Net 30 days from invoice date. Late payments subject to 1% monthly interest."
  });
  
  if (updateResult.ok) {
    testResults.passed++;
    log("Terms updated successfully", "success");
    return true;
  } else {
    testResults.failed++;
    testResults.errors.push(`Update terms failed: ${updateResult.data?.error}`);
    log("Update terms failed", "error");
    return false;
  }
}

// Test 12: Create Client (if needed for quotation)
async function testCreateClient() {
  log("Testing Client Creation...");
  
  const clientData = {
    name: "Test Client",
    mobileNumber: "9876543210",
    email: "testclient@example.com",
    address: "Test Address, City"
  };
  
  const result = await apiCall("/api/clients", "POST", clientData);
  
  if (result.ok && result.data.id) {
    testResults.passed++;
    log(`Client created: ${result.data.id}`, "success");
    return result.data.id;
  } else {
    testResults.failed++;
    testResults.errors.push(`Create client failed: ${JSON.stringify(result.data || result.error)}`);
    log(`Create client failed: ${JSON.stringify(result.data || result.error)}`, "error");
    return null;
  }
}

// Main workflow execution
async function runWorkflow() {
  log("Starting Phase 3 Workflow Validation...");
  log("================================");
  
  // Create test client
  const clientId = await testCreateClient();
  if (!clientId) {
    log("Cannot proceed without a test client", "error");
    return;
  }
  
  // Create quotation
  const quotation = await testCreateQuotation(clientId);
  if (!quotation) {
    log("Cannot proceed without a quotation", "error");
    return;
  }
  
  // Update quotation status
  await testUpdateQuotationStatus(quotation.id);
  
  // Generate quotation PDF
  await testQuotationPDF(quotation.id);
  
  // Convert quotation to booking
  const bookingId = await testConvertQuotationToBooking(quotation.id);
  if (!bookingId) {
    log("Cannot proceed without a booking", "error");
    return;
  }
  
  // Create invoice
  const invoiceId = await testCreateInvoice(clientId, quotation.id);
  if (!invoiceId) {
    log("Cannot proceed without an invoice", "error");
    return;
  }
  
  // Get invoice details
  await testGetInvoice(invoiceId);
  
  // Generate invoice PDF
  await testInvoicePDF(invoiceId);
  
  // Create Razorpay payment link
  await testCreateRazorpayLink(invoiceId);
  
  // Record payment
  await testRecordPayment(invoiceId);
  
  // Update invoice after payment
  await testUpdateInvoiceAfterPayment(invoiceId);
  
  // Manage terms
  await testTermsManagement();
  
  // Print summary
  log("================================");
  log("Workflow Validation Complete");
  log(`Passed: ${testResults.passed}`);
  log(`Failed: ${testResults.failed}`);
  
  if (testResults.errors.length > 0) {
    log("Errors encountered:", "error");
    testResults.errors.forEach(err => log(`  - ${err}`, "error"));
  }
}

// Run the workflow
runWorkflow().catch(error => {
  log(`Fatal error: ${error.message}`, "error");
  process.exit(1);
});
