import { useState } from 'react';
import { Plus, Edit3, Trash2, Upload, Check, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { uploadProductImage } from '../../services/storageService';
import { slugify } from '../../utils/formatters';
import { CATALOG_PRODUCTS } from '../../utils/catalog';

export default function AdminCategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [active, setActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImage('');
    setActive(true);
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name || '');
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setActive(cat.active !== false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProductImage(file, 'categories');
      setImage(url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      slug: slugify(name),
      description: description.trim(),
      image:
        image || CATALOG_PRODUCTS.find((product) => product.name === name.trim())?.image || CATALOG_PRODUCTS[0].image,
      active,
    };

    if (editingId) {
      await updateCategory(editingId, payload);
    } else {
      await addCategory(payload);
    }
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#17251D]">
          Manage Categories
        </h1>
        <p className="text-sm text-[#46534A]">
          Organize the TALLOW Beef, Chicken, and Toona Fish Pickle collections.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4 h-fit"
        >
          <h2 className="font-display text-xl font-bold text-[#174332]">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#174332] mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter a TALLOW catalog category"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#174332] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description for category page banner..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#174332] mb-1">
              Category Cover Image
            </label>
            <div className="flex items-center gap-3">
              {image && (
                <img
                  src={image}
                  alt="Category preview"
                  className="w-14 h-14 rounded-xl object-cover border border-[#E7DEC9]"
                />
              )}
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#E0D4BE] text-xs font-bold text-[#174332] cursor-pointer hover:bg-[#EFE7DA]">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#174332]">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-[#174332]"
            />
            Show category on storefront
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#174332] text-[#FAF6F0] text-xs font-bold cursor-pointer"
            >
              {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {editingId ? 'Update Category' : 'Add Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl border border-[#E0D4BE] text-xs font-semibold text-[#46534A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        {/* Category List */}
        <div className="lg:col-span-7 space-y-3">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-[#E7DEC9] p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={cat.image || CATALOG_PRODUCTS.find((product) => product.category === cat.name)?.image || CATALOG_PRODUCTS[0].image}
                    alt={cat.name}
                    className="w-16 h-16 rounded-xl object-cover border border-[#E7DEC9] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-[#17251D] truncate">
                        {cat.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          cat.active !== false
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {cat.active !== false ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <p className="text-xs text-[#46534A] line-clamp-1 mt-0.5">
                      {cat.description}
                    </p>
                    <p className="text-[11px] font-semibold text-[#A67C24] mt-1">
                      {count} product(s)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="p-2 rounded-lg border border-[#E0D4BE] text-[#174332] hover:bg-[#FAF6F0] cursor-pointer"
                    aria-label="Edit category"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Remove category "${cat.name}"?`)) {
                        deleteCategory(cat.id);
                      }
                    }}
                    className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                    aria-label="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
