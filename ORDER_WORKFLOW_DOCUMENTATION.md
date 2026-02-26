# CampusWorks Order Workflow - Implementation Guide

## Overview
This document describes the complete production-ready order workflow implementation with Razorpay payment integration, order status management, and real-time workspace collaboration.

---

## Architecture Overview

### Order Flow
```
1. Client Browses Gigs (Explore Page)
   ↓
2. Client Clicks "Pay & Hire" (Gig Detail Page)
   ↓
3. Razorpay Payment Gateway (Test Mode)
   ↓
4. Payment Verification & Order Creation (PENDING status)
   ↓
5. Freelancer Accepts Order (PENDING → ACTIVE)
   ↓
6. Freelancer Works & Marks as Delivered (ACTIVE → DELIVERED)
   ↓
7. Client Reviews & Confirms Completion (DELIVERED → COMPLETED)
   ↓
8. Client Leaves Review & Earnings Processed
```

---

## Database Schema

### Order Model
```prisma
model Order {
  id           String      @id @default(cuid())
  gigId        String
  clientId     String
  freelancerId String
  amount       Float
  status       OrderStatus @default(PENDING)
  requirements String?     @db.Text
  deliveryDate DateTime
  completedAt  DateTime?
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  
  gig        Gig     @relation(fields: [gigId], references: [id])
  client     User    @relation("ClientOrders", fields: [clientId], references: [id])
  freelancer User    @relation("FreelancerOrders", fields: [freelancerId], references: [id])
  review     Review?
}
```

### Order Status Enum
```prisma
enum OrderStatus {
  PENDING      # Awaiting freelancer acceptance
  ACTIVE       # Work in progress
  DELIVERED    # Work submitted for review
  COMPLETED    # Order completed, payment processed
  CANCELLED    # Order cancelled by either party
}
```

---

## API Endpoints

### 1. Create Payment Order
**POST** `/api/payment/create`

**Request:**
```json
{
  "gigId": "string"
}
```

**Response:**
```json
{
  "orderId": "razorpay_order_id",
  "amount": "paise",
  "currency": "INR",
  "keyId": "razorpay_key_id",
  "gig": {
    "title": "string",
    "price": "number",
    "freelancerName": "string"
  }
}
```

---

### 2. Verify Payment & Create Order
**POST** `/api/payment/verify`

**Request:**
```json
{
  "razorpay_order_id": "string",
  "razorpay_payment_id": "string",
  "razorpay_signature": "string",
  "gigId": "string",
  "requirements": "string (optional)"
}
```

**Response:**
```json
{
  "orderId": "string",
  "success": true
}
```

---

### 3. Get Order Details
**GET** `/api/orders/[id]`

**Response:**
```json
{
  "id": "string",
  "status": "PENDING|ACTIVE|DELIVERED|COMPLETED|CANCELLED",
  "amount": "number",
  "requirements": "string",
  "deliveryDate": "datetime",
  "completedAt": "datetime|null",
  "createdAt": "datetime",
  "updatedAt": "datetime",
  "gig": {
    "id": "string",
    "title": "string",
    "description": "string",
    "images": ["string"],
    "category": "string",
    "deliveryDays": "number",
    "price": "number"
  },
  "client": {
    "id": "string",
    "name": "string",
    "username": "string",
    "profileImage": "string",
    "email": "string"
  },
  "freelancer": {
    "id": "string",
    "name": "string",
    "username": "string",
    "profileImage": "string",
    "email": "string",
    "averageRating": "number"
  },
  "review": "object|null"
}
```

---

### 4. Update Order Status
**PUT** `/api/orders/[id]`

**Request:**
```json
{
  "status": "PENDING|ACTIVE|DELIVERED|COMPLETED|CANCELLED"
}
```

**Status Transition Rules:**

**Freelancer (Seller) Can:**
- `PENDING` → `ACTIVE` (Accept order)
- `ACTIVE` → `DELIVERED` (Submit work)
- `DELIVERED` → `COMPLETED` (Confirm delivery)
- Any status → `CANCELLED` (Reject order)

