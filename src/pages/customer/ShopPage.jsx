import { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ProductShelf from '../../components/common/ProductShelf';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { formatProductDisplayName, getStartingPrice } from '../../utils/formatters';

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
          formatProductDisplayName(p.name).toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          formatProductDisplayName(p.category).toLowerCase().includes(q) ||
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
    <div className="bg-[#FAF9F5]">
      <PageHeader
        eyebrow={currentCategoryObj ? 'Category Collection' : 'TALLOW Pantry'}
        title={
          currentCategoryObj
            ? formatProductDisplayName(currentCategoryObj.name)
            : 'Shop All Artisanal Pickles'
        }
        subtitle={
          currentCategoryObj
            ? currentCategoryObj.description
            : 'Browse Beef Pickle, Chicken Pickle, and Tuna Fish Pickle from the TALLOW collection.'
        }
        breadcrumbs={[
          { label: 'Shop', to: '/shop' },
          ...(currentCategoryObj
            ? [{ label: formatProductDisplayName(currentCategoryObj.name) }]
            : []),
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Search */}
        <div className="bg-white rounded-lg border border-[#E4E4DE] p-4 sm:p-5 mb-8">
          <div className="relative max-w-md">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by pickle name, spice, or ingredient..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF9F5] border border-[#E4E4DE] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#174332]"
            />
            <Search className="w-4 h-4 text-[#636159] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between mb-6 text-sm text-[#636159]">
          <p>
            Showing <span className="font-semibold text-[#1C1B18]">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
          {(searchTerm || sortBy !== 'featured') && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#174332] hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} /> Clear Filters
            </button>
          )}
        </div>

        {/* Product Catalog (20% Peek Slider on Mobile, Grid on Desktop, Warm Skeletons) */}
        {!loadingProducts && filteredProducts.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching pickles found"
            description="Try adjusting your search keywords, spice level, or category filters to explore our full pantry."
            actionLabel="Reset All Filters"
            onAction={clearFilters}
          />
        ) : (
          <ProductShelf products={filteredProducts} loading={loadingProducts} />
        )}
      </div>
    </div>
  );
}
