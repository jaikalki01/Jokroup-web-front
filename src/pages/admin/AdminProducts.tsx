import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import axios from 'axios';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BASE_URL } from '../../config';
import { Search, Filter, X, Plus, Trash2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discount_price?: number;
  category_id: number;
  subcategory_id: number;
  colors: string;
  sizes: string;
  in_stock: boolean;
  rating: number;
  reviews: number;
  featured: boolean;
  best_seller: boolean;
  new_arrival: boolean;
  highlights: string[];
  specifications: Array<{
    key: string;
    value: string;
  }>;
  details: string;
  images?: string[];
}

interface SubcategoryType {
  id: number;
  name: string;
  slug: string;
  category_id: number;
}

interface CategoryType {
  id: number;
  name: string;
  slug: string;
  image: string;
  subcategories: SubcategoryType[];
}

const AddProductForm = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discount_price: '',
    category_id: '',
    subcategory_id: '',
    colors: '',
    sizes: '',
    in_stock: true,
    rating: '',
    reviews: '',
    featured: false,
    best_seller: false,
    new_arrival: false,
    highlights: [''],
    specifications: [{ key: '', value: '' }],
    details: '',
    images: [] as File[],
  });

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [subcategories, setSubcategories] = useState<SubcategoryType[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${BASE_URL}/product/list`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products", error);
    }
  };

  useEffect(() => {
    fetchProducts();

    fetch(`${BASE_URL}/cat/list`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error("Failed to fetch categories", err));

    fetch(`${BASE_URL}/cat/subcategory/list`)
      .then(res => res.json())
      .then(data => setSubcategories(data))
      .catch(err => console.error("Failed to fetch subcategories", err));
  }, []);

  const categoryMap = Object.fromEntries(categories.map(cat => [cat.id, cat.name]));
  const subcategoryMap = Object.fromEntries(subcategories.map(sub => [sub.id, sub.name]));

  // Filter products based on search and filters
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'all' ||
      (typeFilter === 'featured' && product.featured) ||
      (typeFilter === 'best_seller' && product.best_seller) ||
      (typeFilter === 'new_arrival' && product.new_arrival);

    const matchesAvailability = availabilityFilter === 'all' ||
      (availabilityFilter === 'in_stock' && product.in_stock) ||
      (availabilityFilter === 'out_of_stock' && !product.in_stock);

    return matchesSearch && matchesType && matchesAvailability;
  });

  // Handle highlights changes
  const handleHighlightChange = (index: number, value: string) => {
    const newHighlights = [...formData.highlights];
    newHighlights[index] = value;
    setFormData(prev => ({ ...prev, highlights: newHighlights }));
  };

  const addHighlight = () => {
    setFormData(prev => ({
      ...prev,
      highlights: [...prev.highlights, '']
    }));
  };

  const removeHighlight = (index: number) => {
    if (formData.highlights.length > 1) {
      const newHighlights = formData.highlights.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, highlights: newHighlights }));
    }
  };

  // Handle specifications changes
  const handleSpecificationChange = (index: number, field: 'key' | 'value', value: string) => {
    const newSpecifications = [...formData.specifications];
    newSpecifications[index][field] = value;
    setFormData(prev => ({ ...prev, specifications: newSpecifications }));
  };

  const addSpecification = () => {
    setFormData(prev => ({
      ...prev,
      specifications: [...prev.specifications, { key: '', value: '' }]
    }));
  };

  const removeSpecification = (index: number) => {
    if (formData.specifications.length > 1) {
      const newSpecifications = formData.specifications.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, specifications: newSpecifications }));
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const target = e.target;
    const { name, value, type } = target;
    if (type === 'file') {
      const fileInput = target as HTMLInputElement;
      if (fileInput.files) {
        setFormData(prev => ({ ...prev, images: Array.from(fileInput.files!) }));
      }
    } else if (type === 'checkbox') {
      const checked = (target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      discount_price: '',
      category_id: '',
      subcategory_id: '',
      colors: '',
      sizes: '',
      in_stock: true,
      rating: '',
      reviews: '',
      featured: false,
      best_seller: false,
      new_arrival: false,
      highlights: [''],
      specifications: [{ key: '', value: '' }],
      details: '',
      images: [],
    });
    setIsEditing(false);
    setEditingProductId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    const token = currentUser?.token;

    if (!token) {
      toast.error("Authentication token missing. Please log in again.");
      setIsLoading(false);
      return;
    }

    const dataToSend = new FormData();

    dataToSend.append("name", formData.name);
    dataToSend.append("description", formData.description);
    dataToSend.append("colors", formData.colors);
    dataToSend.append("sizes", formData.sizes);
    dataToSend.append("details", formData.details);

    // Process highlights (remove empty ones)
    const filteredHighlights = formData.highlights.filter(h => h.trim() !== '');
    dataToSend.append("highlights", JSON.stringify(filteredHighlights));

    // Process specifications (remove empty ones)
    const filteredSpecifications = formData.specifications.filter(
      spec => spec.key.trim() !== '' && spec.value.trim() !== ''
    );
    dataToSend.append("specifications", JSON.stringify(filteredSpecifications));

    if (formData.price !== '') dataToSend.append("price", String(Number(formData.price)));
    if (formData.discount_price !== '') dataToSend.append("discount_price", String(Number(formData.discount_price)));
    if (formData.rating !== '') dataToSend.append("rating", String(Number(formData.rating)));
    if (formData.reviews !== '') dataToSend.append("reviews", String(Number(formData.reviews)));

    dataToSend.append("category_id", String(formData.category_id));
    dataToSend.append("subcategory_id", String(formData.subcategory_id));

    dataToSend.append("in_stock", formData.in_stock ? "true" : "false");
    dataToSend.append("featured", formData.featured ? "true" : "false");
    dataToSend.append("best_seller", formData.best_seller ? "true" : "false");
    dataToSend.append("new_arrival", formData.new_arrival ? "true" : "false");

    formData.images.forEach((file: File) => {
      dataToSend.append("images", file);
    });

    try {
      const url = isEditing
        ? `${BASE_URL}/product/update/${editingProductId}`
        : `${BASE_URL}/product/create`;

      const method = isEditing ? 'put' : 'post';

      const response = await axios({
        method,
        url,
        data: dataToSend,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(isEditing ? "Product updated successfully" : "Product created successfully");
      setIsFormOpen(false);
      fetchProducts();
      resetForm();
    } catch (error: any) {
      console.error("Error submitting product:", error);
      toast.error(isEditing ? "Failed to update product" : "Failed to create product");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setIsEditing(true);
    setEditingProductId(product.id);
    setFormData({
      name: product.name,
      description: product.description,
      price: String(product.price),
      discount_price: String(product.discount_price || ''),
      category_id: String(product.category_id),
      subcategory_id: String(product.subcategory_id),
      colors: product.colors,
      sizes: product.sizes,
      in_stock: product.in_stock,
      rating: String(product.rating),
      reviews: String(product.reviews),
      featured: product.featured,
      best_seller: product.best_seller,
      new_arrival: product.new_arrival,
      highlights: product.highlights && product.highlights.length > 0 ? product.highlights : [''],
      specifications: product.specifications && product.specifications.length > 0
        ? product.specifications
        : [{ key: '', value: '' }],
      details: product.details || '',
      images: [],
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (productId: string) => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    const token = currentUser?.token;

    if (!token) {
      console.error("No token found. User may not be logged in.");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/product/delete/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to delete product");
      }

      toast.success("Product deleted successfully");
      fetchProducts();
    } catch (error: any) {
      console.error("Error deleting product:", error);
      toast.error(`Failed to delete product: ${error.message}`);
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Products Management</h1>
          <Button onClick={() => { setIsFormOpen(true); resetForm(); }}>Add New Product</Button>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-6 bg-white p-4 rounded-lg shadow">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search products..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="best_seller">Best Sellers</SelectItem>
                <SelectItem value="new_arrival">New Arrivals</SelectItem>
              </SelectContent>
            </Select>

            {/* Availability Filter */}
            <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Subcategory</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Actions</TableHead>
                {/* <TableHead>Highlights</TableHead>
                <TableHead>Specifications</TableHead>
                <TableHead>Details</TableHead> */}


              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map(product => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        {product.images && (
                          (() => {
                            let imagesArray: string[] = [];
                            if (typeof product.images === "string") {
                              try {
                                imagesArray = JSON.parse(product.images);
                              } catch (e) {
                                console.error("Failed to parse images JSON:", e);
                              }
                            }
                            return imagesArray[0] ? (
                              <img
                                src={`${BASE_URL.replace('/api/v1', '')}/static/${imagesArray[0].replace(/^\/+/, '')}`}
                                alt={product.name}
                                className="w-10 h-10 object-cover rounded"
                              />
                            ) : null;
                          })()
                        )}
                        {product.name}
                      </div>
                    </TableCell>
                    <TableCell>{categoryMap[product.category_id]}</TableCell>
                    <TableCell>{subcategoryMap[product.subcategory_id]}</TableCell>
                    <TableCell>₹{product.price}</TableCell>
                    <TableCell>{product.in_stock ? 'Yes' : 'No'}</TableCell>
                    <TableCell>{product.featured ? 'Yes' : 'No'}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>Edit</Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setProductToDelete(product.id);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    No products found matching your criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Product Form Dialog */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Category Dropdown */}
                <div>
                  <label className="block mb-1 font-medium">Category</label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Subcategory Dropdown */}
                <div>
                  <label className="block mb-1 font-medium">Subcategory</label>
                  <select
                    name="subcategory_id"
                    value={formData.subcategory_id}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2"
                    required
                  >
                    <option value="">Select Subcategory</option>
                    {Array.isArray(subcategories) &&
                      subcategories
                        .filter((sub) =>
                          formData.category_id
                            ? String(sub.category_id) === String(formData.category_id)
                            : true
                        )
                        .map((sub) => (
                          <option key={sub.id} value={sub.id}>
                            {sub.name}
                          </option>
                        ))}
                  </select>
                </div>
              </div>

              {/* Product Name Input */}
              <Input name="name" placeholder="Product Name" value={formData.name} onChange={handleChange} required />

              <Textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} required />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input name="price" placeholder="Price" type="number" value={formData.price} onChange={handleChange} required />
                <Input name="discount_price" placeholder="Discount Price" type="number" value={formData.discount_price} onChange={handleChange} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input name="sizes" placeholder="Sizes (comma separated)" value={formData.sizes} onChange={handleChange} />
                <Input name="colors" placeholder="Colors (comma separated)" value={formData.colors} onChange={handleChange} />
              </div>

              {/* Highlights Section */}
              <div>
                <label className="block mb-2 font-medium">Highlights</label>
                <div className="space-y-2">
                  {formData.highlights.map((highlight, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder={`Highlight ${index + 1}`}
                        value={highlight}
                        onChange={(e) => handleHighlightChange(index, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeHighlight(index)}
                        disabled={formData.highlights.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={addHighlight}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Highlight
                  </Button>
                </div>
              </div>

              {/* Specifications Section */}
              <div>
                <label className="block mb-2 font-medium">Specifications</label>
                <div className="space-y-2">
                  {formData.specifications.map((spec, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder="Specification key"
                        value={spec.key}
                        onChange={(e) => handleSpecificationChange(index, 'key', e.target.value)}
                      />
                      <Input
                        placeholder="Specification value"
                        value={spec.value}
                        onChange={(e) => handleSpecificationChange(index, 'value', e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeSpecification(index)}
                        disabled={formData.specifications.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={addSpecification}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Specification
                  </Button>
                </div>
              </div>

              {/* Details Section */}
              <div>
                <label className="block mb-1 font-medium">Details</label>
                <Textarea
                  name="details"
                  placeholder="Product details and additional information..."
                  value={formData.details}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="in_stock"
                    checked={formData.in_stock}
                    onChange={handleChange}
                  />
                  In Stock
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleChange}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="best_seller"
                    checked={formData.best_seller}
                    onChange={handleChange}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="new_arrival"
                    checked={formData.new_arrival}
                    onChange={handleChange}
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex gap-2 items-center">
                <label className="font-medium">Images:</label>
                <input
                  type="file"
                  name="images"
                  accept="image/*"
                  multiple
                  onChange={handleChange}
                />
              </div>

              <DialogFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Submitting...' : 'Submit'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Product</DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </DialogDescription>
            <DialogFooter>
              <Button
                variant="destructive"
                onClick={() => {
                  if (productToDelete) {
                    handleDelete(productToDelete);
                  }
                }}
              >
                Delete
              </Button>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AddProductForm;