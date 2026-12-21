
import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";
import "./App.css";

const API = "https://fakestoreapi.com";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem("shopora-cart")) || [];
  } catch {
    return [];
  }
}

function Header({ cartCount, search, setSearch }) {
  return (
    <>
      <header className="top-header">
        <Link to="/" className="brand">SHOPORA<span>.</span></Link>
        <div className="search-bar">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
          />
          <span>⌕</span>
        </div>
        <Link to="/cart" className="cart-link">
          🛒 Cart <b>{cartCount}</b>
        </Link>
      </header>
      <nav className="nav-bar">
        <Link to="/">Home</Link>
        <a href="/#products">All Products</a>
        <Link to="/cart">My Cart</Link>
      </nav>
    </>
  );
}

function ProductCard({ product, addToCart }) {
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-wrap">
        <img src={product.image} alt={product.title} />
      </Link>
      <div className="product-info">
        <p className="category-tag">{product.category}</p>
        <Link to={`/product/${product.id}`} className="product-name">
          {product.title}
        </Link>
        <div className="rating">
          ★ {product.rating?.rate || "N/A"}
          <span> ({product.rating?.count || 0} reviews)</span>
        </div>
        <p className="product-price">${product.price?.toFixed(2)}</p>
        <button className="yellow-btn" onClick={() => addToCart(product)}>
          Add to Cart
        </button>
      </div>
    </article>
  );
}

function Home({ products, loading, error, addToCart, search, category, setCategory, sort, setSort }) {
  const categories = [...new Set(products.map((p) => p.category))];

  const filteredProducts = useMemo(() => {
    let result = products.filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );

    if (category !== "all") {
      result = result.filter((p) => p.category === category);
    }

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);

    return result;
  }, [products, search, category, sort]);

  return (
    <main>
      <section className="hero">
        <div>
          <p className="hero-label">WELCOME TO SHOPORA</p>
          <h1>Find Your Next<br />Favourite Thing.</h1>
          <p>Discover quality products at prices you'll love.</p>
          <a href="#products" className="hero-btn">Shop Now →</a>
        </div>
        <div className="hero-art">SHOP<br />SMART.</div>
      </section>

      <section className="catalog container" id="products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">OUR COLLECTION</p>
            <h2>Explore Products</h2>
          </div>
          <span>{filteredProducts.length} products</span>
        </div>

        <div className="filters">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option value={c} key={c}>{c}</option>
            ))}
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {loading && <div className="status">Loading products...</div>}
        {error && <div className="status error">{error}</div>}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="status">No products found. Try another search.</div>
        )}

        {!loading && !error && (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} addToCart={addToCart} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function ProductDetails({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API}/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Product not found");
        return res.json();
      })
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch(() => {
        if (active) setError("Unable to load this product.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="status">Loading product...</div>;
  if (error || !product) return <div className="status error">{error || "Product not found"}</div>;

  return (
    <main className="container">
      <Link to="/" className="back-link">← Back to products</Link>
      <section className="details-card">
        <div className="details-image">
          <img src={product.image} alt={product.title} />
        </div>
        <div className="details-content">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="rating">★ {product.rating?.rate} ({product.rating?.count} reviews)</p>
          <h2 className="details-price">${product.price.toFixed(2)}</h2>
          <h3>Description</h3>
          <p className="description">{product.description}</p>
          <button className="yellow-btn detail-btn" onClick={() => addToCart(product)}>
            Add to Cart
          </button>
        </div>
      </section>
    </main>
  );
}

function Cart({ cart, changeQuantity, removeItem }) {
  const navigate = useNavigate();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!cart.length) {
    return (
      <main className="container empty-cart">
        <div className="empty-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/" className="hero-btn">Continue Shopping</Link>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR SHOPPING BAG</p>
          <h2>Shopping Cart</h2>
        </div>
        <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} items</span>
      </div>

      <div className="cart-layout">
        <section className="cart-list">
          {cart.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.image} alt={item.title} />
              <div className="cart-item-info">
                <h3>{item.title}</h3>
                <p>${item.price.toFixed(2)} each</p>
                <button className="remove-btn" onClick={() => removeItem(item.id)}>
                  Remove
                </button>
              </div>
              <div className="quantity">
                <button onClick={() => changeQuantity(item.id, -1)} aria-label="Decrease quantity">−</button>
                <span>{item.quantity}</span>
                <button onClick={() => changeQuantity(item.id, 1)} aria-label="Increase quantity">+</button>
              </div>
              <strong>${(item.price * item.quantity).toFixed(2)}</strong>
            </article>
          ))}
        </section>

        <aside className="summary-card">
          <h3>Order Summary</h3>
          <div><span>Subtotal</span><b>${subtotal.toFixed(2)}</b></div>
          <div><span>Shipping</span><b>Free</b></div>
          <div className="grand-total"><span>Total</span><b>${subtotal.toFixed(2)}</b></div>
          <button className="yellow-btn checkout-btn" onClick={() => alert("Demo checkout completed!")}>
            Proceed to Checkout
          </button>
          <Link to="/" className="continue-link">Continue Shopping</Link>
        </aside>
      </div>
    </main>
  );
}

function NotFound() {
  return (
    <main className="container status">
      <h1>404 - Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="hero-btn">Go Home</Link>
    </main>
  );
}

function StoreApp() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(readCart);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");

  useEffect(() => {
    fetch(`${API}/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Unable to fetch products");
        return res.json();
      })
      .then(setProducts)
      .catch(() => setError("Unable to load products. Please check your internet connection and refresh."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    localStorage.setItem("shopora-cart", JSON.stringify(cart));
  }, [cart]);

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
      <Header cartCount={cartCount} search={search} setSearch={setSearch} />
      <Routes>
        <Route path="/" element={
          <Home
            products={products}
            loading={loading}
            error={error}
            addToCart={addToCart}
            search={search}
            category={category}
            setCategory={setCategory}
            sort={sort}
            setSort={setSort}
          />
        } />
        <Route path="/product/:id" element={<ProductDetails addToCart={addToCart} />} />
        <Route path="/cart" element={<Cart cart={cart} changeQuantity={changeQuantity} removeItem={removeItem} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="footer">
        <h2>SHOPORA.</h2>
        <p>Your everyday shopping destination.</p>
        <small>© 2026 SHOPORA. All rights reserved.</small>
      </footer>
    </BrowserRouter>
  );
}

export default function App() {
  return <StoreApp />;
}
