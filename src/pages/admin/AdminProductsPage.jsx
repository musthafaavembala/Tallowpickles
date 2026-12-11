import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, getStartingPrice, getTotalStock } from '../../utils/formatters';
import OptimizedImage from '../../components/common/OptimizedImage';
import { getPrimaryProductImage } from '../../utils/productImages';

import { isFirebaseConfigured } from '../../lib/firebase';

export default function AdminProductsPage() {
  const {
    products,
    categories,
    toggleProductPublish,
    updateProduct,
    deleteProduct,
    seedCanonicalCatalog,
  } = useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const handleSeedCatalog = async () => {
    setError('');
    setSeeding(true);
    try {
      await seedCanonicalCatalog();
    } catch (seedError) {
      setError(seedError.message || 'Could not initialize catalog in Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const filtered = products.filter((p) => {
    const matchCat = catFilter === 'all' || p.category === catFilter;
    const matchSearch =
      !search.trim() ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleDelete = async (product) => {
    if (window.confirm(`Delete "${product.name}" permanently?`)) {
      setError('');
      try {
        await deleteProduct(product.id);
      } catch (deleteError) {
        setError(deleteError.message || 'Could not delete the product.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17251D]">
            Manage Products
          </h1>
          <p className="text-sm text-[#46534A]">
            Only published products appear on the customer website. Changes reflect live.
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-sm font-semibold hover:bg-[#285A3F] w-fit"
        >
          <PlusCircle className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {error}
        </div>
      )}

      {isFirebaseConfigured && products.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-950">
            <p className="font-bold">Firestore catalog is empty</p>
            <p className="mt-0.5 text-amber-900">
              Your storefront is displaying the default Beef, Chicken, and Toona Fish Pickle catalog.
              Sync them to Firestore to edit stock, availability, or publish status from Admin.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedCatalog}
            className="px-4 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-xs font-bold hover:bg-[#285A3F] disabled:opacity-60 shrink-0 cursor-pointer"
          >
            {seeding ? 'Syncing...' : 'Sync Default Catalog to Firestore'}
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
          />
          <Search className="w-4 h-4 text-[#285A3F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm font-medium"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#E7DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF6F0] border-b border-[#E7DEC9] text-[#174332]">
              <tr>
                <th className="p-4 font-bold">Product</th>
                <th className="p-4 font-bold">Category</th>
                <th className="p-4 font-bold">Starting Price</th>
                <th className="p-4 font-bold">Total Stock</th>
                <th className="p-4 font-bold">Availability</th>
                <th className="p-4 font-bold">Visibility</th>
                <th className="p-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DC]">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#FAF6F0]/60">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <OptimizedImage
                        src={getPrimaryProductImage(product)}
                        alt={product.name}
                        fit="contain"
                        containerClassName="w-12 h-12 rounded-xl border border-[#E7DEC9] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-[#17251D] truncate max-w-[220px]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-[#46534A]">
                          {product.weights?.length
                            ? product.weights.map((w) => w.weight).join(' / ')
                            : 'Pack options not configured'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-medium text-[#174332]">{product.category}</td>
                  <td className="p-4 font-bold text-[#17251D]">
                    {product.weights?.length
                      ? formatCurrency(getStartingPrice(product))
                      : 'Not configured'}
                  </td>
                  <td className="p-4 font-semibold">
                    {getTotalStock(product) === null
                      ? 'Stock not configured'
                      : `${getTotalStock(product)} jars`}
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(product.id, { available: !product.available })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        product.available
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {product.available ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Available
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Unavailable
                        </>
                      )}
                    </button>
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => toggleProductPublish(product)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        product.published
                          ? 'bg-[#174332] text-[#DFBA66]'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {product.published ? (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Published
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Draft
                        </>
                      )}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="p-2 rounded-lg border border-[#E0D4BE] text-[#174332] hover:bg-[#FAF6F0]"
                        title="Edit product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#46534A]">
                    No products match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
