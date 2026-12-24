import {
  isExtensionSendHandoffPipe,
  looksLikeSendBitcoinPipeQr,
  parseSendBitcoinPipeQr,
  shouldIgnoreNonUrDuringSendScan,
} from '../utils/sendQrScan';

describe('shouldIgnoreNonUrDuringSendScan', () => {
  it('ignores junk frames while a UR decoder is collecting', () => {
    expect(shouldIgnoreNonUrDuringSendScan('not a qr', true)).toBe(true);
    expect(shouldIgnoreNonUrDuringSendScan('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4', true)).toBe(
      true,
    );
    expect(shouldIgnoreNonUrDuringSendScan('ur:bytes/1-3/taadec', true)).toBe(
      false,
    );
  });

  it('does not ignore frames before UR collection starts', () => {
    expect(shouldIgnoreNonUrDuringSendScan('not a qr', false)).toBe(false);
    expect(shouldIgnoreNonUrDuringSendScan('ur:bytes/1-3/taadec', false)).toBe(
      false,
    );
  });
});

describe('pipe send QR helpers', () => {
  const extensionPipe =
    'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4|10000|250|' +
    `${'a'.repeat(64)}|segwit-native|m/84'/0'/0'/0/0|mainnet|[]|` +
    'bc1qchange00000000000000000000000000000000';

  it('detects extension pipe payloads before address parsing', () => {
    expect(looksLikeSendBitcoinPipeQr(extensionPipe)).toBe(true);
    expect(looksLikeSendBitcoinPipeQr('bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4')).toBe(
      false,
    );
  });

  it('parses extension pipe payloads', () => {
    const decoded = parseSendBitcoinPipeQr(extensionPipe);
    expect(decoded?.toAddress).toBe(
      'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
    );
    expect(isExtensionSendHandoffPipe(decoded!)).toBe(true);
  });
});
