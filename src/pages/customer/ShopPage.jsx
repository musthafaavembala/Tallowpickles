import { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ProductCard from '../../components/common/ProductCard';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { getStartingPrice } from '../../utils/formatters';

export default function ShopPage({ forcedCategorySlug = null }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { publishedProducts, categories, loadingProducts } = useStore();

  const activeCategorySlug = forcedCategorySlug || slug || searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'featured';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState(initialSort);

  // Sync URL query / category slug changes
  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    if (activeCategorySlug === 'all') {
      setSelectedCategory('all');
      return;
    }
    const found = categories.find(
      (c) => c.slug === activeCategorySlug || c.name.toLowerCase() === activeCategorySlug.toLowerCase()
    );
    setSelectedCategory(found ? found.name : 'all');
  }, [activeCategorySlug, categories]);

  const currentCategoryObj = categories.find((c) => c.name === selectedCategory);

  const filteredProducts = useMemo(() => {
    let list = [...publishedProducts];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          (p.ingredients || []).some((ing) => ing.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
        break;
      case 'price-desc':
        list.sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
        break;
      case 'rating':
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'bestselling':
        list.sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0));
        break;
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      default:
        list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return list;
  }, [publishedProducts, selectedCategory, searchTerm, sortBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setSortBy('featured');
    if (searchParams.toString()) setSearchParams({});
  };

  return (
    <div>
      <PageHeader
        eyebrow={currentCategoryObj ? 'Category Collection' : 'TELLOW Pantry'}
        title={currentCategoryObj ? currentCategoryObj.name : 'Shop All Artisanal Pickles'}
        subtitle={
          currentCategoryObj
            ? currentCategoryObj.description
            : 'Explore small-batch Beef, Chicken, and Coastal Fish pickles crafted with heritage spices and cold-pressed oils.'
        }
        breadcrumbs={[
          { label: 'Shop', to: '/shop' },
          ...(currentCategoryObj ? [{ label: currentCategoryObj.name }] : []),
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Search */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-4 sm:p-5 mb-8">
          <div className="relative max-w-md">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by pickle name, spice, or ingredient..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF6F0] border border-[#E0D4BE] rounded-xl focus:outline-none focus:border-[#C89B3C]"
            />
            <Search className="w-4 h-4 text-[#5A3823]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between mb-6 text-sm text-[#4A443F]">
          <p>
            Showing <span className="font-bold text-[#1E1C1A]">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
          {(searchTerm || sortBy !== 'featured') && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B2314] hover:text-[#A67C24] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching pickles found"
            description="Try adjusting your search keywords, spice level, or category filters to explore our full pantry."
            actionLabel="Reset All Filters"
            onAction={clearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
