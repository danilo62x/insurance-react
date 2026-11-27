import { getProduct } from '@/data/products'
import IconBase from '@/components/ui/IconBase'
import type { ProductType } from '@/data/types'

interface Props {
  product: ProductType
  size?: number
  box?: number
}

/** Square colored icon badge for an insurance product (used in rows/cards). */
export default function ProductIcon({ product, size = 16, box = 32 }: Props) {
  const p = getProduct(product)
  return (
    <span
      className="flex items-center justify-center rounded-lg text-white"
      style={{ backgroundColor: p.color, width: box, height: box }}
    >
      <IconBase name={p.icon} size={size} />
    </span>
  )
}
