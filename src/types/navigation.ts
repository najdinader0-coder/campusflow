export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

export type AppTabParamList = {
  Home: undefined;
  Orders: undefined;
  Wallet: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  Tabs: undefined;
  Store: { storeId: string };
  Product: { productId: string };
  Printing: { preset?: 'black-white' | 'color' | 'binding' } | undefined;
  Cart: undefined;
  Checkout: undefined;
  Tracking: { orderId: string };
};
