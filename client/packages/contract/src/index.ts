import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CCXDVGAWSP7OJBXAO4VCHTWGSO3G23B2XZQQAF7FGYHO5S5XPNQB6BMS",
  }
} as const


export interface Bet {
  amount: i128;
  choice: boolean;
  id: u64;
  payout: i128;
  player: string;
  timestamp: u64;
  won: boolean;
}

export type DataKey = {tag: "Stats", values: readonly [string]} | {tag: "Bet", values: readonly [string, u32]} | {tag: "BetCount", values: readonly [string]} | {tag: "Balance", values: readonly [string, string]} | {tag: "TotalBets", values: void};


export interface PlayerStats {
  losses: u32;
  streak: u32;
  total_bets: u32;
  wins: u32;
}

export interface Client {
  /**
   * Construct and simulate a flip transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  flip: ({player, token, amount, choice}: {player: string, token: string, amount: i128, choice: boolean}, options?: MethodOptions) => Promise<AssembledTransaction<Bet>>

  /**
   * Construct and simulate a deposit transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  deposit: ({from, token, amount}: {from: string, token: string, amount: i128}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_bet transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_bet: ({player, index}: {player: string, index: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Bet>>

  /**
   * Construct and simulate a withdraw transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  withdraw: ({to, token, amount}: {to: string, token: string, amount: i128}, options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_balance transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_balance: ({player, token}: {player: string, token: string}, options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a get_bet_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_bet_count: ({player}: {player: string}, options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a get_total_bets transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_total_bets: (options?: MethodOptions) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a get_player_stats transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_player_stats: ({player}: {player: string}, options?: MethodOptions) => Promise<AssembledTransaction<PlayerStats>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAQAAAAAAAAAAAAAAA0JldAAAAAAHAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAAAAAABmNob2ljZQAAAAAAAQAAAAAAAAACaWQAAAAAAAYAAAAAAAAABnBheW91dAAAAAAACwAAAAAAAAAGcGxheWVyAAAAAAATAAAAAAAAAAl0aW1lc3RhbXAAAAAAAAAGAAAAAAAAAAN3b24AAAAAAQ==",
        "AAAAAAAAAAAAAAAEZmxpcAAAAAQAAAAAAAAABnBsYXllcgAAAAAAEwAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAAAAAABmNob2ljZQAAAAAAAQAAAAEAAAfQAAAAA0JldAA=",
        "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAABQAAAAEAAAAAAAAABVN0YXRzAAAAAAAAAQAAABMAAAABAAAAAAAAAANCZXQAAAAAAgAAABMAAAAEAAAAAQAAAAAAAAAIQmV0Q291bnQAAAABAAAAEwAAAAEAAAAAAAAAB0JhbGFuY2UAAAAAAgAAABMAAAATAAAAAAAAAAAAAAAJVG90YWxCZXRzAAAA",
        "AAAAAAAAAAAAAAAHZGVwb3NpdAAAAAADAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAA",
        "AAAAAAAAAAAAAAAHZ2V0X2JldAAAAAACAAAAAAAAAAZwbGF5ZXIAAAAAABMAAAAAAAAABWluZGV4AAAAAAAABAAAAAEAAAfQAAAAA0JldAA=",
        "AAAAAAAAAAAAAAAId2l0aGRyYXcAAAADAAAAAAAAAAJ0bwAAAAAAEwAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAA",
        "AAAAAQAAAAAAAAAAAAAAC1BsYXllclN0YXRzAAAAAAQAAAAAAAAABmxvc3NlcwAAAAAABAAAAAAAAAAGc3RyZWFrAAAAAAAEAAAAAAAAAAp0b3RhbF9iZXRzAAAAAAAEAAAAAAAAAAR3aW5zAAAABA==",
        "AAAAAAAAAAAAAAALZ2V0X2JhbGFuY2UAAAAAAgAAAAAAAAAGcGxheWVyAAAAAAATAAAAAAAAAAV0b2tlbgAAAAAAABMAAAABAAAACw==",
        "AAAAAAAAAAAAAAANZ2V0X2JldF9jb3VudAAAAAAAAAEAAAAAAAAABnBsYXllcgAAAAAAEwAAAAEAAAAE",
        "AAAAAAAAAAAAAAAOZ2V0X3RvdGFsX2JldHMAAAAAAAAAAAABAAAABg==",
        "AAAAAAAAAAAAAAAQZ2V0X3BsYXllcl9zdGF0cwAAAAEAAAAAAAAABnBsYXllcgAAAAAAEwAAAAEAAAfQAAAAC1BsYXllclN0YXRzAA==" ]),
      options
    )
  }
  public readonly fromJSON = {
    flip: this.txFromJSON<Bet>,
        deposit: this.txFromJSON<null>,
        get_bet: this.txFromJSON<Bet>,
        withdraw: this.txFromJSON<null>,
        get_balance: this.txFromJSON<i128>,
        get_bet_count: this.txFromJSON<u32>,
        get_total_bets: this.txFromJSON<u64>,
        get_player_stats: this.txFromJSON<PlayerStats>
  }
}