import { describe, it, expect } from 'vitest';

// 1. Escrow State Machine Transitions
const ALLOWED_TRANSITIONS = {
  PENDING: ['LOCKED', 'CANCELLED'],
  LOCKED: ['DELIVERED', 'DISPUTED'],
  DELIVERED: ['RELEASED', 'DISPUTED'],
  DISPUTED: ['RELEASED', 'REFUNDED'],
  RELEASED: [],
  CANCELLED: [],
  REFUNDED: []
};

function canTransition(currentStatus, nextStatus) {
  return ALLOWED_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
}

// 2. Input Validation Logic
function validateDealPayload({ title, amount, providerEmail }) {
  if (!title || typeof title !== 'string' || title.trim().length === 0) return { valid: false, reason: 'INVALID_TITLE' };
  if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) return { valid: false, reason: 'INVALID_AMOUNT' };
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!providerEmail || !emailRegex.test(providerEmail)) return { valid: false, reason: 'INVALID_EMAIL' };
  return { valid: true };
}

// 3. OTP Verification Logic
function verifyEscrowOtp(inputOtp, expectedOtp) {
  if (!inputOtp || !expectedOtp) return false;
  return String(inputOtp).trim() === String(expectedOtp).trim();
}

// 4. Role Authorization Guard
function canReleaseFunds(userRole, dealStatus) {
  return userRole === 'CLIENT' && dealStatus === 'DELIVERED';
}

describe('Level 2 — Escrow Logic & Security Rules', () => {
  describe('Escrow State Machine', () => {
    it('allows valid state progression: PENDING -> LOCKED -> DELIVERED -> RELEASED', () => {
      expect(canTransition('PENDING', 'LOCKED')).toBe(true);
      expect(canTransition('LOCKED', 'DELIVERED')).toBe(true);
      expect(canTransition('DELIVERED', 'RELEASED')).toBe(true);
    });

    it('blocks illegal state skips and regressions', () => {
      expect(canTransition('PENDING', 'RELEASED')).toBe(false);
      expect(canTransition('DELIVERED', 'LOCKED')).toBe(false);
      expect(canTransition('RELEASED', 'PENDING')).toBe(false);
    });
  });

  describe('Payload & Data Validation', () => {
    it('accepts well-formed deal inputs', () => {
      const res = validateDealPayload({ title: 'Website UI', amount: 5000, providerEmail: 'dev@example.com' });
      expect(res.valid).toBe(true);
    });

    it('rejects zero, negative, or non-numeric amounts', () => {
      expect(validateDealPayload({ title: 'Design', amount: 0, providerEmail: 'a@b.com' }).valid).toBe(false);
      expect(validateDealPayload({ title: 'Design', amount: -250, providerEmail: 'a@b.com' }).valid).toBe(false);
      expect(validateDealPayload({ title: 'Design', amount: 'five-thousand', providerEmail: 'a@b.com' }).valid).toBe(false);
    });

    it('rejects malformed emails', () => {
      expect(validateDealPayload({ title: 'Design', amount: 1000, providerEmail: 'not-an-email' }).valid).toBe(false);
    });
  });

  describe('OTP & Release Authorization', () => {
    it('validates correct OTP and rejects mismatched OTP', () => {
      expect(verifyEscrowOtp('1234', '1234')).toBe(true);
      expect(verifyEscrowOtp('0000', '1234')).toBe(false);
      expect(verifyEscrowOtp('', '1234')).toBe(false);
    });

    it('enforces role authorization: only CLIENT can release funds when status is DELIVERED', () => {
      expect(canReleaseFunds('CLIENT', 'DELIVERED')).toBe(true);
      expect(canReleaseFunds('PROVIDER', 'DELIVERED')).toBe(false);
      expect(canReleaseFunds('CLIENT', 'LOCKED')).toBe(false);
    });
  });
});
