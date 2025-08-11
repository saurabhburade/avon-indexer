// Pool data entity handlers

import {
  BigDecimal,
  HandlerContext,
  PoolFactory_PoolCreated_event,
  Token,
} from "generated";
import { PoolCompleteData } from "../utils/contractHelpers";
import { ONE_BD, ONE_BI, ZERO_BD, ZERO_BI, ZERO_BN } from "../utils/constants";

export async function handlePoolDataCreation(
  context: HandlerContext,
  event: PoolFactory_PoolCreated_event,
  poolCompleteData: PoolCompleteData,
  orderbookRes: string,
  loanToken: Token | undefined,
  collateralToken: Token | undefined
) {
  const poolAddress = event.params.pool;

  let poolDataObjectRes = await context.PoolDataEntity.get(poolAddress);
  let poolDataObject = poolDataObjectRes ? { ...poolDataObjectRes } : undefined;
  let poolFactory = await context.PoolFactory.get(ONE_BI.toString());
  if (poolCompleteData) {
    const poolData = poolCompleteData.poolData;
    const poolConfig = poolCompleteData.config;
    const ir = poolCompleteData?.interestRate || ZERO_BN;
    const supplyAPY = poolCompleteData?.apy || ZERO_BN;
    const ltv = poolCompleteData.config.lltv || ZERO_BN;
    const totalSupplyAssets = poolData.totalSupplyAssets || ZERO_BN;
    const totalSupplyShares = poolData.totalSupplyShares || ZERO_BN;
    const totalBorrowAssets = poolData.totalBorrowAssets || ZERO_BN;
    const totalBorrowShares = poolData.totalBorrowShares || ZERO_BN;
    const lastUpdate = poolData.lastUpdate || ZERO_BN;
    const fee = ZERO_BI;

    let assetsMultiplier = ZERO_BD;
    let borrowMultiplier = ZERO_BD;

    if (poolDataObject?.loanToken_id) {
      const loanToken = await context.Token.get(poolDataObject.loanToken_id);
      if (loanToken) {
        assetsMultiplier = BigDecimal(totalSupplyAssets.toString())
          .plus(ONE_BD)
          .div(BigDecimal(totalSupplyShares?.toString()).plus(ONE_BD));

        borrowMultiplier =
          BigDecimal(totalBorrowAssets.toString()).gt(
            Number(ZERO_BI?.toString())
          ) &&
          BigDecimal(totalBorrowShares?.toString()).gt(
            Number(ZERO_BI?.toString())
          )
            ? BigDecimal(totalBorrowAssets?.toString()).div(
                BigDecimal(totalBorrowShares?.toString()).plus(ONE_BD)
              )
            : ZERO_BD;
      }
    }

    const utilization =
      BigDecimal(totalBorrowAssets.toString()).gt(Number(ZERO_BI)) &&
      BigDecimal(totalSupplyAssets?.toString()).gt(Number(ZERO_BI))
        ? BigDecimal(totalBorrowAssets?.toString())
            .div(Number(totalSupplyAssets?.toString()))
            .times(100)
            ?.toNumber()
        : ZERO_BD;
    if (!poolDataObject) {
      poolDataObject = {
        id: poolAddress,
        totalDepositsVolume: ZERO_BI,
        totalWithdrawalsVolume: ZERO_BI,
        totalBorrowVolume: ZERO_BI,
        totalRepayVolume: ZERO_BI,
        totalSupplyAssets: ZERO_BI,
        totalSupplyShares: ZERO_BI,
        totalBorrowAssets: ZERO_BI,
        totalBorrowShares: ZERO_BI,
        timestamp: ZERO_BI,
        lastUpdate: ZERO_BI,
        fee: ZERO_BI,
        utilization: ZERO_BD.toNumber(),
        ir: ZERO_BI,
        depositApy: ZERO_BI,
        ltv: ZERO_BI,
        convertToAssetsMultiplier: ZERO_BD.toNumber(),
        convertBorrowAssetsMultiplier: ZERO_BD.toNumber(),
        oracle: poolConfig.oracle ?? "",
        poolFactory_id: poolFactory?.id ?? "",

        loanToken_id: loanToken?.id ?? "",
        collateralToken_id: collateralToken?.id ?? "",
        isWhitelisted: false,
        orderbook_id: orderbookRes ?? "",
      };
      poolDataObject.totalDepositsVolume = ZERO_BI;
      poolDataObject.totalWithdrawalsVolume = ZERO_BI;
      poolDataObject.totalBorrowVolume = ZERO_BI;
      poolDataObject.totalRepayVolume = ZERO_BI;

      poolDataObject.timestamp = BigInt(event.block.timestamp);
      if (!orderbookRes) {
        poolDataObject.orderbook_id = orderbookRes;
      }
      if (poolFactory) {
        poolDataObject.poolFactory_id = poolFactory.id;
      }
      if (loanToken?.id) {
        poolDataObject.loanToken_id = loanToken.id;
      }

      if (collateralToken?.id) {
        poolDataObject.collateralToken_id = collateralToken.id;
      }
      poolDataObject.oracle = poolConfig.oracle;
    }

    poolDataObject.totalSupplyAssets = BigInt(totalSupplyAssets.toString());
    poolDataObject.totalSupplyShares = BigInt(Number(totalSupplyShares));
    poolDataObject.totalBorrowAssets = BigInt(Number(totalBorrowAssets));
    poolDataObject.totalBorrowShares = BigInt(Number(totalBorrowShares));
    poolDataObject.lastUpdate = BigInt(Number(lastUpdate));
    poolDataObject.fee = fee;
    poolDataObject.utilization = BigDecimal(utilization).toNumber();
    poolDataObject.ir = BigInt(Number(ir));
    poolDataObject.depositApy = BigInt(Number(supplyAPY));
    poolDataObject.ltv = BigInt(Number(ltv));

    poolDataObject.convertToAssetsMultiplier = assetsMultiplier.toNumber();
    poolDataObject.convertBorrowAssetsMultiplier = borrowMultiplier.toNumber();
    context.PoolDataEntity.set(poolDataObject);

    // await handlePoolHourData(
    //   poolDataObject,
    //   ZERO_BI,
    //   ZERO_BI,
    //   ZERO_BI,
    //   ZERO_BI
    // );
    // await handlePoolDayData(poolDataObject, ZERO_BI, ZERO_BI, ZERO_BI, ZERO_BI);
  } else {
    context.log.info("CALL REVERT :: PoolCreatedEvent");
  }
}
