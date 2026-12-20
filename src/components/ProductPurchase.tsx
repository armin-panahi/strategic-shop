import type { ReactNode } from 'react';
import { useCartStore } from '../hooks/useCartStore';
import type { ProductItem } from '../types';
import QuantityControl from './QuantityControl';

export default function ProductPurchase({ item, children }: { item: ProductItem; children: ReactNode }) {
  const inCart = useCartStore(state => state.lines.some(line => line.productId === item.product.id));
  return inCart ? <QuantityControl item={item} /> : children;
}
