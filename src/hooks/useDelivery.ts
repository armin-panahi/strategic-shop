import { create } from 'zustand';

type Delivery = { address: string; setAddress: (address: string) => void };

export const useDelivery = create<Delivery>((set) => ({
  address: '',
  setAddress: (address) => set({ address }),
}));
