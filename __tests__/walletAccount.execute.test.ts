import { CallData, cairo } from '../src';
import { WalletAccount } from '../src/wallet/account';
import { WalletAccountV5 } from '../src/wallet/accountV5';
import { WalletAccountV6 } from '../src/wallet/accountV6';

/**
 * `execute()` takes Starknet.js calls, whose calldata can be uncompiled. The wallet-api spec wants
 * an array of hex felts, so the calls have to be converted before they reach the wallet.
 */
const nodeUrl = 'http://127.0.0.1:5050';
const createRequest = () => jest.fn(async (_message: any) => ({ transaction_hash: '0x1' }));

const createStandardWallet = (request: jest.Mock) => ({
  features: {
    'starknet:walletApi': { request },
    'standard:events': { on: () => () => {} },
  },
});

const wallets: [string, (request: jest.Mock) => WalletAccount | WalletAccountV5][] = [
  [
    'WalletAccount',
    (request) =>
      new WalletAccount({
        provider: { nodeUrl },
        address: '0x111',
        walletProvider: { request, on: () => {} } as any,
      }),
  ],
  [
    'WalletAccountV5',
    (request) =>
      new WalletAccountV5({
        provider: { nodeUrl },
        address: '0x111',
        walletProvider: createStandardWallet(request) as any,
      }),
  ],
  [
    'WalletAccountV6',
    (request) =>
      new WalletAccountV6({
        provider: { nodeUrl },
        address: '0x111',
        walletProvider: createStandardWallet(request) as any,
      }),
  ],
];

describe.each(wallets)('%s execute', (_name, createWallet) => {
  const call = { contractAddress: '0x123', entrypoint: 'transfer' };

  test.each([
    ['an object', { to: '0x456', amount: cairo.uint256(10) }],
    ['an array of parameters', ['0x456', cairo.uint256(10)]],
    ['a compiled calldata', CallData.compile({ to: '0x456', amount: cairo.uint256(10) })],
  ])('sends %s as hex felts', async (_calldataName, calldata) => {
    const request = createRequest();

    const result = await createWallet(request).execute({ ...call, calldata });

    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0]).toEqual({
      type: 'wallet_addInvokeTransaction',
      params: {
        calls: [
          {
            contract_address: '0x123',
            entry_point: 'transfer',
            calldata: ['0x456', '0xa', '0x0'],
          },
        ],
      },
    });
    expect(result).toEqual({ transaction_hash: '0x1' });
  });

  test('accepts several calls, and a call without calldata', async () => {
    const request = createRequest();

    await createWallet(request).execute([call, { ...call, calldata: [1, 2n] }]);

    expect(request.mock.calls[0][0].params.calls).toEqual([
      { contract_address: '0x123', entry_point: 'transfer', calldata: [] },
      { contract_address: '0x123', entry_point: 'transfer', calldata: ['0x1', '0x2'] },
    ]);
  });
});