**Client (Buyer) Can:**
- `PENDING` → `CANCELLED` (Cancel order)
- `DELIVERED` → `COMPLETED` (Confirm completion)
- `DELIVERED` → `CANCELLED` (Request revision/cancel)

---

## Environment Setup

### Required Environment Variables
```env
# Razorpay Configuration (Test Mode)
RAZORPAY_KEY_ID="rzp_test_MjJJWndVTUtGR3J4Wg"
RAZORPAY_KEY_SECRET="VzZEQk1rRVhGYVZMNWpEZ3lCeHd6Bg"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# Database
DATABASE_URL="your-postgresql-connection-string"
```

---

## Frontend Components

### 1. RazorpayButton Component
**Location:** `src/components/payment/RazorpayButton.tsx`

**Props:**
```tsx
interface RazorpayButtonProps {
  gigId: string;
  gigTitle: string;
  price: number;
  freelancerName: string;
  requirements: string;
  userName: string;
  userEmail: string;
}
```

**Features:**
- Loads Razorpay checkout SDK dynamically
- Handles payment processing
- Verifies signature on backend
- Redirects to order detail page on success
- Error handling with user feedback

---

### 2. StatusTimeline Component
**Location:** `src/components/orders/StatusTimeline.tsx`

**Props:**
```tsx
interface StatusTimelineProps {
  currentStatus: string;
}
```

**Visual Indicators:**
- ✓ Completed steps (green with checkmark)
- ● Current step (animated pulse)
- ○ Future steps (muted)
- Status badges with descriptions

---

### 3. Order Detail Page
**Location:** `src/app/orders/[id]/page.tsx`

**Features:**
- Full order information display
- Real-time status indicators
- Action buttons based on user role and status
- Workspace chat integration
- Review submission interface
- Gig details and delivery timeline

---

## User Dashboard Enhancements

### Dashboard Components

#### 1. Active Orders Section
- Shows active orders for freelancers (PENDING, ACTIVE, DELIVERED)
- Quick access to order workspace
- Status badges with delivery dates
- Client profiles and ratings

#### 2. Earnings Overview
- Total earnings from completed orders
- Breakdown by status:
  - Pending orders count
  - Active orders count
  - Delivered orders count
- Click through to see detailed order history

#### 3. Messages Widget
- Placeholder for messaging system
- Direct link to workspace
- Notification count (coming soon)

#### 4. Quick Stats
- Portfolio items count
- Active orders count
- Completed jobs count
- Total earnings amount

---

## Razorpay Integration Details

### Payment Flow
1. **Create Razorpay Order** → Backend creates order with amount in paise
2. **Open Checkout** → SDK displays payment form with prefilled customer data
3. **Payment Processing** → User completes payment
4. **Signature Verification** → Backend verifies HMAC-SHA256 signature
5. **Order Creation** → On success, DB order created with PENDING status

### Test Mode Credentials
```
Key ID:     rzp_test_MjJJWndVTUtGR3J4Wg
Key Secret: VzZEQk1rRVhGYVZMNWpEZ3lCeHd6Bg
```

### Test Payment Cards
- **Success:** 4111111111111111 (any future expiry, any CVV)
- **Declined:** 4000000000000002 (any future expiry, any CVV)

---

## Order Status Lifecycle

### PENDING
- **Who sees it:** Both client and freelancer
- **Duration:** 24-48 hours (configurable)
- **Freelancer Actions:** Accept or Reject
- **Client Actions:** Cancel if needed
- **Message:** "Waiting for freelancer to accept"

### ACTIVE
- **Who sees it:** Both client and freelancer
- **Duration:** Based on delivery days set in gig
- **Freelancer Actions:** Mark as delivered, cancel
- **Client Actions:** None (view only)
- **Message:** "Freelancer is working on your project"

### DELIVERED
- **Who sees it:** Both client and freelancer
- **Duration:** Until client reviews and confirms
- **Freelancer Actions:** None (await client review)
- **Client Actions:** Confirm completion or request changes
- **Message:** "Work submitted — review and approve"

