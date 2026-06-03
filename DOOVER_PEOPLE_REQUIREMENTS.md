# DOOVER PEOPLE - MAKEUP STUDIO CRM & BUSINESS MANAGEMENT PLATFORM

## PROJECT OBJECTIVE

Build a production-ready SaaS-style web application for a professional makeup studio business named **Doover People**.

The application should function as a complete:

* CRM
* Booking Management System
* Quotation System
* Billing & Invoice System
* Payment Management System
* Artist Management System
* Inventory Management System
* Expense Management System
* Customer Retention System
* Business Analytics Dashboard

The application must be scalable, secure, mobile responsive, and suitable for real-world commercial use.

---

# IMPORTANT INSTRUCTIONS

Before generating any code:

1. Analyze the attached logo.
2. Extract branding colors from the logo.
3. Create a complete design system.
4. Create a component architecture.
5. Create database architecture.
6. Create API architecture.
7. Create folder structure.
8. Create UI wireframes.
9. Create Prisma schema.
10. Create development roadmap.

Only after planning, start implementation.

Do NOT skip any requirement.

Build production-quality code.

---

# TECHNOLOGY STACK (MANDATORY)

## Frontend

* Next.js (Latest App Router)
* React
* TypeScript
* Tailwind CSS
* ShadCN UI
* React Hook Form
* Zod Validation

## Backend

* Next.js API Routes
* TypeScript

## Database

* PostgreSQL
* Prisma ORM

## Authentication

* NextAuth / Auth.js

## Integrations

* Razorpay
* Google Calendar API
* WhatsApp Business API
* SMS Provider Integration
* Email Integration

## Deployment

* Vercel
* PostgreSQL Database

---

# BRANDING

Brand Name:

**Doover People**

Use attached logo throughout application.

Apply branding to:

* Login Screen
* Dashboard
* Sidebar
* Navbar
* Invoice Templates
* PDF Exports
* Reports
* Emails
* WhatsApp Templates

Design Style:

* Premium
* Luxury Beauty Brand
* Elegant
* Feminine
* Professional
* Modern SaaS Dashboard
* Clean UI
* Soft Shadows
* Rounded Components

---

# USER ROLES

## Admin

Full Access

Permissions:

* Dashboard
* Clients
* Bookings
* Quotations
* Invoices
* Payments
* Artists
* Inventory
* Expenses
* Reports
* Promotions
* Settings

---

## Artist / Team Member

Limited Access

Can:

* View Assigned Clients
* Update Work Status
* Mark Services Completed
* Add Additional Products Used
* Submit Work Completion

Cannot:

* Access Accounts
* Access Reports
* Access Settings
* Delete Records
* Create Administrative Records

---

# DASHBOARD

Display:

* Today's Bookings
* Upcoming Bookings
* Completed Bookings
* Pending Bookings
* Monthly Revenue
* Pending Payments
* Artist Payables
* Total Clients
* Total Artists
* Inventory Alerts

Analytics:

* Revenue Trend
* Booking Trend
* Artist Performance
* Profit vs Expenses

---

# CLIENT MANAGEMENT

Store:

* Client Name
* Mobile Number
* WhatsApp Number
* Email
* Address
* Notes
* Booking History

Features:

* Search
* Filters
* Repeat Customer Tracking
* Inactive Customer Tracking
* Customer Profile

---

# BOOKING MANAGEMENT

Booking Form Fields:

* Booking Date
* Event Date
* Appointment Time
* Ready Time
* Client Name
* Contact Number
* Number Of Guest Makeup Bookings
* Services Selected
* Paid Amount
* Work Location
* Travel Charges
* Pickup & Drop Status

---

# AUTOMATIC APPOINTMENT CALCULATION

Appointment time must calculate automatically from Ready Time.

Example:

Ready Time = 5:30 AM

Service Duration = 1.5 Hours

Appointment Time = 4:00 AM

Service durations must be configurable by admin.

---

# GUEST MANAGEMENT

If Guest Count = 1

Automatically save booking client as primary guest.

If Guest Count > 1

Automatically create additional guest sections.

Store:

* Guest Name
* Contact Number
* WhatsApp Number
* Selected Services

Purpose:

