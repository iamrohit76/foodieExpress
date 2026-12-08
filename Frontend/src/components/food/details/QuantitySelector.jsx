import { Minus, Plus } from "lucide-react";

function QuantitySelector({ quantity, setQuantity }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => setQuantity(Math.max(1, quantity - 1))}
        disabled={quantity <= 1}
        className="flex h-9 w-9 items-center justify-center rounded-md bg-orange-50 text-orange-700 transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus size={18} />
      </button>
      <span
        aria-live="polite"
        className="min-w-8 text-center text-sm font-bold tabular-nums text-gray-900"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => setQuantity(quantity + 1)}
        className="flex h-9 w-9 items-center justify-center rounded-md bg-orange-500 text-white transition hover:bg-orange-600"
      >
        <Plus size={18} />
      </button>
    </div>
  );
}

export default QuantitySelector;