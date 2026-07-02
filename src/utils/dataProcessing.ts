import { SalesData, StoreData, JoinedData, FilterState } from '../types';

export const joinData = (sales: SalesData[], stores: StoreData[]): JoinedData[] => {
  const storeMap = new Map<string, StoreData>();
  stores.forEach((s) => storeMap.set(s.storeId, s));

  return sales.map((sale) => {
    const store = storeMap.get(sale.storeId) || {
      storeId: sale.storeId,
      storeName: `Unknown (${sale.storeId})`,
      region: 'Unknown',
      city: 'Unknown',
      storeFormat: 'Unknown',
    };

    return {
      ...sale,
      ...store,
      netSales: sale.grossSales - sale.discount - sale.returnAmount,
    };
  });
};

export const applyFilters = (data: JoinedData[], filters: FilterState): JoinedData[] => {
  return data.filter((row) => {
    if (filters.year?.length > 0 && !filters.year.includes(row.year)) return false;
    if (filters.week?.length > 0 && !filters.week.includes(row.week)) return false;
    if (filters.region?.length > 0 && !filters.region.includes(row.region)) return false;
    if (filters.store?.length > 0 && !filters.store.includes(row.storeName)) return false;
    if (filters.city?.length > 0 && !filters.city.includes(row.city)) return false;
    if (filters.storeFormat?.length > 0 && !filters.storeFormat.includes(row.storeFormat)) return false;
    if (filters.category?.length > 0 && !filters.category.includes(row.category)) return false;
    return true;
  });
};

export const calculateKPIs = (data: JoinedData[]) => {
  let netSales = 0;
  let targetSales = 0;
  let grossSales = 0;
  let returnAmount = 0;
  let discountAmount = 0;
  let transactionsCount = data.length; // Approximating transactions by row count for now if data is aggregated

  data.forEach((row) => {
    netSales += row.netSales;
    targetSales += row.targetSales;
    grossSales += row.grossSales;
    returnAmount += row.returnAmount;
    discountAmount += row.discount;
  });

  const targetAchievement = targetSales > 0 ? (netSales / targetSales) * 100 : 0;
  const averageTransactionValue = transactionsCount > 0 ? netSales / transactionsCount : 0;
  const returnRate = netSales > 0 ? (returnAmount / netSales) * 100 : 0;
  const discountRate = grossSales > 0 ? (discountAmount / grossSales) * 100 : 0;

  return {
    netSales,
    targetAchievement,
    averageTransactionValue,
    returnRate,
    discountRate,
  };
};

export const generateInsights = (data: JoinedData[]) => {
  if (data.length === 0) return null;

  // Best/Worst Regions
  const regionSales: Record<string, number> = {};
  data.forEach((r) => {
    regionSales[r.region] = (regionSales[r.region] || 0) + r.netSales;
  });
  const sortedRegions = Object.entries(regionSales).sort((a, b) => b[1] - a[1]);
  const bestRegion = sortedRegions.length > 0 ? sortedRegions[0][0] : 'N/A';
  const worstRegion = sortedRegions.length > 0 ? sortedRegions[sortedRegions.length - 1][0] : 'N/A';

  // Stores missing target
  const storePerformance: Record<string, { net: number; target: number }> = {};
  data.forEach((r) => {
    if (!storePerformance[r.storeName]) storePerformance[r.storeName] = { net: 0, target: 0 };
    storePerformance[r.storeName].net += r.netSales;
    storePerformance[r.storeName].target += r.targetSales;
  });
  const missingTargetStores = Object.entries(storePerformance)
    .filter(([_, perf]) => perf.net < perf.target)
    .map(([name]) => name);

  // High return categories
  const categoryReturns: Record<string, { returns: number; net: number }> = {};
  data.forEach((r) => {
    if (!categoryReturns[r.category]) categoryReturns[r.category] = { returns: 0, net: 0 };
    categoryReturns[r.category].returns += r.returnAmount;
    categoryReturns[r.category].net += r.netSales;
  });
  const highReturnCategories = Object.entries(categoryReturns)
    .map(([cat, stats]) => ({ cat, rate: stats.net > 0 ? (stats.returns / stats.net) * 100 : 0 }))
    .filter((c) => c.rate > 5) // threshold of 5%
    .sort((a, b) => b.rate - a.rate)
    .map((c) => c.cat);

  return {
    bestRegion,
    worstRegion,
    missingTargetStoresCount: missingTargetStores.length,
    highReturnCategories,
  };
};
