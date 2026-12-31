import { RpcProvider } from '../../src';

// These tests need no node: getBlockNumber is replaced. Its first answer is the block at the time
// of the call, and each following one is a try.
const providerAtBlocks = (retries: number, ...blocks: number[]): RpcProvider => {
  const provider = new RpcProvider({ nodeUrl: 'http://127.0.0.1:1', retries });
  const spy = jest.spyOn(provider, 'getBlockNumber');
  blocks.forEach((block) => spy.mockResolvedValueOnce(block));
  return provider;
};

describe('waitForBlock', () => {
  test('block found on the last try', async () => {
    await expect(providerAtBlocks(2, 9, 9, 10).waitForBlock(10, 1)).resolves.toBeUndefined();
  });

  test('block found on the only try', async () => {
    await expect(providerAtBlocks(1, 9, 10).waitForBlock(10, 1)).resolves.toBeUndefined();
  });

  test('block not found: time-out after the last try', async () => {
    const provider = providerAtBlocks(2, 9, 9, 9);

    await expect(provider.waitForBlock(10, 1)).rejects.toThrow('timed-out after 2 tries');
    expect(provider.getBlockNumber).toHaveBeenCalledTimes(3);
  });
});
