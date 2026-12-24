/**
 * Send-bitcoin QR scan decisions shared by Wallet Home (iOS + Android).
 * Android ZXing emits junk frames; those must not abort an in-progress UR scan.
 */

export function isUrFrame(qrData: string): boolean {
  return qrData.trim().toLowerCase().startsWith('ur:');
}

/** Ignore non-UR camera noise while assembling an animated send QR. */
export function shouldIgnoreNonUrDuringSendScan(
  qrData: string,
  collectingUr: boolean,
): boolean {
  return collectingUr && !isUrFrame(qrData);
}

/** Extension / co-sign send payloads use the pipe-separated v1–v5 format. */
export function looksLikeSendBitcoinPipeQr(qrData: string): boolean {
  const trimmed = qrData.trim();
  if (!trimmed.includes('|')) {
    return false;
  }
  const parts = trimmed.split('|');
  return parts.length >= 3 && parts.length <= 9 && parts[0].trim().length > 0;
}

export type DecodedSendBitcoinPipe = {
  toAddress: string;
  amountSats: string;
  feeSats: string;
  spendingHash?: string;
  addressType?: string;
  derivationPath?: string;
  network?: string;
  utxosJson?: string;
  changeAddress?: string;
};

/** Mirrors utils.js decodeSendBitcoinQR (kept local so Jest does not load RN utils). */
function decodeSendBitcoinPipe(qrData: string): DecodedSendBitcoinPipe | null {
  if (!qrData || typeof qrData !== 'string') {
    return null;
  }
  const parts = qrData.split('|');
  if (parts.length < 3 || parts.length > 9) {
    return null;
  }
  const [
    toAddress,
    amountSats,
    feeSats,
    spendingHash = '',
    addressType = '',
    derivationPath = '',
    network = '',
    utxosJson = '',
    changeAddress = '',
  ] = parts;
  if (!toAddress || toAddress.trim() === '') {
    return null;
  }
  const amount = parseInt(amountSats, 10);
  const fee = parseInt(feeSats, 10);
  if (isNaN(amount) || isNaN(fee) || amount < 0 || fee < 0) {
    return null;
  }
  return {
    toAddress: toAddress.trim(),
    amountSats: amount.toString(),
    feeSats: fee.toString(),
    spendingHash: spendingHash || '',
    addressType: addressType || '',
    derivationPath: derivationPath || '',
    network: network || '',
    utxosJson: utxosJson || '',
    changeAddress: changeAddress || '',
  };
}

export function parseSendBitcoinPipeQr(
  qrData: string,
): DecodedSendBitcoinPipe | null {
  if (!looksLikeSendBitcoinPipeQr(qrData)) {
    return null;
  }
  const decoded = decodeSendBitcoinPipe(qrData.trim());
  if (
    !decoded ||
    !decoded.toAddress ||
    !decoded.amountSats ||
    !decoded.feeSats
  ) {
    return null;
  }
  return decoded;
}

/** v5-style QR from Chrome “Review on your phone” (not a bare address|amount|fee). */
export function isExtensionSendHandoffPipe(
  decoded: DecodedSendBitcoinPipe,
): boolean {
  return !!(
    decoded.spendingHash ||
    decoded.addressType ||
    decoded.derivationPath ||
    decoded.network ||
    decoded.utxosJson ||
    decoded.changeAddress
  );
}