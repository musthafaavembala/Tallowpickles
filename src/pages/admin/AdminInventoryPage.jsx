import { useState } from 'react';
import { Save, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import OptimizedImage from '../../components/common/OptimizedImage';
import { getPrimaryProductImage } from '../../utils/productImages';

export default function AdminInventoryPage() {
  const { products, settings, updateProduct } = useStore();
  const threshold = Number(settings.lowStockThreshold || 10);

  // Local draft map: { [productId]: weightsArray }
  const [drafts, setDrafts] = useState({});

  const getWeights = (product) => drafts[product.id] || product.weights || [];

  const handleFieldChange = (product, weightIdx, field, val) => {
    const current = getWeights(product);
    const updated = current.map((w, i) =>
      i === weightIdx ? { ...w, [field]: Number(val) || 0 } : w
    );
    setDrafts((prev) => ({ ...prev, [product.id]: updated }));
  };

  const handleSaveRow = async (product) => {
    const updatedWeights = drafts[product.id];
    if (!updatedWeights) return;
    await updateProduct(product.id, { weights: updatedWeights });
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1E1C1A]">
          Manage Inventory &amp; Pricing
        </h1>
        <p className="text-sm text-[#4A443F]">
          Quickly update jar stock counts and pack prices across 100g, 250g, and 500g variants.
        </p>
      </div>

      <div className="space-y-4">
        {products.map((product) => {
          const weights = getWeights(product);
          const hasChanges = Boolean(drafts[product.id]);

          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-[#E7DEC9] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <OptimizedImage
                    src={getPrimaryProductImage(product)}
                    alt={product.name}
                    fit="contain"
                    containerClassName="w-12 h-12 rounded-xl border border-[#E7DEC9]"
                  />
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1E1C1A]">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#A67C24] font-semibold">{product.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateProduct(product.id, { available: !product.available })
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      product.available
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {product.available ? 'Available' : 'Marked Unavailable'}
                  </button>

                  {hasChanges && (
                    <button
                      type="button"
                      onClick={() => handleSaveRow(product)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#3B2314] text-[#FAF6F0] text-xs font-bold cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {weights.map((w, idx) => {
                  const isLow = (Number(w.stock) || 0) <= threshold;
                  return (
                    <div
                      key={w.weight}
                      className={`p-3.5 rounded-xl border ${
                        isLow
                          ? 'bg-rose-50/60 border-rose-200'
                          : 'bg-[#FAF6F0] border-[#E7DEC9]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm text-[#3B2314]">{w.weight}</span>
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700">
                            <AlertTriangle className="w-3 h-3" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" /> Healthy
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-[#4A443F] mb-1">
                            Price (₹)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={w.price}
                            onChange={(e) =>
                              handleFieldChange(product, idx, 'price', e.target.value)
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#E0D4BE] bg-white text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-[#4A443F] mb-1">
                            Stock Qty
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={w.stock}
                            onChange={(e) =>
                              handleFieldChange(product, idx, 'stock', e.target.value)
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#E0D4BE] bg-white text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