* Artist Assignment
* Service Tracking
* Repeat Customer Tracking
* Promotions

---

# SERVICES MODULE

Admin Can:

* Create Services
* Edit Services
* Delete Services

Examples:

* Hair Styling
* Face Makeup
* Saree Draping
* Guest Makeup
* Bridal Makeup

Store:

* Service Name
* Duration
* Price
* Artist Payment Rate

---

# LOCATION MANAGEMENT

Location Options:

Default:

* Studio

Additional:

* On-site / Client Location

---

# STUDIO BOOKING RULES

Invoice Must Display:

Studio Service

Travel Charge Field:

Hidden

---

# ON-SITE BOOKING RULES

Show:

* Address
* Location
* Travel Charge
* Pickup & Drop Status

Invoice Must Show:

* Full Location
* Travel Charge
* Pickup Status

Calendar Must Show Location.

---

# TRAVEL CHARGE OPTIONS

Admin Can Select:

1. Travel Charge Amount
2. Pickup Arranged
3. No Travel Charge

Invoice Must Reflect Selection.

---

# QUOTATION SYSTEM

Support:

* Enquiry Creation
* Quotation Creation
* PDF Quotation
* Quotation Sharing

Statuses:

* Draft
* Sent
* Accepted
* Rejected

---

# QUOTATION TO BOOKING AUTOMATION

When Payment Is Received:

Automatically:

* Convert Quotation To Invoice
* Confirm Booking
* Create Calendar Event

---

# WALK-IN BOOKINGS

Allow:

* Direct Booking
* Direct Invoice
* Direct Confirmation

Without Quotation.

---

# PAYMENT MANAGEMENT

Supported Payment Methods:

* Cash
* UPI
* Card
* Bank Transfer
* Razorpay Payment Link

---

# RAZORPAY INTEGRATION

Invoices Must Include Payment Link.

Support:

* UPI
* Cards
* Net Banking

Upon Successful Payment:

Automatically:

* Mark Payment Received
* Confirm Booking
* Update Invoice
* Send Confirmation
* Send Invoice Copy

---

# INVOICE SYSTEM

Invoice Must Include:

* Booking Date
* Event Date
* Appointment Time
* Ready Time
* Client Name
* Contact Number
* Guest Count
* Services
* Paid Amount
* Work Location
* Travel Charge
* Pickup Status
* Terms & Conditions

Admin Can:

* Create Terms
* Edit Terms
* Save Templates

Generate PDF Invoice.

---

# ADDITIONAL BILLING ITEMS

Allow Adding Products After Booking.

Examples:

* Hair Accessories
* Eyelashes
* Hair Extensions

Features:

* Add To Existing Invoice
* Update Total
* Generate Revised Invoice

---

# GOOGLE CALENDAR INTEGRATION

Automatically Create Calendar Events.

Include:

* Client Name
* Guest Count
* Appointment Time
* Event Time
* Location
* Assigned Artist

When Artist Assignment Changes:

Automatically Update Calendar.

---

# CALENDAR & TIMELINE SCHEDULING

Create:

* Day View
* Week View
* Month View

Display:

* Available Slots
* Blocked Slots
* Free Slots
* Confirmed Bookings

Prevent Double Booking.

---

# ARTIST MANAGEMENT

Store:

* Artist Profile
* Contact Details
* Skills
* Payment Rates

Track:

* Assigned Clients
* Event History
* Earnings
* Pending Payments

---

# ARTIST ASSIGNMENT

Admin Can Assign Artists Later.

When Assigned:

* Update Booking
* Update Calendar
* Notify Artist

---

# ARTIST PAYMENT STRUCTURE

Example:

Hair Styling = ₹500

Face Makeup = ₹500

Saree Draping = ₹200

Admin Can Configure Service Wise Payment Rates.

---

# ARTIST EARNINGS AUTOMATION

When Work Is Completed:

Automatically:

* Calculate Payable Amount
* Update Artist Account
* Update Earnings History

Track:

* Total Jobs
* Total Earnings
* Pending Amount

---

# TEAM WORK SUBMISSION PANEL

Artists Can:

* Open Assigned Booking
* Mark Services Complete
* Add Products Used
* Submit Completion

After Submission:

