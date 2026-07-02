export interface SalesData {
  id: string;
  storeId: string;
  year: string;
  week: string; // e.g., 'W1', 'W2'
  category: string;
  grossSales: number;
  discount: number;
  returnAmount: number;
  targetSales: number;
  quantitySold: number;
  stockRemaining: number;
}

export interface StoreData {
  storeId: string;
  storeName: string;
  region: string;
  city: string;
  storeFormat: string;
}

export interface JoinedData extends SalesData, StoreData {
  netSales: number;
}

export interface FilterState {
  year: string[];
  week: string[];
  region: string[];
  store: string[];
  city: string[];
  storeFormat: string[];
  category: string[];
}
