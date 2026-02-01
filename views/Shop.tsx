
import React, { useState, useEffect } from 'react';
import { ShoppingCart, X, Plus, Minus, CreditCard, CheckCircle, Package, Edit2, Archive, DollarSign, Tag, Trash2, AlertTriangle } from 'lucide-react';
import { MOCK_PRODUCTS } from '../constants';
import { CartItem, Product, User, Order, UserRole } from '../types';

interface ShopProps {
  user: User;
}

export const Shop: React.FC<ShopProps> = ({ user }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<{[key: number]: string}>({});
  
  // Trainer: Add Product State
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Protein');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&q=80&w=400');
  const [newProdVariants, setNewProdVariants] = useState<string[]>(['1kg']);
  
  // Checkout States: 'NONE' | 'FORM' | 'SUCCESS'
  const [checkoutStep, setCheckoutStep] = useState<'NONE' | 'FORM' | 'SUCCESS'>('NONE');
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'Cash'>('Card');
  
  // Payment Form States
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Delete Confirmation State
  const [productToDelete, setProductToDelete] = useState<number | null>(null);

  // Load Products
  useEffect(() => {
    const storedProds = localStorage.getItem('avengers_products');
    if (storedProds) {
        setProducts(JSON.parse(storedProds));
    } else {
        setProducts(MOCK_PRODUCTS);
    }
  }, []);

  // Save Products helper
  const saveProducts = (newProducts: Product[]) => {
      setProducts(newProducts);
      localStorage.setItem('avengers_products', JSON.stringify(newProducts));
  };

  const handleVariantChange = (productId: number, variant: string) => {
    setSelectedVariants(prev => ({
        ...prev,
        [productId]: variant
    }));
  };

  // Helper to get price for a specific variant
  const getPriceForVariant = (product: Product, variant: string): number => {
      if (product.variantPricing && product.variantPricing[variant]) {
          return product.variantPricing[variant];
      }
      return product.price; // Fallback to base price
  };

  const addToCart = (product: Product) => {
    if (!product.inStock) return;

    const variant = selectedVariants[product.id] || product.variants[0];
    const finalPrice = getPriceForVariant(product, variant);
    const cartItemId = `${product.id}-${variant}`; // Unique ID based on product AND variant

    setCart(prev => {
      // Find item with same ID AND same variant
      const existing = prev.find(item => item.id === product.id && item.selectedVariant === variant);
      if (existing) {
        return prev.map(item => 
          (item.id === product.id && item.selectedVariant === variant) 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
        );
      }
      // CRITICAL: Use finalPrice here instead of product.price
      return [...prev, { ...product, price: finalPrice, quantity: 1, selectedVariant: variant }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: number, variant: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.selectedVariant === variant) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const toggleStockStatus = (productId: number) => {
      if (user.role !== UserRole.TRAINER) return;
      const updated = products.map(p => 
        p.id === productId ? { ...p, inStock: !p.inStock } : p
      );
      saveProducts(updated);
  };

  // Step 1: Trigger the modal
  const promptDeleteProduct = (productId: number) => {
      if (user.role !== UserRole.TRAINER) return;
      setProductToDelete(productId);
  };

  // Step 2: Actually delete
  const confirmDeleteProduct = () => {
      if (productToDelete === null) return;
      const updated = products.filter(p => p.id !== productToDelete);
      saveProducts(updated);
      setProductToDelete(null);
  };

  const handleAddProduct = (e: React.FormEvent) => {
      e.preventDefault();

      const basePrice = parseFloat(newProdPrice);
      const variants = newProdVariants;
      
      // Auto-generate pricing based on simple number extraction logic
      // Assuming the basePrice is for the FIRST variant in the list
      const variantPricing: { [key: string]: number } = {};
      
      if (variants.length > 0) {
          const firstVariant = variants[0];
          variantPricing[firstVariant] = basePrice;

          // Extract number from first variant (e.g., "1" from "1kg")
          const baseMatch = firstVariant.match(/(\d+(\.\d+)?)/);
          const baseValue = baseMatch ? parseFloat(baseMatch[0]) : 1;

          // Calculate others
          for (let i = 1; i < variants.length; i++) {
              const v = variants[i];
              const match = v.match(/(\d+(\.\d+)?)/);
              if (match) {
                  const val = parseFloat(match[0]);
                  // Ratio based calculation: (Target / Base) * Price
                  const estimated = (val / baseValue) * basePrice;
                  // Round to nice number (e.g. 99 at end)
                  variantPricing[v] = Math.ceil(estimated); 
              } else {
                  variantPricing[v] = basePrice; // Fallback
              }
          }
      }

      const newProduct: Product = {
          id: Date.now(),
          name: newProdName,
          price: basePrice,
          category: newProdCategory,
          image: newProdImage,
          inStock: true,
          variants: variants,
          variantPricing: variantPricing
      };
      
      saveProducts([newProduct, ...products]);
      setIsAddProductOpen(false);
      // Reset form
      setNewProdName('');
      setNewProdPrice('');
      setNewProdVariants(['1kg']);
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create the Order Object
    const newOrder: Order = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        items: [...cart],
        total: total,
        paymentMethod: paymentMethod,
        date: new Date().toLocaleDateString(),
        status: 'Completed'
    };

    // Save to LocalStorage
    const existingOrdersStr = localStorage.getItem('avengers_orders');
    const existingOrders: Order[] = existingOrdersStr ? JSON.parse(existingOrdersStr) : [];
    localStorage.setItem('avengers_orders', JSON.stringify([newOrder, ...existingOrders]));

    // Simulate payment processing
    setTimeout(() => {
        setCheckoutStep('SUCCESS');
    }, 1000);
  };

  return (
    <div className="relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Supplement Store</h1>
          <p className="text-gray-500">Premium quality supplements for your growth.</p>
        </div>
        
        <div className="flex items-center gap-3">
            {user.role === UserRole.TRAINER && (
                <button 
                    onClick={() => setIsAddProductOpen(true)}
                    className="flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" /> Add Product
                </button>
            )}
            
            <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
            <ShoppingCart className="w-6 h-6" />
            {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
            )}
            </button>
        </div>
      </div>

      {/* Trainer Add Product Modal */}
      {isAddProductOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
             <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-scale-in">
                 <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xl font-bold text-gray-900">Add New Product</h3>
                     <button onClick={() => setIsAddProductOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
                 </div>
                 <form onSubmit={handleAddProduct} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                         <input required type="text" value={newProdName} onChange={e => setNewProdName(e.target.value)} className="w-full border rounded-lg px-3 py-2" placeholder="e.g. Vegan Protein" />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Base Price (for 1st variant)</label>
                            <input required type="number" step="0.01" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} className="w-full border rounded-lg px-3 py-2" placeholder="2999" />
                         </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select value={newProdCategory} onChange={e => setNewProdCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2">
                                <option>Protein</option>
                                <option>Energy</option>
                                <option>Recovery</option>
                                <option>Strength</option>
                                <option>Health</option>
                                <option>Accessories</option>
                            </select>
                         </div>
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Variants (comma separated)</label>
                         <input 
                             type="text" 
                             placeholder="1kg, 2kg, 5kg" 
                             className="w-full border rounded-lg px-3 py-2"
                             onBlur={(e) => {
                                 const val = e.target.value;
                                 if(val) setNewProdVariants(val.split(',').map(s => s.trim()));
                             }}
                         />
                         <p className="text-xs text-gray-500 mt-1">
                             <span className="font-bold">Note:</span> Prices for other variants will be auto-calculated based on weights found in the name.
                         </p>
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                         <input type="text" value={newProdImage} onChange={e => setNewProdImage(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
                     </div>
                     <button type="submit" className="w-full bg-primary-600 text-white font-bold py-3 rounded-lg hover:bg-primary-700 mt-2">Add Product</button>
                 </form>
             </div>
          </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => {
            // Determine current selected variant and its price
            const currentVariant = selectedVariants[product.id] || product.variants[0];
            const currentPrice = getPriceForVariant(product, currentVariant);

            return (
                <div key={product.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden group hover:shadow-md transition-shadow relative ${!product.inStock ? 'border-gray-200 opacity-90' : 'border-gray-100'}`}>
                    
                    {/* Out of Stock Overlay */}
                    {!product.inStock && (
                        <div className="absolute inset-0 z-10 bg-white/60 flex items-center justify-center pointer-events-none">
                            <div className="bg-gray-900 text-white px-4 py-2 rounded-lg font-bold shadow-lg transform -rotate-12">
                                OUT OF STOCK
                            </div>
                        </div>
                    )}

                    {/* Trainer Controls */}
                    {user.role === UserRole.TRAINER && (
                        <div className="absolute top-2 right-2 z-20 flex space-x-2">
                            <button 
                                onClick={() => promptDeleteProduct(product.id)}
                                className="p-2 rounded-full shadow-sm text-xs font-bold transition-colors bg-white text-red-500 hover:bg-red-50 hover:text-red-700 border border-gray-100"
                                title="Delete Product"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => toggleStockStatus(product.id)}
                                className={`p-2 rounded-full shadow-sm text-xs font-bold transition-colors ${product.inStock ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-green-100 text-green-600 hover:bg-green-200'}`}
                                title={product.inStock ? "Mark Out of Stock" : "Mark In Stock"}
                            >
                                {product.inStock ? <Archive className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                            </button>
                        </div>
                    )}

                    <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img 
                        src={product.image} 
                        alt={product.name} 
                        className={`w-full h-full object-cover transition-transform duration-300 ${product.inStock ? 'group-hover:scale-105' : 'grayscale'}`}
                    />
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-semibold text-gray-700 z-10">
                        {product.category}
                    </div>
                    </div>
                    <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-1 truncate" title={product.name}>{product.name}</h3>
                    
                    {/* Variants Dropdown */}
                    <div className="mt-2 mb-3">
                        <label className="text-xs text-gray-500 uppercase font-bold">Size / Weight</label>
                        <select 
                            disabled={!product.inStock}
                            className="w-full mt-1 border-gray-200 rounded-md text-sm py-1 focus:ring-primary-500 focus:border-primary-500 bg-gray-50"
                            value={currentVariant}
                            onChange={(e) => handleVariantChange(product.id, e.target.value)}
                        >
                            {product.variants.map((v, i) => (
                                <option key={i} value={v}>
                                    {v} {product.variantPricing && `(₹${product.variantPricing[v]})`}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                        {/* Dynamic Price Display */}
                        <span className="text-lg font-bold text-primary-600">₹{currentPrice.toFixed(2)}</span>
                        
                        <button 
                        disabled={!product.inStock}
                        onClick={() => addToCart(product)}
                        className={`px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors ${
                            product.inStock 
                            ? 'bg-gray-900 hover:bg-primary-600' 
                            : 'bg-gray-300 cursor-not-allowed'
                        }`}
                        >
                        {product.inStock ? 'Add to Cart' : 'Sold Out'}
                        </button>
                    </div>
                    </div>
                </div>
            );
        })}
      </div>

      {/* Cart Drawer */}
      {isCartOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white shadow-xl transform transition-transform duration-300 ease-out">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Your Cart</h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>Your cart is empty</p>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div key={`${item.id}-${item.selectedVariant}`} className="flex items-center space-x-4">
                      <img src={item.image} alt="" className="w-16 h-16 rounded-md object-cover bg-gray-100" />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{item.name}</h4>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{item.selectedVariant}</span>
                        <div className="flex items-center space-x-3 mt-2">
                          <button 
                            onClick={() => updateQuantity(item.id, item.selectedVariant, -1)}
                            className="p-1 rounded bg-gray-100 hover:bg-gray-200"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.selectedVariant, 1)}
                            className="p-1 rounded bg-gray-100 hover:bg-gray-200"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="font-bold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-gray-100 bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-500">Total</span>
                  <span className="text-2xl font-bold text-gray-900">₹{total.toFixed(2)}</span>
                </div>
                <button 
                  disabled={cart.length === 0}
                  onClick={() => {
                      setCheckoutStep('FORM');
                      setIsCartOpen(false);
                  }}
                  className="w-full py-3 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                >
                  Checkout <CreditCard className="ml-2 w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete !== null && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-scale-in text-center">
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Product?</h3>
                <p className="text-gray-500 mb-6 text-sm">
                    Are you sure you want to permanently delete this product? This action cannot be undone.
                </p>
                <div className="flex space-x-3">
                    <button 
                        onClick={() => setProductToDelete(null)}
                        className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={confirmDeleteProduct}
                        className="flex-1 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors shadow-md shadow-red-200"
                    >
                        Yes, Delete
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutStep !== 'NONE' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
             
             <div className="flex justify-end">
                <button onClick={() => setCheckoutStep('NONE')} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                </button>
             </div>

             {checkoutStep === 'FORM' && (
                <div className="animate-fade-in">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Payment Details</h3>
                    <p className="text-gray-500 mb-6 text-sm">You are paying <span className="font-bold text-gray-900">₹{total.toFixed(2)}</span></p>
                    
                    {/* Payment Method Selector */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <button 
                            type="button"
                            onClick={() => setPaymentMethod('Card')}
                            className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${paymentMethod === 'Card' ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-400'}`}
                        >
                            <CreditCard className="w-6 h-6 mb-1" />
                            <span className="text-sm font-bold">Card</span>
                        </button>
                        <button 
                            type="button"
                            onClick={() => setPaymentMethod('Cash')}
                            className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${paymentMethod === 'Cash' ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-400'}`}
                        >
                            <DollarSign className="w-6 h-6 mb-1" />
                            <span className="text-sm font-bold">Cash / COD</span>
                        </button>
                    </div>

                    <form onSubmit={handlePayment} className="space-y-4">
                        {paymentMethod === 'Card' ? (
                            <>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Cardholder Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={cardName}
                                        onChange={(e) => setCardName(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Card Number</label>
                                    <div className="relative">
                                        <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input 
                                            type="text" 
                                            required
                                            value={cardNumber}
                                            onChange={(e) => setCardNumber(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                            placeholder="0000 0000 0000 0000"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Expiry</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={expiry}
                                            onChange={(e) => setExpiry(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                            placeholder="MM/YY"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">CVV</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={cvv}
                                            onChange={(e) => setCvv(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                            placeholder="123"
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="bg-gray-50 p-4 rounded-lg text-center border border-gray-100">
                                <Package className="w-10 h-10 mx-auto text-primary-600 mb-2" />
                                <p className="text-gray-900 font-medium">Pay on Delivery</p>
                                <p className="text-sm text-gray-500">Please have the exact amount ready.</p>
                            </div>
                        )}

                        <button 
                            type="submit"
                            className="w-full py-3 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800 transition-colors mt-2"
                        >
                            {paymentMethod === 'Card' ? `Pay ₹${total.toFixed(2)}` : 'Confirm Order'}
                        </button>
                    </form>
                </div>
             )}

             {checkoutStep === 'SUCCESS' && (
                <div className="text-center animate-fade-in py-4">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">Order Confirmed!</h3>
                    <p className="text-gray-500 mt-2 mb-6">
                        {paymentMethod === 'Cash' ? 'Please pay upon delivery.' : 'Payment processed successfully.'}
                    </p>
                    
                    <button 
                        onClick={() => {
                            setCart([]);
                            setCheckoutStep('NONE');
                            setIsCartOpen(false);
                            // Reset form
                            setCardName('');
                            setCardNumber('');
                            setExpiry('');
                            setCvv('');
                        }}
                        className="w-full py-3 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700 transition-colors"
                    >
                        Return to Shop
                    </button>
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};
