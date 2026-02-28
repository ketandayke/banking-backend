# ACID-Compliant Ledger-Based Banking Backend

## Overview

This project is a production-style backend system that simulates the core accounting engine of a bank or fintech platform.

It implements an audit-safe, ACID-compliant double-entry ledger system where money is never directly modified — it is only moved through immutable ledger records.

The system focuses on correctness, data integrity, concurrency safety, idempotency, and transactional reliability.

This backend represents the **core transaction and ledger engine** that real-world banking systems rely on internally.

---

# Core Engineering Principles

## 1. Double-Entry Accounting
Every transfer produces:
- One DEBIT entry
- One CREDIT entry

This guarantees:
- Full audit trail
- Accounting correctness
- Historical traceability

---

## 2. Ledger Immutability
Ledger entries:
- Cannot be updated
- Cannot be deleted
- Cannot be replaced

Financial history is write-only.

---

## 3. ACID Compliance
MongoDB Sessions are used to ensure:
- Debit and credit operations happen atomically
- Partial state is impossible
- Automatic rollback on failure

---

## 4. Dynamic Balance Calculation
Account balances are derived using MongoDB aggregation:
- `$match`
- `$group`
- `$sum`

No balance field is stored.

---

## 5. Idempotency
Each transaction requires a unique `idempotencyKey`.
Duplicate requests return conflict instead of re-processing.

---

## 6. Token Blacklisting
On logout:
- Access token is stored in a blacklist collection
- TTL index automatically expires blacklisted tokens
- Prevents replay attacks

---

## 7. Asynchronous Processing (Redis + BullMQ)

Non-critical side effects are offloaded to background workers:

- User registration email
- Transaction success email
- Transaction failure email

Redis acts as:
- Message broker
- Queue backend

BullMQ handles:
- Job scheduling
- Worker execution
- Retry logic

This keeps transaction logic:
- Fast
- Deterministic
- ACID-focused

---

# Features Implemented

## Authentication & Security
- User Registration
- Login (Access + Refresh JWT tokens)
- Password hashing with bcrypt
- Token Blacklisting with TTL
- Secure cookie handling
- Centralized ApiError & ApiResponse system

---

## Account Management
- Create account
- Fetch accounts for logged-in user
- Dynamic balance calculation
- Account status handling (ACTIVE, FROZEN, CLOSED)

---

## Transaction Engine
- Atomic account-to-account transfer
- MongoDB session-based ACID transactions
- Debit + Credit ledger entries
- Transaction status lifecycle:
  - PENDING
  - COMPLETED
  - FAILED
  - REVERSED
- Idempotency enforcement
- Ownership validation
- Account status validation

---

## Initial Funding (System User)
- Internal `systemUser` account
- Used to fund test accounts
- Simulates treasury / central banking behavior

---

## Async Email Notifications
Triggered after transaction commit:

- Registration confirmation
- Transaction success
- Transaction failure

Handled through Redis + BullMQ worker process.

---

# Architecture Overview

Client → Express API → Middleware → Controllers → Services → MongoDB  
                                                  ↘ Redis → BullMQ Worker → Email Service

<p align="center">
  <img src="docs/architecture.png" width="800">
</p>
### Core Components

### 1. Middleware Layer
- JWT verification
- Token blacklist validation
- Ownership checks
- Input validation

### 2. Controller Layer
- Auth controller
- Account controller
- Transaction controller

### 3. Transaction Engine
- MongoDB session start
- Balance validation
- Ledger write
- Commit / Abort
- Status update

### 4. Async Worker Layer
- Redis queue
- BullMQ processor
- Email dispatch service

---

# Database Schema

## User
{
_id,
email,
password,
fullName,
systemUser,
refreshToken
}


## Account

{
_id,
user,
status: ACTIVE | FROZEN | CLOSED,
currency
}


## Transaction

{
_id,
fromAccount,
toAccount,
amount,
status,
idempotencyKey
}


## Ledger

{
_id,
account,
transaction,
amount,
type: DEBIT | CREDIT
}


## TokenBlacklist

{
token,
expiresAt (TTL Indexed)
}


---

# Transaction Flow

1. Validate JWT
2. Check token blacklist
3. Validate ownership of `fromAccount`
4. Validate account status
5. Validate idempotencyKey
6. Start MongoDB session
7. Calculate sender balance
8. Create PENDING transaction
9. Insert DEBIT ledger entry
10. Insert CREDIT ledger entry
11. Commit transaction
12. Mark transaction COMPLETED
13. Push async email job to Redis queue

If any step fails:
- Transaction is aborted
- No ledger entries persist
- Failure email job is queued

---

# Technology Stack (Backend Perspective)

| Technology | Purpose |
|------------|----------|
| Node.js | Runtime |
| Express.js | REST framework |
| MongoDB | Primary database |
| Mongoose | ODM & schema modeling |
| MongoDB Sessions | ACID transactions |
| bcrypt | Password hashing |
| jsonwebtoken | JWT auth |
| Redis | Queue backend & future locking |
| BullMQ | Background job processing |
| NodeMailer | Email dispatch |

---

# Industry Concepts Demonstrated

- Double-entry bookkeeping
- Immutable financial logs
- ACID transactions
- Idempotency control
- Replay attack prevention
- Asynchronous event processing
- Separation of critical vs non-critical logic
- Scalable stateless API architecture

---

# What This Project Is NOT

- Not a UPI implementation
- Not a payment gateway
- Not an inter-bank clearing system
- Not a UI banking application

This is the **core ledger engine** that such systems rely on internally.

---

# Current Status

- Authentication implemented
- Token blacklist implemented
- Account APIs implemented
- Transaction engine implemented
- Idempotency implemented
- Ledger immutability enforced
- Redis + BullMQ async worker implemented
- Email notifications implemented
- Initial funding API implemented

---

# Future Improvements

- Account-level locking for concurrency control
- Advanced write-conflict handling
- Fraud detection layer
- Multi-currency support
- Scheduled interest calculation
- Real-time websocket transaction events
- Merkle root audit snapshots

---

# Why This Matters

This backend demonstrates how real financial systems maintain:

- Correctness over convenience
- Auditability over speed
- Atomicity over naive balance updates
- Scalability through async processing

It models how banks and fintech platforms safely record the movement of value.