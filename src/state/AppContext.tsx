import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addCartItem, cartSubtotal, emptyCart, updateCartQuantity, validateCart } from '../services/cart';
import { deductInventory, initialInventory, restoreInventory, stockForProduct } from '../services/inventory';
import { deliveryFeeFor } from '../services/money';
import {
  loadAppState,
  loadInventory,
  loadUserData,
  saveAppState,
  saveInventory,
  saveUserData,
} from '../services/storage';
import { advanceOrderStatuses } from '../services/orderStatus';
import { isSlotAvailable } from '../services/delivery';
import type {
  AppState,
  CartItem,
  DeliveryLocation,
  Order,
  PaymentMethod,
  SessionUser,
  UserData,
  Inventory,
} from '../types/models';
const defaultState: AppState = { hasSeenWelcome: false, user: null };
const defaultData = (): UserData => ({
  cart: emptyCart(),
  walletCents: 2450,
  transactions: [
    {
      id: 'welcome-credit',
      type: 'topup',
      amountCents: 2450,
      createdAt: '2026-01-01T09:00:00.000Z',
      note: 'Simulated welcome credit',
    },
  ],
  orders: [],
  locations: [],
});
type AppContextValue = AppState &
  UserData & {
    isHydrating: boolean;
    completeWelcome: () => Promise<void>;
    signIn: (user: SessionUser) => Promise<void>;
    signOut: () => Promise<void>;
    addItem: (item: CartItem) => Promise<void>;
    changeQuantity: (productId: string, quantity: number) => Promise<void>;
    clearCart: () => Promise<void>;
    addLocation: (location: Omit<DeliveryLocation, 'id'>) => Promise<void>;
    removeLocation: (id: string) => Promise<void>;
    topUp: (cents: number) => Promise<void>;
    placeOrder: (
      location: DeliveryLocation,
      slot: string,
      payment: PaymentMethod,
      deliveryDate: string,
    ) => Promise<Order>;
    cancelOrder: (id: string) => Promise<void>;
    rateOrder: (id: string, rating: number) => Promise<void>;
    reorder: (id: string) => Promise<void>;
    refreshOrders: () => Promise<void>;
    clockNow: Date;
    clockMode: 'real' | 'demo';
    setDemoClock: (value: string) => void;
    useRealClock: () => void;
    advanceDemoMinutes: (minutes: number) => void;
    inventory: Inventory;
    stockFor: (productId: string) => number;
    resetDemoInventory: () => Promise<void>;
  };
