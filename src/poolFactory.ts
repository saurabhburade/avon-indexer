/*
 * PoolFactory contract event handlers
 */
import { BigDecimal, PoolFactory, Token } from "generated";
import { ONE_BI, ZERO_BD, ZERO_BI } from "./utils/constants";
import {
  getOrderbookAddressForPool,
  getPoolsCompleteData,
  getTokenDetails,
} from "./utils/contractHelpers";
import { handlePoolDataCreation } from "./entities/poolData";

// Reference: orderbook-subgraph/src/poolFactory.ts
PoolFactory.PoolCreated.contractRegister(({ event, context }) => {
  context.addPool(event.params.pool);
});

// Reference: orderbook-subgraph/src/poolFactory.ts
PoolFactory.PoolCreated.handler(async ({ event, context }) => {
  // TODO: Implement business logic from subgraph
  // Reference: orderbook-subgraph/src/poolFactory.ts - handlePoolCreated

  let poolFactoryRes = await context.PoolFactory.get(ONE_BI.toString());
  let poolFactory = poolFactoryRes ? { ...poolFactoryRes } : undefined;
  let entity = await context.PoolCreated.get(event.params.pool);

  if (!entity) {
    if (!poolFactory) {
      poolFactory = {
        id: ONE_BI.toString(),
        timestamp: BigInt(event.block.timestamp),
        lastUpdate: BigInt(event.block.timestamp),
        totalPools: ZERO_BI,
        totalWhitelistedPools: ZERO_BI,
      };
    }

    poolFactory.lastUpdate = BigInt(event.block.timestamp);
    poolFactory.totalPools = poolFactory.totalPools + ONE_BI;
    context.PoolFactory.set(poolFactory);
    const poolAddress = event.params.pool;

    const poolCompleteDataRaw = await getPoolsCompleteData([poolAddress]);
    const poolCompleteData = poolCompleteDataRaw[0];

    let orderbookRes = await getOrderbookAddressForPool(poolAddress);

    if (poolCompleteData) {
      const oraclePrices = poolCompleteData;
      let loantokenRes = await context.Token.get(event.params.loanToken);
      let loantoken = loantokenRes ? { ...loantokenRes } : undefined;
      if (!loantoken) {
        const tokenBasicDetails = await getTokenDetails([
          event.params.loanToken,
        ]);
        if (tokenBasicDetails) {
          loantoken = {
            id: event.params!.loanToken,

            address: event.params!.loanToken,
            blockNumber: BigInt(event.block.number),
            blockTimestamp: BigInt(event.block.timestamp),
            decimals: BigInt(tokenBasicDetails[0].decimals),
            name: tokenBasicDetails[0].name,
            rate: ZERO_BD.toNumber(),
            symbol: tokenBasicDetails[0].symbol,
            transactionHash: event.transaction.hash,
            updatedAt: BigInt(event.block.timestamp),
          };

          if (oraclePrices.loanPrice) {
            loantoken.rate = BigDecimal(oraclePrices.loanPrice.toString())
              .div(10 ** 8)
              .toNumber();
          }

          loantoken.updatedAt = BigInt(event.block.timestamp);
          loantoken.blockNumber = BigInt(event.block.number);
          loantoken.blockTimestamp = BigInt(event.block.timestamp);
          loantoken.transactionHash = event.transaction.hash;
          context.Token.set(loantoken);
        }
      } else {
        if (oraclePrices.loanPrice) {
          loantoken.rate = BigDecimal(oraclePrices.loanPrice.toString())
            .div(10 ** 8)
            .toNumber();
        }
        loantoken.updatedAt = BigInt(event.block.timestamp);

        loantoken.blockNumber = BigInt(event.block.number);
        loantoken.blockTimestamp = BigInt(event.block.timestamp);

        loantoken.transactionHash = event.transaction.hash;
        context.Token.set(loantoken);
      }
      let collateralTokenRes = await context.Token.get(
        event.params.collateralToken
      );
      let collateralToken = loantokenRes
        ? { ...collateralTokenRes }
        : undefined;
      if (!collateralToken) {
        const tokenBasicDetails = await getTokenDetails([
          event.params!.collateralToken,
        ]);

        if (tokenBasicDetails) {
          collateralToken = {
            id: event.params.collateralToken,
            address: event.params!.collateralToken!,
            blockNumber: BigInt(event.block.number),
            blockTimestamp: BigInt(event.block.timestamp),
            decimals: BigInt(tokenBasicDetails[0].decimals),
            name: tokenBasicDetails[0].name,
            rate: ZERO_BD.toNumber(),
            symbol: tokenBasicDetails[0].symbol,
            transactionHash: event.transaction.hash,
            updatedAt: BigInt(event.block.timestamp),
          } as Token;

          if (oraclePrices.collateralPrice) {
            collateralToken.rate = BigDecimal(
              oraclePrices.collateralPrice.toString()
            )
              .div(10 ** 8)
              .toNumber();
          }

          collateralToken.updatedAt = BigInt(event.block.timestamp);
          collateralToken.blockNumber = BigInt(event.block.number);
          collateralToken.blockTimestamp = BigInt(event.block.timestamp);
          collateralToken.transactionHash = event.transaction.hash;

          context.Token.set(collateralToken as Token);
        }
      } else {
        if (!oraclePrices.collateralPrice) {
          collateralToken.rate = BigDecimal(
            oraclePrices.collateralPrice.toString()
          )
            .div(10 ** 8)
            .toNumber();
        }
        collateralToken.updatedAt = BigInt(event.block.timestamp);
        collateralToken.blockNumber = BigInt(event.block.number);
        collateralToken.blockTimestamp = BigInt(event.block.timestamp);
        collateralToken.transactionHash = event.transaction.hash;
        context.Token.set(collateralToken as Token);
      }
      context.log.info(`New Pool Created: ${event.params.pool.toString()}`);
      entity = {
        id: event.params.pool,
        poolAddress: event.params.pool,
        blockNumber: BigInt(event.block.number),
        blockTimestamp: BigInt(event.block.timestamp),
        transactionHash: event.transaction.hash,
        orderbookID: orderbookRes,
        params_collateralToken: event.params.collateralToken,
        params_irm: poolCompleteData.config.irm,
        params_lltv: poolCompleteData.config.lltv,
        params_loanToken: event.params.loanToken,
        params_oracle: poolCompleteData.config.oracle,
      };
      context.PoolCreated.set(entity);

      await handlePoolDataCreation(
        context,
        event,
        poolCompleteData,
        orderbookRes,
        loantoken,
        collateralToken as Token
      );
    }
  }
});
