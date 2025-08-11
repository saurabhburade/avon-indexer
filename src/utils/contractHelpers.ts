import { createPublicClient, http, parseAbi } from "viem";
import dotenv from "dotenv";
import MulticallBatchABI from "../../abis/ERC20Fetcher.json";
import { MULTICALL_ERC20 } from "./constants";

// Load environment variables
dotenv.config();

export interface TokenMetadata {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: bigint;
}
export interface PoolData {
  totalSupplyAssets: bigint;
  totalSupplyShares: bigint;
  totalBorrowAssets: bigint;
  totalBorrowShares: bigint;
  lastUpdate: bigint;
}

export interface PoolConfig {
  loanToken: string;
  collateralToken: string;
  oracle: string;
  irm: string;
  lltv: bigint; // uint64 is represented as bigint in TypeScript for precision
}

export interface PoolCompleteData {
  pool: string;
  poolData: PoolData;
  config: PoolConfig;
  interestRate: bigint;
  ltv: bigint;
  apy: bigint;
  collateralPrice: bigint; // int256 still represented as bigint
  loanPrice: bigint;
}

export interface TokenDetails {
  token: string;
  symbol: string;
  name: string;
  decimals: number; // uint8 can safely be a number in TypeScript
}

// The complete output type
export type TokenDetailsArray = TokenDetails[];
// The complete output type
export type PoolCompleteDataArray = PoolCompleteData[];

const ERC20_ABI = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
]);
const POOL_ABI = parseAbi(["function getOrderbook() view returns (address)"]);

// Create a public client for reading contract state
// Using MegaETH testnet (network ID 6342)
const publicClient = createPublicClient({
  chain: {
    id: 6342,
    name: "MegaETH Testnet",
    network: "megaeth-testnet",
    nativeCurrency: {
      decimals: 18,
      name: "MegaETH",
      symbol: "METH",
    },
    rpcUrls: {
      default: {
        http: [process.env.RPC_URL || "https://rpc.ankr.com/megaeth_testnet"],
      },
      public: {
        http: [process.env.RPC_URL || "https://rpc.ankr.com/megaeth_testnet"],
      },
    },
  },
  transport: http(process.env.RPC_URL),
});

/**
 * Fetch ERC20 token metadata using Viem RPC calls
 * @param tokenAddress The token contract address (can be vault or token)
 * @returns Promise<TokenMetadata> Token metadata
 */
export async function getTokenMetadata(
  tokenAddress: string
): Promise<TokenMetadata> {
  try {
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: "name",
      }),
      publicClient.readContract({
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: "symbol",
      }),
      publicClient.readContract({
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: "decimals",
      }),
      publicClient.readContract({
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: "totalSupply",
      }),
    ]);

    return {
      name,
      symbol,
      decimals: Number(decimals),
      totalSupply,
    };
  } catch (error) {
    console.error(`Error fetching token metadata for ${tokenAddress}:`, error);
    throw error;
  }
}
/**
 * Fetch orderbook address of a pool
 * @param poolAddress the pool Address
 * @returns Promise<string> orderbook address
 */
export async function getOrderbookAddressForPool(
  poolAddress: string
): Promise<string> {
  try {
    const orderbook = await publicClient.readContract({
      address: poolAddress as `0x${string}`,
      abi: POOL_ABI,
      functionName: "getOrderbook",
    });

    return orderbook;
  } catch (error) {
    console.error(`Error fetching orderbook for ${poolAddress}:`, error);
    throw error;
  }
}

/**
 * Fetch complete token details using multicall
 * @param tokenAddresses the addresses of tokens
 * @returns Promise<TokenDetailsArray> complete token datas array
 */
export async function getTokenDetails(
  tokenAddresses: string[]
): Promise<TokenDetailsArray> {
  try {
    const res = await publicClient.readContract({
      address: MULTICALL_ERC20 as `0x${string}`,
      abi: MulticallBatchABI,
      args: [tokenAddresses],
      functionName: "getTokenDetails",
    });

    return res as TokenDetailsArray;
  } catch (error) {
    console.error(`Error fetching getTokenDetails`, error);
    throw error;
  }
}
/**
 * Fetch complete pool details using multicall
 * @param poolAddresses the addresses of pools
 * @returns Promise<PoolCompleteDataArray> complete pools datas array
 */
export async function getPoolsCompleteData(
  poolAddresses: string[]
): Promise<PoolCompleteDataArray> {
  try {
    const res = await publicClient.readContract({
      address: MULTICALL_ERC20 as `0x${string}`,
      abi: MulticallBatchABI,
      args: [poolAddresses],
      functionName: "getPoolsCompleteData",
    });

    return res as PoolCompleteDataArray;
  } catch (error) {
    console.error(`Error fetching getPoolsCompleteData`, error);
    throw error;
  }
}

/**
 * Batch fetch token metadata for multiple tokens
 * @param tokenAddresses Array of token addresses
 * @returns Promise<TokenMetadata[]> Array of token metadata
 */
export async function getBatchTokenMetadata(
  tokenAddresses: string[]
): Promise<TokenMetadata[]> {
  const promises = tokenAddresses.map((address) => getTokenMetadata(address));
  return Promise.all(promises);
}
