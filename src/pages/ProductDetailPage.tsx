import { Product } from "@/types";
import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useStore } from "@/contexts/StoreContext";
import {
  ShoppingCart,
  Heart,
  Share2,
  Truck,
  RefreshCw,
  Shield,
  Check,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "@/components/ui/use-toast";

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [colorImageMap, setColorImageMap] = useState<{ [color: string]: string }>({});
  const [activeTab, setActiveTab] = useState<"highlights" | "specifications" | "details">("highlights");
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const zoomContainerRef = useRef<HTMLDivElement>(null);

  // Helper function to construct proper image URLs
  const getImageUrl = (img: string) => {
    if (img.startsWith("http")) return img;
    const cleanPath = img.replace(/^\/+/, "").replace(/^static\//, "");
    return `http://localhost:8000/static/${cleanPath}`;
  };

  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();

  function deepParseJSON(str: any) {
    let parsed = str;
    try {
      while (typeof parsed === "string") {
        parsed = JSON.parse(parsed);
      }
    } catch {
      // return last parsed if parsing fails
    }
    return parsed;
  }

  function parseStringArray(arr: any): string[] {
    if (!Array.isArray(arr)) return [];
    return arr.map((item) => {
      const parsed = deepParseJSON(item);
      return Array.isArray(parsed) ? parsed : [parsed];
    }).flat(Infinity);
  }

  // Handle mouse movement for zoom effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomContainerRef.current || !imageRef.current || !isZoomed) return;

    const container = zoomContainerRef.current;
    const img = imageRef.current;
    
    const { left, top, width, height } = container.getBoundingClientRect();
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;

    setZoomPosition({ x, y });
    
    // Apply zoom transform
    img.style.transformOrigin = `${x * 100}% ${y * 100}%`;
    img.style.transform = `scale(${zoomLevel})`;
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.5, 3));
    setIsZoomed(true);
  };

  const handleZoomOut = () => {
    if (zoomLevel <= 1) {
      setIsZoomed(false);
      setZoomLevel(1);
    } else {
      setZoomLevel(prev => Math.max(prev - 0.5, 1));
    }
  };

  const resetZoom = () => {
    setZoomLevel(1);
    setIsZoomed(false);
    if (imageRef.current) {
      imageRef.current.style.transform = 'scale(1)';
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get<Product>(`http://127.0.0.1:8000/api/v1/product/product/${id}`);
        const productData = res.data;

        // Parse highlights
        if (productData.highlights) {
          if (typeof productData.highlights === 'string') {
            try {
              productData.highlights = JSON.parse(productData.highlights);
            } catch {
              // If not JSON, treat as comma-separated string
              productData.highlights = productData.highlights.split(',').map(h => h.trim());
            }
          }
          if (!Array.isArray(productData.highlights)) {
            productData.highlights = [];
          }
        } else {
          productData.highlights = [];
        }

        // Parse specifications
        if (productData.specifications) {
          if (typeof productData.specifications === 'string') {
            try {
              productData.specifications = JSON.parse(productData.specifications);
            } catch {
              // If not JSON, try to parse as key:value pairs
              const specs: Record<string, string> = {};
              productData.specifications.split('\n').forEach(line => {
                const [key, ...values] = line.split(':');
                if (key) {
                  specs[key.trim()] = values.join(':').trim();
                }
              });
              productData.specifications = specs;
            }
          }
          if (typeof productData.specifications !== 'object' || productData.specifications === null) {
            productData.specifications = {};
          }
        } else {
          productData.specifications = {};
        }

        // Ensure details is a string
        productData.details = productData.details || '';

        // Parse sizes and colors
        productData.colors = parseStringArray(productData.colors);
        productData.sizes = parseStringArray(productData.sizes);

        // Parse images_by_color
        if (productData.images_by_color) {
          try {
            const parsed = deepParseJSON(productData.images_by_color);
            setColorImageMap(parsed);
          } catch (error) {
            console.error("Failed to parse images_by_color", productData.images_by_color, error);
          }
        }

        // Ensure images is an array
        if (typeof productData.images === "string") {
          try {
            productData.images = JSON.parse(productData.images);
          } catch {
            productData.images = [];
          }
        }
        if (!Array.isArray(productData.images)) {
          productData.images = [];
        }

        // Normalize image paths if needed
        productData.images = productData.images.map((img) => {
          let cleanImg = img.replace(/^\/+/, "").replace(/^static\//, "");
          if (cleanImg.startsWith("products/")) {
            return `/static/${cleanImg}`;
          }
          return `/static/products/${cleanImg}`;
        });

        setProduct(productData);
      } catch (error) {
        console.error("Error fetching product:", error);
        toast({
          title: "Error",
          description: "Failed to load product details. Please try again later.",
          variant: "destructive",
        });
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    if (!product) return;
    const image = colorImageMap[color];
    if (image) {
      const index = product.images.findIndex((img) => img === image);
      if (index !== -1) {
        setSelectedImage(index);
        resetZoom();
      }
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedColor && product.colors.length > 0) {
      alert("Please select a color");
      return;
    }
    if (!selectedSize && product.sizes.length > 0) {
      alert("Please select a size");
      return;
    }
    addToCart(product, quantity, selectedColor, selectedSize);
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const handleWishlist = () => {
    if (!product) return;
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

  if (loading) {
    return <div className="container px-4 py-12 text-center">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="container px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
        <p className="mb-6">Sorry, the product you are looking for does not exist.</p>
        <Link to="/products">
          <Button>Back to Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 text-sm text-gray-500">
        <Link to="/" className="hover:text-navy">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:text-navy">Products</Link>
        <span className="mx-2">/</span>
        <Link to={`/category/${product.category}`} className="hover:text-navy capitalize">
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-700">{product.name}</span>
      </div>

      {/* Product Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div 
            className="aspect-square rounded-lg overflow-hidden border relative"
            ref={zoomContainerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={resetZoom}
          >
            {product.images.length > 0 ? (
              <>
                <img
                  ref={imageRef}
                  src={getImageUrl(product.images[selectedImage])}
                  alt={product.name}
                  className={`w-full h-full object-cover transition-transform duration-200 ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
                  style={{
                    transform: isZoomed ? `scale(${zoomLevel})` : 'scale(1)',
                    transformOrigin: `${zoomPosition.x * 100}% ${zoomPosition.y * 100}%`
                  }}
                  onError={e => {
                    console.error("Image failed to load:", e.currentTarget.src);
                    e.currentTarget.src = "/no-image.svg";
                  }}
                />
                <div className="absolute bottom-4 right-4 flex gap-2">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleZoomIn}
                    className="bg-white/80 hover:bg-white"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleZoomOut}
                    className="bg-white/80 hover:bg-white"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <img
                src="/no-image.svg"
                alt="No image"
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto py-2">
            {product.images.map((image, index) => (
              <div
                key={index}
                className={`cursor-pointer border rounded w-20 h-20 flex-shrink-0 ${
                  selectedImage === index ? "border-navy border-2" : "border-gray-200"
                }`}
                onClick={() => {
                  setSelectedImage(index);
                  resetZoom();
                }}
              >
                <img
                  src={getImageUrl(image)}
                  alt={`${product.name} ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={e => {
                    console.error("Thumbnail image failed to load:", e.currentTarget.src);
                    e.currentTarget.src = "/no-image.svg";
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

          {/* Price */}
          <div className="flex items-center gap-2 mb-4">
            {product.discountPrice ? (
              <>
                <span className="text-2xl font-bold text-navy">{formatPrice(product.discountPrice)}</span>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                  {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% Off
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-navy">{formatPrice(product.price)}</span>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center text-amber-400">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-xl">{i < Math.floor(product.rating) ? "★" : "☆"}</span>
              ))}
            </div>
            <span className="text-gray-500">{product.rating} ({product.reviews} reviews)</span>
          </div>

          {/* Description */}
          <p className="text-gray-700 mb-6">{product.description}</p>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mb-6">
              <h3 className="font-medium mb-2">Colors</h3>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <div
                    key={color}
                    className="w-8 h-8 rounded-full border-2 cursor-pointer"
                    style={{
                      backgroundColor: color,
                      borderColor: selectedColor === color ? "#1e3a8a" : "#ccc",
                      boxShadow: selectedColor === color ? "0 0 0 2px #1e3a8a" : "none",
                    }}
                    onClick={() => handleColorSelect(color)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium">Size</h3>
                <button className="text-navy text-sm hover:underline">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <div
                    key={size}
                    className={`px-4 py-2 border rounded-md text-sm cursor-pointer ${
                      selectedSize === size ? "bg-navy text-white border-navy" : "bg-white text-gray-700 border-gray-300 hover:border-navy"
                    }`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <h3 className="font-medium mb-2">Quantity</h3>
            <div className="flex items-center border rounded-md w-32">
              <button
                className="px-3 py-2 text-gray-600 hover:text-navy"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </button>
              <div className="flex-1 text-center">{quantity}</div>
              <button
                className="px-3 py-2 text-gray-600 hover:text-navy"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 mb-8">
            <Button size="lg" className="flex-1" onClick={handleAddToCart}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
            <Button
              size="lg"
              variant={isInWishlist(product.id) ? "outline" : "secondary"}
              onClick={handleWishlist}
            >
              <Heart className="mr-2 h-5 w-5" />
              {isInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
            </Button>
          </div>

          {/* Additional Info */}
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-center gap-2">
              <Truck className="w-4 h-4" /> Free Shipping on orders over ₹499
            </li>
            <li className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> 30-Day Return Policy
            </li>
            <li className="flex items-center gap-2">
              <Shield className="w-4 h-4" /> Secure Payment
            </li>
            <li className="flex items-center gap-2">
              <Share2 className="w-4 h-4" /> Share this product
            </li>
          </ul>
        </div>
      </div>

      {/* Product Tabs */}
      <div className="mb-12">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab("highlights")}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === "highlights"
                  ? "border-navy text-navy"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Highlights
            </button>
            <button
              onClick={() => setActiveTab("specifications")}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === "specifications"
                  ? "border-navy text-navy"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Specifications
            </button>
            <button
              onClick={() => setActiveTab("details")}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === "details"
                  ? "border-navy text-navy"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Details
            </button>
          </nav>
        </div>

        <div className="py-6">
          {activeTab === "highlights" && (
            <div className="prose max-w-none">
              <h3 className="text-xl font-semibold mb-4">Product Highlights</h3>
              <ul className="space-y-2">
                {product.highlights?.length > 0 ? (
                  product.highlights.map((highlight, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))
                ) : (
                  <li>No highlights available for this product.</li>
                )}
              </ul>
            </div>
          )}

          {activeTab === "specifications" && (
            <div className="prose max-w-none">
              <h3 className="text-xl font-semibold mb-4">Technical Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.specifications && Object.keys(product.specifications).length > 0 ? (
                  Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="border-b pb-2">
                      <dt className="font-medium text-gray-700">{key}</dt>
                      <dd className="mt-1 text-gray-500">{value}</dd>
                    </div>
                  ))
                ) : (
                  <p>No specifications available for this product.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "details" && (
            <div className="prose max-w-none">
              <h3 className="text-xl font-semibold mb-4">Product Details</h3>
              {product.details ? (
                <div className="whitespace-pre-line">
                  {product.details}
                </div>
              ) : (
                <p>No detailed description available.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;