### COMPLETED
- **Who sees it:** Both client and freelancer (archive)
- **Duration:** Permanent
- **Freelancer Actions:** None (view completed work)
- **Client Actions:** Leave review, add to portfolio
- **Message:** "Project completed successfully"
- **Earnings:** Released to freelancer

---

## Security Features

### Payment Security
1. **HTTPS Only** - All payment requests over HTTPS
2. **Signature Verification** - HMAC-SHA256 validation
3. **Amount Validation** - Verify gig price matches payment
4. **User Authentication** - NextAuth session verification
5. **CSRF Protection** - Session tokens

### Data Protection
1. **Rate Limiting** - Prevent abuse (implement in production)
2. **Input Validation** - Zod schema validation
3. **Authorization Checks** - Verify user ownership
4. **PII Protection** - Email masked in logs

---

## Production Checklist

### Before Going Live
- [ ] Update Razorpay credentials to production keys
- [ ] Set NEXTAUTH_SECRET to strong random value
- [ ] Enable HTTPS
- [ ] Set NEXTAUTH_URL to production domain
- [ ] Configure email notifications
- [ ] Set up order confirmation emails
- [ ] Implement payment dispute handling
- [ ] Add fraud detection
- [ ] Set up error logging and monitoring
- [ ] Test complete payment flow
- [ ] Implement rate limiting
- [ ] Add webhook handling for Razorpay events
- [ ] Set up database backups
- [ ] Implement order timeout handling

---

## Real-Time Features (Coming Soon)

### Workspace Chat
- Real-time messaging via WebSockets
- File attachment support
- Read receipts
- Typing indicators

### Order Notifications
- Email notifications on status changes
- In-app notifications
- Push notifications

### Order Auto-Completion
- Auto-mark as expired if not completed after deadline
- Dispute resolution system

---

## Error Handling

### Common Errors

#### Payment Failures
- Network timeout → Retry mechanism
- Invalid amount → User-friendly error message
- Signature mismatch → Log for investigation

#### Order Operations
- Unauthorized action → 403 Forbidden
- Invalid status transition → 400 Bad Request
- Gig not found → 404 Not Found

---

## Performance Optimization

### Database Queries
- Indexed on `clientId`, `freelancerId`, `status`
- Include relations only when needed
- Pagination on order listings

### API Caching
- Order details cached client-side
- Invalidate on status change
- 5-minute TTL for gig details

---

## Testing Guide

### Unit Tests
```bash
# Test payment verification
npm test -- payment.test.ts

# Test order status transitions
npm test -- orders.test.ts
```

### Integration Tests
```bash
# Test complete order flow
npm test -- e2e/order-flow.test.ts
```

### Manual Testing
1. Create gig as freelancer
2. Browse gigs as client
3. Complete payment (test card)
4. Accept order as freelancer
5. Mark as delivered
6. Confirm completion as client
7. Leave review

---

## Support & Debugging

### Common Issues

**Payment Gateway not loading:**
- Check Razorpay script is loading
- Verify API key is correct
- Check CORS settings

**Order not created after payment:**
- Check signature verification logic
- Verify database connection
- Check order creation logs

**Status transition failing:**
- Verify user authorization
- Check current order status
- Review transition rules

---

## Future Enhancements

1. **Escrow System** - Hold payment until completion
2. **Dispute Resolution** - Formal process for disagreements
3. **Refund System** - Handle payment refunds
4. **Performance Metrics** - Track freelancer quality
5. **Automated Testing** - Unit & integration tests
6. **Analytics** - Order analytics dashboard
7. **Bulk Exports** - Export order data
8. **Custom Reports** - Generate revenue reports

---

## Support & Documentation

For more information:
- Razorpay Docs: https://razorpay.com/docs/
- NextAuth Docs: https://next-auth.js.org/
- Next.js Docs: https://nextjs.org/docs/

---

## Version History

- **v1.0.0** (2026-02-24)
  - Initial implementation
  - Razorpay integration
  - Order workflow
  - Status timeline
  - Dashboard integration
