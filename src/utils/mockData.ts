import { SalesData, StoreData, JoinedData } from '../types';

export const generateMockData = () => {
  const regions = ['North', 'South', 'East', 'West', 'Central'];
  const cities: Record<string, string[]> = {
    North: ['New York', 'Boston'],
    South: ['Atlanta', 'Miami'],
    East: ['Philadelphia', 'Washington'],
    West: ['Los Angeles', 'Seattle'],
    Central: ['Chicago', 'Dallas'],
  };
  const formats = ['Supercenter', 'Express', 'Outlet'];
  const categories = ['Electronics', 'Apparel', 'Grocery', 'Home', 'Toys'];
  const weeks = ['W1', 'W2', 'W3', 'W4'];

  const stores: StoreData[] = [];
  for (let i = 1; i <= 20; i++) {
    const region = regions[i % regions.length];
    const cityList = cities[region];
    const city = cityList[i % cityList.length];
    const format = formats[i % formats.length];
    stores.push({
      storeId: `S${i.toString().padStart(3, '0')}`,
      storeName: `Store ${city} ${i}`,
      region,
      city,
      storeFormat: format,
    });
  }

  const sales: SalesData[] = [];
  let idCounter = 1;
  stores.forEach((store) => {
    weeks.forEach((week) => {
      categories.forEach((category) => {
        // Randomize data
        const baseSales = Math.random() * 10000 + 2000;
        const discount = baseSales * (Math.random() * 0.15); // up to 15% discount
        const returnAmount = baseSales * (Math.random() * 0.08); // up to 8% returns
        const targetSales = baseSales * (Math.random() * 0.4 + 0.8); // 80% to 120% of actual
        const quantitySold = Math.floor(Math.random() * 100) + 10;
        const stockRemaining = Math.floor(Math.random() * 50);

        sales.push({
          id: `TXN${idCounter++}`,
          storeId: store.storeId,
          year: '2023',
          week,
          category,
          grossSales: baseSales,
          discount,
          returnAmount,
          targetSales,
          quantitySold,
          stockRemaining,
        });
      });
    });
  });

  return { stores, sales };
};
