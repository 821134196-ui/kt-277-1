import * as crypto from 'crypto';

const PRICE_HASH_SECRET = process.env.PRICE_HASH_SECRET || 'recycle-price-hash-secret-2024';

export interface PriceVerificationResult {
  valid: boolean;
  expectedHash: string;
  actualHash: string;
  error?: string;
}

export function generatePriceHash(
  orderId: string,
  finalPrice: number,
  timestamp: string
): string {
  const data = `${orderId}:${finalPrice.toFixed(2)}:${timestamp}:${PRICE_HASH_SECRET}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function verifyPriceHash(
  orderId: string,
  finalPrice: number,
  timestamp: string,
  priceHash: string
): PriceVerificationResult {
  const expectedHash = generatePriceHash(orderId, finalPrice, timestamp);
  
  let isValid = false;
  try {
    isValid = crypto.timingSafeEqual(
      Buffer.from(expectedHash),
      Buffer.from(priceHash)
    );
  } catch {
    isValid = false;
  }

  return {
    valid: isValid,
    expectedHash,
    actualHash: priceHash,
    error: isValid ? undefined : '价格哈希校验失败：订单最终价可能已被篡改',
  };
}

export interface OrderPriceInfo {
  orderId: string;
  finalPrice: number;
  priceHash: string;
  signedAt: string;
}

export async function fetchOrderPriceInfo(orderId: string): Promise<OrderPriceInfo> {
  const mockFinalPrice = 150.00;
  const mockSignedAt = new Date().toISOString();
  const mockPriceHash = generatePriceHash(orderId, mockFinalPrice, mockSignedAt);
  
  return {
    orderId,
    finalPrice: mockFinalPrice,
    priceHash: mockPriceHash,
    signedAt: mockSignedAt,
  };
}
