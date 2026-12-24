import { RPCResponseParser } from '../../src';

// The abi of a small Cairo 1 contract.
const abi = [
  { type: 'function', name: 'increment', inputs: [], outputs: [], state_mutability: 'external' },
];

// A Cairo 1 class as a node returns it: its abi is text.
const sierraClassWithAbiText = (abiText: string): any => ({
  sierra_program: ['0x1', '0x7', '0x0', '0x2', '0xf', '0x0'],
  contract_class_version: '0.1.0',
  entry_points_by_type: { CONSTRUCTOR: [], EXTERNAL: [], L1_HANDLER: [] },
  abi: abiText,
});

describe('parseContractClassResponse', () => {
  test('should decode an abi written as text', () => {
    const response = new RPCResponseParser().parseContractClassResponse(
      sierraClassWithAbiText(JSON.stringify(abi))
    );
    expect(response.abi).toEqual(abi);
  });

  test('should decode an abi encoded as text twice', () => {
    // some classes on Mainnet were declared like this
    const response = new RPCResponseParser().parseContractClassResponse(
      sierraClassWithAbiText(JSON.stringify(JSON.stringify(abi)))
    );
    expect(response.abi).toEqual(abi);
  });

  test('should decode an abi encoded as text three times', () => {
    // some classes on Mainnet were declared like this
    const response = new RPCResponseParser().parseContractClassResponse(
      sierraClassWithAbiText(JSON.stringify(JSON.stringify(JSON.stringify(abi))))
    );
    expect(response.abi).toEqual(abi);
  });

  // Cairo 0 specific: when Cairo 0 support is dropped, keep this test only if Starknet still
  // holds Cairo 0 contracts; otherwise remove it.
  test('should keep an abi that is already a list', () => {
    // a Cairo 0 class: the node returns its abi as a list
    const cairo0Abi = [{ type: 'function', name: 'increment', inputs: [], outputs: [] }];
    const cairo0Class: any = {
      program: 'H4sIAAAAAAAAA6tWSs7PS8tMVbJSUEpKLCnNS1HSUcrMSy0uScxNBQAAAP//',
      entry_points_by_type: { CONSTRUCTOR: [], EXTERNAL: [], L1_HANDLER: [] },
      abi: cairo0Abi,
    };
    const response = new RPCResponseParser().parseContractClassResponse(cairo0Class);
    expect(response.abi).toEqual(cairo0Abi);
  });
});