* Reduce Inventory
* Update Artist Earnings
* Mark Booking Completed
* Send Thank You Message To Client

---

# ARTIST SETTLEMENT SYSTEM

Month End Calculations:

* Total Events
* Total Payable
* Advance Paid
* Balance Pending
* Final Settlement Amount

Generate Settlement Reports.

---

# CLIENT REMINDER AUTOMATION

If Booking Is Tomorrow Morning:

Send:

* Today Morning Reminder
* Today Evening Reminder

If Booking Is Tomorrow Evening:

Send:

* Today Morning Reminder
* Today Evening Reminder
* Tomorrow Morning Reminder

Channels:

* WhatsApp
* SMS

---

# DAILY OWNER SUMMARY

Every Day Around 8 PM–9 PM

Automatically Send Summary To Owner.

Include:

* Total Bookings
* Sales Amount
* Payments Received
* Artist Payments
* Expenses
* Pending Payments
* Settlement Summary

Channels:

* WhatsApp
* SMS
* Email

---

# INVENTORY MANAGEMENT

Manage:

* Hair Accessories
* Eyelashes
* Hair Extensions
* Makeup Products

Features:

* Add Stock
* Update Stock
* Track Usage
* Low Stock Alerts
* Stock History

---

# EXPENSE MANAGEMENT

Track:

* Artist Payments
* Inventory Purchases
* Operational Expenses

Allow Custom Categories.

---

# PROFIT & LOSS

Generate:

* Revenue Reports
* Expense Reports
* Profit Reports
* Loss Reports

Formula:

Profit = Revenue - Expenses

---

# REPORTS MODULE

Monthly Reports:

* Total Bookings
* Booking Count
* Revenue
* Event Wise Revenue
* Artist Expenses
* Inventory Expenses
* Profit & Loss

Export:

* PDF
* Excel

---

# CUSTOMER RETENTION SYSTEM

WhatsApp Campaigns For Existing Customers.

Examples:

* Festival Offers
* Discount Offers
* Limited Time Offers
* Seasonal Offers

Features:

* Customer Group Selection
* Campaign Scheduling
* Validity Dates
* Campaign History

---

# CUSTOMER SEGMENTATION

Identify:

* Repeat Customers
* Inactive Customers
* High Value Customers

Enable Targeted Promotions.

---

# WHATSAPP INTEGRATION

Use For:

* Booking Confirmation
* Payment Confirmation
* Reminders
* Thank You Messages
* Promotional Campaigns
* Daily Summary

---

# NOTIFICATIONS

Generate Notifications For:

* New Booking
* Payment Received
* Inventory Alerts
* Artist Assignment
* Upcoming Events
* Settlement Due

---

# DATABASE REQUIREMENTS

Create PostgreSQL Database Schema For:

* Users
* Roles
* Clients
* Guests
* Services
* Bookings
* Quotations
* Invoices
* Payments
* Artists
* Artist Assignments
* Artist Earnings
* Inventory
* Expenses
* Campaigns
* Reports
* Notifications

Use Proper Normalization And Relationships.

Generate Complete Prisma Schema.

---

# UI REQUIREMENTS

Responsive For:

* Mobile
* Tablet
* Desktop

Create:

* Modern Dashboard
* Elegant Forms
* Analytics Widgets
* Calendar Interface
* Professional Reports
* Premium Data Tables

---

# CODE QUALITY REQUIREMENTS

Generate:

* Reusable Components
* TypeScript Types
* API Routes
* Prisma Models
* Form Validation
* Error Handling
* Loading States
* Security Best Practices
* Environment Variables
* Clean Folder Structure

---

# FINAL DELIVERABLES

Generate:

1. Complete Next.js Application
2. PostgreSQL Schema
3. Prisma Schema
4. Authentication System
5. Razorpay Integration
6. Google Calendar Integration
7. WhatsApp Integration Architecture
8. Admin Dashboard
9. Artist Portal
10. Invoice PDF System
11. Reports Module
12. Deployment Documentation
13. Environment Variable Documentation
14. Folder Structure Documentation
15. API Documentation

Build this as a commercial-grade, scalable, production-ready business management platform for the beauty and makeup industry under the brand name "Doover People".
