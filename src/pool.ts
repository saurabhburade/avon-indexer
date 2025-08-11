/*
 * Pool contract event handlers
 */
import {
  Pool,
  Approval,
  FlashLoan,
  Liquidate,
  Withdraw,
  Withdraw1,
  Borrow,
  Deposit,
  SupplyCollateral,
  Repay,
  WithdrawCollateral,
  AccrueInterest,
} from "generated";

// Reference: orderbook-subgraph/src/pool.ts
Pool.AccrueInterest.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleAccrueInterest
  let entity: AccrueInterest = {
    id: event.transaction.hash.concat(event.logIndex.toString()),
    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    poolID: event.srcAddress,
    prevBorrowRate: event.params.prevBorrowRate,
    interest: event.params.interest,
    feeShares: event.params.feeShares,
    transactionHash: event.transaction.hash,
  };
  context.AccrueInterest.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts - handleApproval
Pool.Approval.handler(async ({ event, context }) => {
  const entity: Approval = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,
    owner: event.params.owner,
    spender: event.params.spender,
    value: event.params.value,
    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };

  context.Approval.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts
Pool.Borrow.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleBorrow

  context.log.info(`BORROW EVENT`);
  let entity: Borrow = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,
    poolID: event.srcAddress,
    caller: event.params.caller,
    onBehalf: event.params.onBehalf,
    receiver: event.params.receiver,

    assets: event.params.assets,
    shares: event.params.shares,

    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };

  // const poolData = await PoolDataEntity.get(event.address);
  // if (poolData && poolData.isWhitelisted) {
  //   await handlePoolDataBorrow(event);
  // }

  context.Borrow.set(entity);
  context.log.info(`BORROW SAVE`);
});

// Reference: orderbook-subgraph/src/pool.ts
Pool.Deposit.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleDeposit

  let entity: Deposit = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,
    poolID: event.srcAddress,
    caller: event.params?.owner,
    isVault: false,
    assets: event.params.assets,
    shares: event.params.shares,

    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };
  context.Deposit.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts
Pool.DepositCollateral.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleDepositCollateral

  let entity: SupplyCollateral = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,

    poolID: event.srcAddress,
    caller: event.params?.caller,
    onBehalf: event.params?.onBehalf,

    assets: event.params.assets,

    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };

  context.SupplyCollateral.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts - handleFlashLoan
Pool.FlashLoan.handler(async ({ event, context }) => {
  const entity: FlashLoan = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,
    caller: event.params.caller,
    token: event.params.token,
    assets: event.params.assets,
    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };

  context.FlashLoan.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts - handleLiquidate
Pool.Liquidate.handler(async ({ event, context }) => {
  const entity: Liquidate = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,
    poolID: event.srcAddress,
    caller: event.params.caller,
    borrower: event.params.borrower,
    repaidAssets: event.params.repaidAssets,
    repaidShares: event.params.repaidShares,
    seizedAssets: event.params.seizedAssets,
    badDebtAssets: event.params.badDebtAssets,
    badDebtShares: event.params.badDebtShares,
    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };

  context.Liquidate.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts
Pool.Repay.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleRepay

  let entity: Repay = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,

    poolID: event.srcAddress,
    caller: event.params?.caller,
    onBehalf: event.params?.onBehalf,

    assets: event.params.assets,
    shares: event.params.shares,

    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };

  context.Repay.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts
Pool.Transfer.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleTransfer
});

// Reference: orderbook-subgraph/src/pool.ts - handleWithdrawPool (new Withdraw event with poolAddress)
Pool.WithdrawPool.handler(async ({ event, context }) => {
  let entity: Withdraw = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,

    poolID: event.srcAddress,

    caller: event.params.sender,
    receiver: event.params.receiver,

    assets: event.params.assets,
    shares: event.params.shares,

    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
    isVault: false,
  };

  context.Withdraw.set(entity);
});

// Reference: orderbook-subgraph/src/pool.ts
Pool.WithdrawCollateral.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/pool.ts - handleWithdrawCollateral

  let entity: WithdrawCollateral = {
    id: `${event.chainId}_${event.transaction.hash}_${event.logIndex}`,

    poolID: event.srcAddress,

    caller: event.params.caller,
    onBehalf: event.params.onBehalf,
    receiver: event.params.receiver,

    assets: event.params.assets,

    blockNumber: BigInt(event.block.number),
    blockTimestamp: BigInt(event.block.timestamp),
    transactionHash: event.transaction.hash,
  };
});
