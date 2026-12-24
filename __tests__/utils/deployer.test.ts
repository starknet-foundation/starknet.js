import { CallData, Deployer } from '../../src';

describe('Deployer.buildDeployerCall', () => {
  const deployer = new Deployer();
  const accountAddress = '0x64b48806902a367c8598f4f95c305e8c1a1acba5f082d294a43793113115691';
  const classHash = '0x540d7f5ec7ecf317e68d48564934cb99259781b1ee3cedbbc37ec5337f8e688';

  test.each([
    { unique: true, address: '0x60a7564b0032809bcb9509150029b61bfa0bcb8b2dac20f0bae0fefff6bed0c' },
    { unique: false, address: '0x5a73ff8cd32c343a426b6cc24de01eb6713f76ae5aa919dfaa9446d7f3efd3a' },
  ])(
    'should give the same address for a decimal and a hex salt, unique: $unique',
    ({ unique, address }) => {
      const [fromHex, fromDecimal] = ['0x4d2', '1234'].map((salt) =>
        deployer.buildDeployerCall({ classHash, salt, unique }, accountAddress)
      );

      // the UDC receives the same salt in both cases, so it deploys at the same address
      expect(CallData.toHex(fromDecimal.calls[0].calldata)).toEqual(
        CallData.toHex(fromHex.calls[0].calldata)
      );
      expect(fromHex.addresses).toEqual([address]);
      expect(fromDecimal.addresses).toEqual([address]);
    }
  );

  test('should accept a full-size decimal salt', () => {
    const salt = 2n ** 251n;
    const [fromHex, fromDecimal] = [`0x${salt.toString(16)}`, salt.toString()].map(
      (it) => deployer.buildDeployerCall({ classHash, salt: it }, accountAddress).addresses
    );
    expect(fromDecimal).toEqual(fromHex);
  });
});