const AppContext = createContext<AppContextValue | undefined>(undefined);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [data, setData] = useState<UserData>(defaultData());
  const [inventory, setInventory] = useState<Inventory>(() => initialInventory());
  const [isHydrating, setIsHydrating] = useState(true);
  const [clockMode, setClockMode] = useState<'real' | 'demo'>('real');
  const [demoClock, setDemoClockState] = useState(new Date());
  const [realClock, setRealClock] = useState(() => new Date());
  const clockNow = clockMode === 'demo' ? demoClock : realClock;
  const dataRef = useRef(data);
  const placingOrderRef = useRef(false);
  const cancellingOrderIdsRef = useRef(new Set<string>());
  useEffect(() => {
    dataRef.current = data;
  }, [data]);
  useEffect(() => {
    const timer = setInterval(() => setRealClock(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    Promise.all([loadAppState(), loadInventory()])
      .then(async ([saved, savedInventory]) => {
        if (savedInventory) setInventory(savedInventory);
        else await saveInventory(initialInventory());
        if (saved) {
          setState(saved);
          if (saved.user) setData((await loadUserData(saved.user.id)) ?? defaultData());
        }
      })
      .finally(() => setIsHydrating(false));
  }, []);
  const persistData = useCallback(
    async (next: UserData) => {
      if (state.user) await saveUserData(state.user.id, next);
      setData(next);
    },
    [state.user],
  );
  const signIn = useCallback(async (user: SessionUser) => {
    const next = { hasSeenWelcome: true, user };
    setState(next);
    await saveAppState(next);
    const saved = await loadUserData(user.id);
    const userData = saved ?? defaultData();
    setData(userData);
    if (!saved) await saveUserData(user.id, userData);
  }, []);
  const signOut = useCallback(async () => {
    const next = { ...state, user: null };
    setState(next);
    setData(defaultData());
    await saveAppState(next);
  }, [state]);
  const refreshOrders = useCallback(async () => {
    const current = dataRef.current;
    const orders = advanceOrderStatuses(current.orders, clockNow);
    if (orders === current.orders) return;
    await persistData({ ...current, orders });
  }, [clockNow, persistData]);
  useEffect(() => {
    if (!isHydrating && state.user) void refreshOrders();
  }, [clockNow, isHydrating, refreshOrders, state.user]);
  const value = useMemo(
    () => ({
      ...state,
      ...data,
      isHydrating,
      completeWelcome: async () => {
        const next = { ...state, hasSeenWelcome: true };
        setState(next);
        await saveAppState(next);
      },
      signIn,
      signOut,
      addItem: async (item: CartItem) =>
        persistData({ ...data, cart: addCartItem(data.cart, item, inventory) }),
      changeQuantity: async (productId: string, quantity: number) =>
        persistData({ ...data, cart: updateCartQuantity(data.cart, productId, quantity, inventory) }),
      clearCart: async () => persistData({ ...data, cart: emptyCart() }),
      addLocation: async (location: Omit<DeliveryLocation, 'id'>) =>
        persistData({ ...data, locations: [...data.locations, { ...location, id: `loc-${Date.now()}` }] }),
      removeLocation: async (id: string) =>
        persistData({ ...data, locations: data.locations.filter((location) => location.id !== id) }),
      topUp: async (cents: number) => {
        if (cents <= 0) throw new Error('Enter a top-up amount.');
        await persistData({
          ...data,
          walletCents: data.walletCents + cents,
          transactions: [
            {
              id: `topup-${Date.now()}`,
              type: 'topup',
              amountCents: cents,
              createdAt: new Date().toISOString(),
              note: 'Simulated wallet top-up',
            },
            ...data.transactions,
          ],
        });
      },
      placeOrder: async (
        location: DeliveryLocation,
        slot: string,
        payment: PaymentMethod,
        deliveryDate: string,
      ) => {
        if (placingOrderRef.current) throw new Error('An order is already being placed.');
        placingOrderRef.current = true;
        const error = validateCart(data.cart, inventory);
        if (error) {
          placingOrderRef.current = false;
          throw new Error(error);
        }
        const subtotalCents = cartSubtotal(data.cart);
        const deliveryFeeCents = deliveryFeeFor(subtotalCents);
        const totalCents = subtotalCents + deliveryFeeCents;
        if (payment === 'wallet' && data.walletCents < totalCents) {
          placingOrderRef.current = false;
          throw new Error('Your simulated wallet balance is too low.');
        }
        const slotState = isSlotAvailable(
          data.cart.storeId!,
          slot,
          deliveryDate,
          clockMode === 'demo' ? demoClock : new Date(),
        );
        if (!slotState.available) {
          placingOrderRef.current = false;
          throw new Error(slotState.reason ?? 'This delivery slot is unavailable.');
        }
        const order: Order = {
          id: `CF-${Date.now().toString().slice(-6)}`,
          storeId: data.cart.storeId!,
          items: data.cart.items,
          subtotalCents,
          deliveryFeeCents,
          totalCents,
          location,
          slot,
          deliveryDate,
          paymentMethod: payment,
          status: 'Received',
          createdAt: new Date().toISOString(),
          courierName: 'Maya R.',
        };
        const transactions =
          payment === 'wallet'
            ? [
                {
                  id: `payment-${Date.now()}`,
                  type: 'payment' as const,
                  amountCents: -totalCents,
                  createdAt: new Date().toISOString(),
                  note: `Simulated payment for ${order.id}`,
                },
                ...data.transactions,
              ]
            : data.transactions;
        let inventorySaved = false;
        try {
          const nextInventory = deductInventory(inventory, data.cart.items);
          const nextData = {
            ...data,
            cart: emptyCart(),
            orders: [order, ...data.orders],
            walletCents: payment === 'wallet' ? data.walletCents - totalCents : data.walletCents,
            transactions,
          };
          await saveInventory(nextInventory);
          inventorySaved = true;
          await persistData(nextData);
          setInventory(nextInventory);
          return order;
        } catch (cause) {
          if (inventorySaved) await saveInventory(inventory);
          throw cause;
        } finally {
          placingOrderRef.current = false;
        }
      },
      cancelOrder: async (id: string) => {
        if (cancellingOrderIdsRef.current.has(id)) throw new Error('This order is already being cancelled.');
        cancellingOrderIdsRef.current.add(id);
        const order = data.orders.find((item) => item.id === id);
        if (!order || order.status !== 'Received' || order.inventoryRestored) {
          cancellingOrderIdsRef.current.delete(id);
          throw new Error('Only received orders can be cancelled.');
        }
        const refund = order.paymentMethod === 'wallet';
        const nextInventory = restoreInventory(inventory, order.items);
        try {
          await saveInventory(nextInventory);
          await persistData({
            ...data,
            orders: data.orders.map((item) =>
              item.id === id ? { ...item, status: 'Cancelled' as const, inventoryRestored: true } : item,
            ),
            walletCents: refund ? data.walletCents + order.totalCents : data.walletCents,
            transactions: refund
              ? [
                  {
                    id: `refund-${Date.now()}`,
                    type: 'refund',
                    amountCents: order.totalCents,
                    createdAt: new Date().toISOString(),
                    note: `Simulated refund for ${order.id}`,
                  },
                  ...data.transactions,
                ]
              : data.transactions,
          });
          setInventory(nextInventory);
        } finally {
          cancellingOrderIdsRef.current.delete(id);
        }
      },
      rateOrder: async (id: string, rating: number) => {
        const order = data.orders.find((item) => item.id === id);
        if (!order || order.status !== 'Delivered') throw new Error('Ratings are available after delivery.');
        await persistData({
          ...data,
          orders: data.orders.map((item) => (item.id === id ? { ...item, rating } : item)),
        });
      },
      reorder: async (id: string) => {
        const order = data.orders.find((item) => item.id === id);
        if (!order) throw new Error('Order not found.');
        let nextCart = emptyCart();
        for (const item of order.items) nextCart = addCartItem(nextCart, item, inventory);
        await persistData({ ...data, cart: nextCart });
      },
      refreshOrders,
      clockNow,
      clockMode,
      setDemoClock: (value: string) => {
        const next = new Date(value);
        if (!Number.isNaN(next.getTime())) {
          setDemoClockState(next);
          setClockMode('demo');
        }
      },
      useRealClock: () => setClockMode('real'),
      advanceDemoMinutes: (minutes: number) => {
        setDemoClockState(new Date(clockNow.getTime() + minutes * 60_000));
        setClockMode('demo');
      },
      inventory,
      stockFor: (productId: string) => stockForProduct(inventory, productId),
      resetDemoInventory: async () => {
        const next = initialInventory();
        await saveInventory(next);
        setInventory(next);
      },
    }),
    [
      clockMode,
      clockNow,
      data,
      demoClock,
      inventory,
      isHydrating,
      persistData,
      refreshOrders,
      signIn,
      signOut,
      state,
    ],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
