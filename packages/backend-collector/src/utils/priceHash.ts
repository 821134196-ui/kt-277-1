import * as crypto from 'crypto';

const PRICE_HASH_SECRET = process.env.PRICE_HASH_SECRET || 'recycle-price-hash-secret-2024';

export function generatePriceHash(orderId: string, finalPrice: number, timestamp: string): string {
  const data = `${orderId}:${finalPrice.toFixed(2)}:${timestamp}:${PRICE_HASH_SECRET}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function verifyPriceHash(orderId: string, finalPrice: number, timestamp: string, hash: string): boolean {
  try {
    const expectedHash = generatePriceHash(orderId, finalPrice, timestamp);
    return crypto.timingSafeEqual(
      Buffer.from(expectedHash),
      Buffer.from(hash)
    );
  } catch {
    return false;
  }
}
