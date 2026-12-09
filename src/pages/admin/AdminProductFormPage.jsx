import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Upload,
  X,
  Plus,
  Save,
  ArrowLeft,
  ImagePlus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import {
  deleteStorageImage,
  uploadProductImage,
  validateImageFile,
} from '../../services/storageService';
import { slugify } from '../../utils/formatters';
import { isFirebaseConfigured, isFirebaseStorageConfigured } from '../../lib/firebase';

const DEFAULT_WEIGHTS = [
  { weight: '100g', price: 249, compareAtPrice: 299, stock: 25 },
  { weight: '250g', price: 549, compareAtPrice: 649, stock: 20 },
  { weight: '500g', price: 999, compareAtPrice: 1199, stock: 12 },
];

export default function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const { products, categories, addProduct, updateProduct } = useStore();
  const { addToast } = useCart();

  const existing = isEditing ? products.find((p) => p.id === id) : null;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Beef Pickle');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [spiceLevel, setSpiceLevel] = useState('Medium');
  const [shelfLife, setShelfLife] = useState('6 Months');
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [images, setImages] = useState([]);
  const [primaryImageKey, setPrimaryImageKey] = useState('');
  const [available, setAvailable] = useState(true);
  const [published, setPublished] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [bestSeller, setBestSeller] = useState(false);

  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const previewUrls = useRef(new Set());

  useEffect(() => {
    if (existing) {
      setName(existing.name || '');
      setCategory(existing.category || 'Beef Pickle');
      setShortDescription(existing.shortDescription || '');
      setDescription(existing.description || '');
      setIngredientsText(
        Array.isArray(existing.ingredients)
          ? existing.ingredients.join(', ')
          : existing.ingredients || ''
      );
      setSpiceLevel(existing.spiceLevel || 'Medium');
      setShelfLife(existing.shelfLife || '6 Months');
      setWeights(existing.weights?.length ? existing.weights : DEFAULT_WEIGHTS);
      const imageUrls = Array.from(
        new Set([...(existing.images || []), existing.primaryImage].filter(Boolean))
      );
      setImages(imageUrls.map((url) => ({ key: url, url, file: null })));
      setPrimaryImageKey(
        imageUrls.includes(existing.primaryImage)
          ? existing.primaryImage
          : imageUrls[0] || ''
      );
      setAvailable(existing.available ?? true);
      setPublished(existing.published ?? true);
      setFeatured(existing.featured ?? false);
      setBestSeller(existing.bestSeller ?? false);
    }
  }, [existing]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    };
  }, []);

  const createPendingImage = (file) => {
    const url = URL.createObjectURL(file);
    previewUrls.current.add(url);
    return {
      key: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      url,
      file,
    };
  };

  const releasePreview = (image) => {
    if (image.file && previewUrls.current.has(image.url)) {
      URL.revokeObjectURL(image.url);
      previewUrls.current.delete(image.url);
    }
  };

  const handleAddImages = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError('');
    const validationError = files.map(validateImageFile).find(Boolean);
    if (validationError) {
      setError(validationError);
    } else {
      const newImages = files.map(createPendingImage);
      setImages((current) => [...current, ...newImages]);
      if (!primaryImageKey && newImages[0]) {
        setPrimaryImageKey(newImages[0].key);
      }
      addToast(
        `${files.length} image${files.length === 1 ? '' : 's'} selected. Save the product to publish the change.`
      );
    }
    e.target.value = '';
  };

  const handleReplacePrimaryImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
    } else {
      const replacement = createPendingImage(file);
      const primaryIndex = images.findIndex((image) => image.key === primaryImageKey);
      if (primaryIndex === -1) {
        setImages((current) => [...current, replacement]);
      } else {
        releasePreview(images[primaryIndex]);
        setImages((current) =>
          current.map((image, index) => (index === primaryIndex ? replacement : image))
        );
      }
      setPrimaryImageKey(replacement.key);
      addToast('Replacement image selected. Save the product to publish the change.');
    }
    e.target.value = '';
  };

  const removeImage = (imageKey) => {
    const removedImage = images.find((image) => image.key === imageKey);
    const nextImages = images.filter((image) => image.key !== imageKey);
    if (removedImage) releasePreview(removedImage);
    setImages(nextImages);
    if (primaryImageKey === imageKey) {
      setPrimaryImageKey(nextImages[0]?.key || '');
    }
  };

  const updateWeightField = (idx, field, value) => {
    setWeights((prev) =>
      prev.map((w, i) =>
        i === idx
          ? {
              ...w,
              [field]: field === 'weight' ? value : Number(value) || 0,
            }
          : w
      )
    );
  };

  const addWeightRow = () => {
    setWeights((prev) => [...prev, { weight: '1kg', price: 1799, compareAtPrice: 1999, stock: 5 }]);
  };

  const removeWeightRow = (idx) => {
    if (weights.length <= 1) return;
    setWeights((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    const ingredients = ingredientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    setUploadingImages(images.some((image) => image.file));
    const uploadedImageUrls = [];
    let productSaved = false;
    try {
      const savedImages = [];
      for (const image of images) {
        const url = image.file
          ? await uploadProductImage(image.file, 'products')
          : image.url;
        if (image.file) uploadedImageUrls.push(url);
        savedImages.push({ key: image.key, url });
      }
      const nextImages = savedImages.map((image) => image.url);
      const nextPrimaryImage =
        savedImages.find((image) => image.key === primaryImageKey)?.url ||
        nextImages[0] ||
        '';
      const payload = {
        name: name.trim(),
        slug: slugify(name),
        category,
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        ingredients,
        spiceLevel,
        shelfLife: shelfLife.trim() || '6 Months',
        weights,
        images: nextImages,
        primaryImage: nextPrimaryImage,
        available,
        published,
        featured,
        bestSeller,
      };

      if (isEditing) {
        await updateProduct(id, payload);
      } else {
        await addProduct(payload);
      }
      productSaved = true;

      const oldImages = new Set([
        ...(existing?.images || []),
        existing?.primaryImage,
      ].filter(Boolean));
      const removedImages = Array.from(oldImages).filter(
        (imageUrl) => !nextImages.includes(imageUrl)
      );
      const cleanupErrors = [];
      for (const imageUrl of removedImages) {
        try {
          await deleteStorageImage(imageUrl);
        } catch (cleanupError) {
          cleanupErrors.push(cleanupError.message || 'Unknown Storage error');
        }
      }
      if (cleanupErrors.length) {
        addToast(
          `Product saved, but an old image could not be deleted: ${cleanupErrors.join('; ')}`,
          'error'
        );
      }
      navigate('/admin/products');
    } catch (err) {
      let message = err.message || 'Could not save product.';
      if (!productSaved) {
        const cleanupErrors = [];
        for (const imageUrl of uploadedImageUrls) {
          try {
            await deleteStorageImage(imageUrl);
          } catch (cleanupError) {
            cleanupErrors.push(cleanupError.message || 'Unknown Storage error');
          }
        }
        if (cleanupErrors.length) {
          message += ` Temporary image cleanup failed: ${cleanupErrors.join('; ')}`;
        }
      }
      setError(message);
    } finally {
      setSaving(false);
      setUploadingImages(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B2314] hover:text-[#A67C24] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
          </Link>
          <h1 className="font-display text-3xl font-bold text-[#1E1C1A]">
            {isEditing ? 'Edit Product' : 'Add New Pickle Product'}
          </h1>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#3B2314]">
            1. Product Identity &amp; Story
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Malabar Heritage Beef Pickle"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
              Short Tagline / Card Summary *
            </label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Slow-simmered tenderloin cubes in Malabar black pepper & gingelly oil."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
              Full Product Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the cooking method, flavour notes, and pairing suggestions..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
              Ingredients (comma-separated) *
            </label>
            <input
              type="text"
              required
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder="Lean Beef, Cold-Pressed Gingelly Oil, Tellicherry Black Pepper, Garlic, Curry Leaves"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                Spice Level
              </label>
              <select
                value={spiceLevel}
                onChange={(e) => setSpiceLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              >
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Spicy">Spicy</option>
                <option value="Extra Spicy">Extra Spicy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B2314] mb-1.5">
                Shelf Life
              </label>
              <input
                type="text"
                value={shelfLife}
                onChange={(e) => setShelfLife(e.target.value)}
                placeholder="6 Months"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Product Images */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#3B2314]">
              2. Product Images
            </h2>
            <p className="text-xs text-[#4A443F]">
              Manage product photos here. Choose one image for the customer storefront; customers will see only that image.
            </p>
            <p className="text-xs text-[#4A443F] mt-1">
              {isFirebaseStorageConfigured
                ? 'Images are stored in Firebase Storage and synced to the storefront.'
                : isFirebaseConfigured
                  ? 'Set VITE_FIREBASE_STORAGE_BUCKET to enable cloud image uploads.'
                  : 'Demo Preview image uploads are temporary; configure Firebase Storage for persistent images.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-center gap-2 min-h-12 px-4 py-3 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] hover:bg-[#F3ECE1] text-sm font-bold text-[#3B2314] text-center cursor-pointer">
              <ImagePlus className="w-4 h-4 text-[#C89B3C]" />
              Add Images
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleAddImages}
                disabled={uploadingImages || saving}
                className="sr-only"
              />
            </label>
            <label className="flex items-center justify-center gap-2 min-h-12 px-4 py-3 rounded-xl border border-[#E0D4BE] bg-[#FAF6F0] hover:bg-[#F3ECE1] text-sm font-bold text-[#3B2314] text-center cursor-pointer">
              <Upload className="w-4 h-4 text-[#C89B3C]" />
              Replace Storefront Image
              <input
                type="file"
                accept="image/*"
                onChange={handleReplacePrimaryImage}
                disabled={uploadingImages || saving}
                className="sr-only"
              />
            </label>
          </div>

          {images.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {images.map((image, index) => (
                <div
                  key={image.key}
                  className={`overflow-hidden rounded-xl border ${
                    image.key === primaryImageKey
                      ? 'border-[#3B2314] ring-2 ring-[#C89B3C]/40'
                      : 'border-[#E7DEC9]'
                  } bg-[#FAF6F0]`}
                >
                  <div className="relative aspect-square">
                    <img
                      src={image.url}
                      alt={`${name || 'Product'} image ${index + 1}`}
                      className="w-full h-full object-contain p-2"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(image.key)}
                      aria-label={`Delete image ${index + 1}`}
                      disabled={saving}
                      className="absolute top-2 right-2 w-9 h-9 rounded-full bg-rose-700 text-white flex items-center justify-center opacity-90 hover:opacity-100 disabled:opacity-50 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <label className="flex items-center gap-2 min-h-11 px-2.5 border-t border-[#E7DEC9] text-xs font-semibold text-[#3B2314] cursor-pointer">
                    <input
                      type="radio"
                      name="primaryProductImage"
                      checked={image.key === primaryImageKey}
                      onChange={() => setPrimaryImageKey(image.key)}
                      disabled={saving}
                      className="w-4 h-4 accent-[#3B2314]"
                    />
                    Storefront image
                  </label>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[#E0D4BE] bg-[#FAF6F0] p-5 text-center text-sm text-[#4A443F]">
              No product images yet. Add an image to display it on the storefront.
            </p>
          )}

          {images.some((image) => image.file) && (
            <p className="text-xs text-[#4A443F]">
              New image files are selected. Save the product to upload and publish them.
            </p>
          )}
          {uploadingImages && (
            <p className="text-xs font-semibold text-[#3B2314]" role="status">
              Uploading product images...
            </p>
          )}
        </div>

        {/* Weights, Pricing & Stock */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#3B2314]">
                3. Pack Weights, Pricing &amp; Stock
              </h2>
              <p className="text-xs text-[#4A443F]">
                Configure 100g, 250g, 500g variants with individual prices and inventory counts.
              </p>
            </div>
            <button
              type="button"
              onClick={addWeightRow}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#E0D4BE] text-xs font-bold text-[#3B2314] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Variant
            </button>
          </div>

          <div className="space-y-3">
            {weights.map((w, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] items-end"
              >
                <div>
                  <label className="block text-[11px] font-semibold text-[#3B2314] mb-1">
                    Weight
                  </label>
                  <input
                    type="text"
                    required
                    value={w.weight}
                    onChange={(e) => updateWeightField(idx, 'weight', e.target.value)}
                    placeholder="250g"
                    className="w-full px-3 py-2 rounded-lg border border-[#E0D4BE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3B2314] mb-1">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={w.price}
                    onChange={(e) => updateWeightField(idx, 'price', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E0D4BE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3B2314] mb-1">
                    MRP / Compare (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={w.compareAtPrice || ''}
                    onChange={(e) => updateWeightField(idx, 'compareAtPrice', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E0D4BE] bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#3B2314] mb-1">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={w.stock}
                    onChange={(e) => updateWeightField(idx, 'stock', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E0D4BE] bg-white text-sm"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeWeightRow(idx)}
                    disabled={weights.length <= 1}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Availability & Publishing */}
        <div className="bg-white rounded-2xl border border-[#E7DEC9] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#3B2314]">
            4. Visibility &amp; Merchandising
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 accent-[#3B2314]"
              />
              <div>
                <p className="font-bold text-[#1E1C1A]">Publish on Storefront</p>
                <p className="text-xs text-[#4A443F]">
                  Visible to customers immediately upon save
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] cursor-pointer">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="w-4 h-4 accent-[#3B2314]"
              />
              <div>
                <p className="font-bold text-[#1E1C1A]">Available for Purchase</p>
                <p className="text-xs text-[#4A443F]">
                  Uncheck to temporarily mark as unavailable
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#3B2314]"
              />
              <div>
                <p className="font-bold text-[#1E1C1A]">Featured Product</p>
                <p className="text-xs text-[#4A443F]">Show in Homepage Featured section</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E7DEC9] cursor-pointer">
              <input
                type="checkbox"
                checked={bestSeller}
                onChange={(e) => setBestSeller(e.target.checked)}
                className="w-4 h-4 accent-[#3B2314]"
              />
              <div>
                <p className="font-bold text-[#1E1C1A]">Best Seller Badge</p>
                <p className="text-xs text-[#4A443F]">Highlight in Best Sellers section</p>
              </div>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/admin/products"
            className="px-5 py-3 rounded-xl border border-[#E0D4BE] bg-white text-sm font-semibold text-[#3B2314]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploadingImages}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#3B2314] text-[#FAF6F0] text-sm font-bold hover:bg-[#5A3823] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Upload className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>
              {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Save & Publish Product'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
