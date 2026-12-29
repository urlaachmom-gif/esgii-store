import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { supabase } from './supabaseClient';

import product1 from './products/product1.jpg';
import product2 from './products/product2.jpg';
import product3 from './products/product3.jpg';
import product4 from './products/product4.jpg';
import product5 from './products/product5.jpg';

const ADMIN_UID = 'b795ded6-85ec-4c88-bb75-36382acd4f9b';

const defaultImages = [product1, product2, product3, product4, product5];

const defaultProducts = [
  { id: 'local-1', name: 'Эсгий гутал №1', description: 'Монгол эсгий урлалаар бүтээсэн өвөрмөц загвар.', price: 169900, image_url: product1, sizes: [], colors: [], stock: 0, active: true },
  { id: 'local-2', name: 'Эсгий гутал №2', description: 'Өдөр тутам өмсөхөд тохиромжтой загвар.', price: 169900, image_url: product2, sizes: [], colors: [], stock: 0, active: true },
  { id: 'local-3', name: 'Эсгий гутал №3', description: 'Өнгөлөг, содон төрхтэй эсгий загвар.', price: 169900, image_url: product3, sizes: [], colors: [], stock: 0, active: true },
  { id: 'local-4', name: 'Эсгий гутал №4', description: 'Гар урлалын өвөрмөц хийцтэй загвар.', price: 169900, image_url: product4, sizes: [], colors: [], stock: 0, active: true },
  { id: 'local-5', name: 'Эсгий гутал №5', description: 'Монгол хэв маягийг орчин үеийн загварт шингээв.', price: 169900, image_url: product5, sizes: [], colors: [], stock: 0, active: true },
];

const sizeOptions = [
  '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33',
  '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'
];

const statusOptions = ['Шинэ', 'Холбогдсон', 'Бэлтгэж байна', 'Хүргэгдсэн'];

const formatPrice = (price) =>
  `${Number(price || 0).toLocaleString('mn-MN')}₮`;

function App() {
  const isAdminPage = window.location.pathname === '/admin';

  const [products, setProducts] = useState(defaultProducts);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [adminTab, setAdminTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');

  const [editingProduct, setEditingProduct] = useState(null);
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');
  const [productSizes, setProductSizes] = useState('');
  const [productColors, setProductColors] = useState('');
  const [productImage, setProductImage] = useState(null);
  const [productPreview, setProductPreview] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  const isAdmin = session?.user?.id === ADMIN_UID;

  const activeProducts = useMemo(
    () => products.filter((product) => product.active !== false),
    [products]
  );

  useEffect(() => {
    loadProducts();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setAuthLoading(false);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadOrders();
      loadProducts();
    }
  }, [isAdmin]);

  async function loadProducts() {
    setProductsLoading(true);

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Products loading error:', error);
      setProducts(defaultProducts);
    } else {
      const savedProducts = data || [];
      const savedNames = new Set(savedProducts.map((p) => p.name));

      const remainingDefaults = defaultProducts.filter(
        (p) => !savedNames.has(p.name)
      );

      setProducts([...savedProducts, ...remainingDefaults]);
    }

    setProductsLoading(false);
  }

  async function loadOrders() {
    setOrdersLoading(true);

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setAdminMessage('Захиалгуудыг уншихад алдаа гарлаа: ' + error.message);
    } else {
      setOrders(data || []);
    }

    setOrdersLoading(false);
  }

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoginError('Нэвтрэхэд алдаа гарлаа. ' + error.message);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
    window.location.href = '/';
  }

  function openOrder(product) {
    const availableStock = Math.max(0, Number(product.stock) || 0);
    if (availableStock < 1) {
      setOrderMessage('Уучлаарай, энэ бүтээгдэхүүний үлдэгдэл дууссан байна.');
      setSelectedProduct(null);
      return;
    }

    setSelectedProduct(product);
    setSelectedSize('');
    setSelectedColor('');
    setQuantity(1);
    setOrderMessage('');

    setTimeout(() => {
      document.getElementById('order-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);
  }

  async function submitOrder(event) {
    event.preventDefault();

    if (!selectedProduct) {
      setOrderMessage('Эхлээд бүтээгдэхүүнээ сонгоно уу.');
      return;
    }

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setOrderMessage('Нэр, утас, хаягаа бүрэн оруулна уу.');
      return;
    }

    if (!selectedSize) {
      setOrderMessage('Размер сонгоно уу.');
      return;
    }

    const availableStock = Math.max(0, Number(selectedProduct.stock) || 0);
    const requestedQuantity = Math.floor(Number(quantity));

    if (availableStock < 1) {
      setOrderMessage('Уучлаарай, энэ бүтээгдэхүүний үлдэгдэл дууссан байна.');
      return;
    }

    if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
      setOrderMessage('Захиалах тоо ширхэгээ зөв оруулна уу.');
      return;
    }

    if (requestedQuantity > availableStock) {
      setOrderMessage(`Үлдэгдэл ${availableStock} ширхэг байна. Тоо ширхэгээ багасгана уу.`);
      setQuantity(availableStock);
      return;
    }

    setSubmitting(true);
    setOrderMessage('');

    const { error } = await supabase.from('orders').insert({
      customer_name: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      product_name: selectedProduct.name,
      size: selectedSize,
      color: selectedColor || 'Сонгоогүй',
      quantity: requestedQuantity,
      total_price: Number(selectedProduct.price) * requestedQuantity,
      status: 'Шинэ',
    });

    if (error) {
      setOrderMessage('Захиалга илгээхэд алдаа гарлаа. Дахин оролдоно уу.');
    } else {
      setOrderMessage('Таны захиалга амжилттай бүртгэгдлээ. Баярлалаа!');
      setCustomerName('');
      setPhone('');
      setAddress('');
      setSelectedProduct(null);
      setSelectedSize('');
      setSelectedColor('');
      setQuantity(1);
    }

    setSubmitting(false);
  }

  async function updateOrderStatus(orderId, status) {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) {
      setAdminMessage('Төлөв шинэчлэхэд алдаа гарлаа: ' + error.message);
    } else {
      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );
      setAdminMessage('Захиалгын төлөв шинэчлэгдлээ.');
    }
  }

  function resetProductForm() {
    setEditingProduct(null);
    setProductName('');
    setProductDescription('');
    setProductPrice('');
    setProductStock('');
    setProductSizes('');
    setProductColors('');
    setProductImage(null);
    setProductPreview('');
  }

  function editProduct(product) {
    setEditingProduct(product);
    setProductName(product.name || '');
    setProductDescription(product.description || '');
    setProductPrice(String(product.price || ''));
    setProductStock(String(product.stock || 0));
    setProductSizes((product.sizes || []).join(', '));
    setProductColors((product.colors || []).join(', '));
    setProductPreview(product.image_url || '');
    setProductImage(null);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAdminMessage('Зөвхөн зураг оруулна уу.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAdminMessage('Зургийн хэмжээ 5MB-аас бага байх ёстой.');
      return;
    }

    setProductImage(file);
    setProductPreview(URL.createObjectURL(file));
  }

  async function saveProduct(event) {
    event.preventDefault();

    if (!productName.trim() || !productPrice) {
      setAdminMessage('Бүтээгдэхүүний нэр болон үнийг оруулна уу.');
      return;
    }

    setSavingProduct(true);
    setAdminMessage('');

    let imageUrl = editingProduct?.image_url || '';

    if (productImage) {
      const fileExt = productImage.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, productImage, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        setAdminMessage('Зураг оруулахад алдаа гарлаа: ' + uploadError.message);
        setSavingProduct(false);
        return;
      }

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      imageUrl = data.publicUrl;
    }

    const productData = {
      name: productName.trim(),
      description: productDescription.trim(),
      price: Number(productPrice),
      image_url: imageUrl,
      sizes: productSizes.split(',').map((item) => item.trim()).filter(Boolean),
      colors: productColors.split(',').map((item) => item.trim()).filter(Boolean),
      stock: Math.max(0, Number(productStock) || 0),
      active: editingProduct ? editingProduct.active !== false : true,
    };

    let result;

    if (
      editingProduct &&
      !String(editingProduct.id).startsWith('local-')
    ) {
      result = await supabase
        .from('products')
        .update(productData)
        .eq('id', editingProduct.id);
    } else {
      result = await supabase
        .from('products')
        .insert(productData);
    }

    if (result.error) {
      setAdminMessage('Хадгалахад алдаа гарлаа: ' + result.error.message);
    } else {
      setAdminMessage('Бүтээгдэхүүн амжилттай хадгалагдлаа.');
      resetProductForm();
      await loadProducts();
    }

    setSavingProduct(false);
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `"${product.name}" бүтээгдэхүүнийг устгах уу?`
    );

    if (!confirmed) return;

    if (String(product.id).startsWith('local-')) {
      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );
      setAdminMessage('Бүтээгдэхүүнийг жагсаалтаас хаслаа.');
      return;
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id);

    if (error) {
      setAdminMessage('Устгахад алдаа гарлаа: ' + error.message);
    } else {
      setAdminMessage('Бүтээгдэхүүн устгагдлаа.');
      await loadProducts();
    }
  }

  async function toggleProduct(product) {
    if (String(product.id).startsWith('local-')) {
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? { ...item, active: !item.active }
            : item
        )
      );
      return;
    }

    const { error } = await supabase
      .from('products')
      .update({ active: !product.active })
      .eq('id', product.id);

    if (error) {
      setAdminMessage('Төлөв өөрчлөхөд алдаа гарлаа: ' + error.message);
    } else {
      await loadProducts();
    }
  }

  if (isAdminPage) {
    if (authLoading) {
      return <div className="loading-screen">Уншиж байна...</div>;
    }

    if (!isAdmin) {
      return (
        <main className="admin-login-page">
          <form className="admin-login-card" onSubmit={handleLogin}>
            <span className="eyebrow">ESGII STORE</span>
            <h1>Админ нэвтрэх</h1>
            <p>Дэлгүүрийн удирдлагын хэсэг</p>

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email хаяг"
              required
            />

            <label>Нууц үг</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Нууц үг"
              required
            />

            {loginError && <p className="error-message">{loginError}</p>}

            <button className="primary-button" type="submit">
              Нэвтрэх
            </button>
            <a href="/">Дэлгүүр рүү буцах</a>
          </form>
        </main>
      );
    }

    return (
      <main className="admin-page">
        <header className="admin-topbar">
          <a href="/" className="brand-name">ESGII<span>.</span></a>
          <div>
            <span>Удирдлагын хэсэг</span>
            <button className="logout-button" onClick={handleLogout}>
              Гарах
            </button>
          </div>
        </header>

        <section className="admin-content">
          <div className="admin-heading">
            <span className="eyebrow">STORE MANAGEMENT</span>
            <h1>Дэлгүүрийн удирдлага</h1>
            <p>Бүтээгдэхүүн болон захиалгуудаа нэг дор удирдаарай.</p>
          </div>

          <div className="admin-tabs">
            <button
              className={adminTab === 'orders' ? 'active' : ''}
              onClick={() => setAdminTab('orders')}
            >
              Захиалгууд ({orders.length})
            </button>
            <button
              className={adminTab === 'products' ? 'active' : ''}
              onClick={() => setAdminTab('products')}
            >
              Бүтээгдэхүүн ({products.length})
            </button>
          </div>

          {adminMessage && (
            <div className="admin-message">{adminMessage}</div>
          )}

          {adminTab === 'orders' && (
            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Захиалгын жагсаалт</h2>
                  <p>Хэрэглэгчдийн ирүүлсэн захиалгууд</p>
                </div>
                <button className="secondary-button" onClick={loadOrders}>
                  Шинэчлэх
                </button>
              </div>

              {ordersLoading ? (
                <p>Захиалгуудыг уншиж байна...</p>
              ) : orders.length === 0 ? (
                <div className="empty-state">Одоогоор захиалга алга байна.</div>
              ) : (
                <div className="admin-order-list">
                  {orders.map((order) => (
                    <article className="admin-order-card" key={order.id}>
                      <div className="order-card-top">
                        <span className="order-number">
                          #{String(order.id).slice(0, 8)}
                        </span>
                        <span className="order-date">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleString('mn-MN')
                            : ''}
                        </span>
                      </div>

                      <h3>{order.customer_name}</h3>
                      <a href={`tel:${order.phone}`}>{order.phone}</a>
                      <p>{order.address}</p>

                      <div className="order-product-info">
                        <strong>{order.product_name}</strong>
                        <span>Размер: {order.size}</span>
                        <span>Өнгө: {order.color}</span>
                        <span>Тоо ширхэг: {order.quantity}</span>
                        <strong>{formatPrice(order.total_price)}</strong>
                      </div>

                      <label>Захиалгын төлөв</label>
                      <select
                        value={order.status || 'Шинэ'}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {adminTab === 'products' && (
            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>{editingProduct ? 'Бүтээгдэхүүн засах' : 'Шинэ бүтээгдэхүүн'}</h2>
                  <p>Зураг, үнэ, размер, өнгө болон үлдэгдлээ удирдана.</p>
                </div>
              </div>

              <form className="product-editor" onSubmit={saveProduct}>
                <label>Бүтээгдэхүүний нэр *</label>
                <input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Жишээ: Монгол эсгий гутал"
                  required
                />

                <label>Тайлбар</label>
                <textarea
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  placeholder="Бүтээгдэхүүний тайлбар..."
                  rows="3"
                />

                <div className="editor-grid">
                  <div>
                    <label>Үнэ (₮) *</label>
                    <input
                      type="number"
                      min="0"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label>Үлдэгдэл</label>
                    <input
                      type="number"
                      min="0"
                      value={productStock}
                      onChange={(e) => setProductStock(e.target.value)}
                    />
                  </div>
                </div>

                <label>Размерууд (таслалаар тусгаарлана)</label>
                <input
                  value={productSizes}
                  onChange={(e) => setProductSizes(e.target.value)}
                  placeholder="36, 37, 38, 39, 40"
                />

                <label>Өнгөнүүд (таслалаар тусгаарлана)</label>
                <input
                  value={productColors}
                  onChange={(e) => setProductColors(e.target.value)}
                  placeholder="Цагаан, Бор, Хар"
                />

                <label>Бүтээгдэхүүний зураг</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {productPreview && (
                  <img
                    className="product-editor-preview"
                    src={productPreview}
                    alt="Бүтээгдэхүүний зураг"
                  />
                )}

                <div className="editor-actions">
                  <button
                    className="primary-button"
                    type="submit"
                    disabled={savingProduct}
                  >
                    {savingProduct
                      ? 'Хадгалж байна...'
                      : editingProduct
                        ? 'Өөрчлөлт хадгалах'
                        : 'Бүтээгдэхүүн нэмэх'}
                  </button>

                  {editingProduct && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={resetProductForm}
                    >
                      Болих
                    </button>
                  )}
                </div>
              </form>

              <div className="admin-section-heading product-list-heading">
                <div>
                  <h2>Бүртгэлтэй бүтээгдэхүүн</h2>
                </div>
                <button className="secondary-button" onClick={loadProducts}>
                  Шинэчлэх
                </button>
              </div>

              {productsLoading ? (
                <p>Бүтээгдэхүүн уншиж байна...</p>
              ) : (
                <div className="admin-product-list">
                  {products.map((product, index) => (
                    <article className="admin-product-card" key={product.id}>
                      <img
                        src={product.image_url || defaultImages[index % defaultImages.length]}
                        alt={product.name}
                      />
                      <div className="admin-product-details">
                        <h3>{product.name}</h3>
                        <strong>{formatPrice(product.price)}</strong>
                        <span>Үлдэгдэл: {product.stock ?? 0}</span>
                        <span>{product.active ? 'Идэвхтэй' : 'Нуугдсан'}</span>
                      </div>
                      <div className="admin-product-actions">
                        <button onClick={() => editProduct(product)}>Засах</button>
                        <button onClick={() => toggleProduct(product)}>
                          {product.active ? 'Нуух' : 'Идэвхжүүлэх'}
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => deleteProduct(product)}
                        >
                          Устгах
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </section>
      </main>
    );
  }

  return (
    <div className="storefront">
      <header className="navbar">
        <a href="/" className="brand-name">ESGII<span>.</span></a>
        <nav>
          <a href="#products">Бүтээгдэхүүн</a>
          <a href="#about">Бидний тухай</a>
          <a href="#contact">Холбоо барих</a>
        </nav>
        <a className="nav-order" href="#products">Захиалах</a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">MONGOLIAN FELT CRAFT</span>
            <h1>Монгол өв соёл.<br /><em>Орчин үеийн мэдрэмж.</em></h1>
            <p>
              Байгалийн цэвэр эсгий, монгол ур хийц, сэтгэл шингэсэн
              бүтээлүүдийг танд хүргэж байна.
            </p>
            <a href="#products" className="primary-button">Бүтээлүүд үзэх</a>
          </div>
          <div className="hero-image">
            <img src={product1} alt="Монгол эсгий урлал" />
            <span>HANDMADE IN MONGOLIA</span>
          </div>
        </section>

        <section className="intro-strip">
          <span>Байгалийн материал</span>
          <span>Монгол ур хийц</span>
          <span>Гар урлал</span>
          <span>Сэтгэл шингэсэн бүтээл</span>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <span className="eyebrow">OUR COLLECTION</span>
            <h2>Бидний бүтээлүүд</h2>
            <p>Танд зориулан урласан онцгой загварууд.</p>
          </div>

          {productsLoading ? (
            <p className="loading-text">Бүтээгдэхүүнүүдийг уншиж байна...</p>
          ) : (
            <div className="product-grid">
              {activeProducts.map((product) => {
                const originalIndex = products.findIndex(
                  (item) => item.id === product.id
                );
                const image = product.image_url ||
                  defaultImages[Math.max(0, originalIndex) % defaultImages.length];

                return (
                  <article className="product-card" key={product.id}>
                    <button
                      className="product-image-button"
                      onClick={() => openOrder(product)}
                      aria-label={`${product.name} захиалах`}
                      disabled={Number(product.stock) < 1}
                    >
                      <img src={image} alt={product.name} />
                      <span className="image-overlay">Дэлгэрэнгүй үзэх</span>
                    </button>
                    <div className="product-card-info">
                      <div>
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>
                      </div>
                      <strong>{formatPrice(product.price)}</strong>
                      <span className={Number(product.stock) > 0 ? 'stock-label' : 'stock-label sold-out'}>
                        {Number(product.stock) > 0 ? `Үлдэгдэл: ${product.stock}` : 'Үлдэгдэл дууссан'}
                      </span>
                      <button
                        className="product-order-button"
                        onClick={() => openOrder(product)}
                        disabled={Number(product.stock) < 1}
                      >
                        {Number(product.stock) > 0 ? <>Захиалах <span>↗</span></> : 'Дууссан'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="order-section" id="order-section">
          <div className="order-intro">
            <span className="eyebrow">PERSONAL ORDER</span>
            <h2>Таны сонголт,<br /><em>бидний урлал.</em></h2>
            <p>Бүтээлээ сонгоод захиалгын мэдээллээ илгээнэ үү.</p>
          </div>

          <form className="order-form" onSubmit={submitOrder}>
            <h2>Захиалгын мэдээлэл</h2>

            <label>Сонгосон бүтээгдэхүүн</label>
            <select
              value={selectedProduct?.id || ''}
              onChange={(e) => {
                const product = activeProducts.find(
                  (item) => String(item.id) === e.target.value
                );
                setSelectedProduct(product || null);
                setSelectedSize('');
                setSelectedColor('');
                setQuantity(1);
                setOrderMessage('');
              }}
            >
              <option value="">Бүтээгдэхүүн сонгох</option>
              {activeProducts.map((product) => (
                <option key={product.id} value={product.id} disabled={Number(product.stock) < 1}>
                  {product.name} — {formatPrice(product.price)} {Number(product.stock) > 0 ? `(үлдэгдэл: ${product.stock})` : '(үлдэгдэл дууссан)'}
                </option>
              ))}
            </select>

            <label>Размер *</label>
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              required
            >
              <option value="">Размер сонгох</option>
              {sizeOptions.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>

            <label>Өнгө</label>
            {selectedProduct?.colors?.length > 0 ? (
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
              >
                <option value="">Өнгө сонгох</option>
                {selectedProduct.colors.map((color) => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            ) : (
              <input
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                placeholder="Өнгө (заавал биш)"
              />
            )}

            <label>Тоо ширхэг</label>
            <input
              type="number"
              min="1"
              max={selectedProduct ? Math.max(0, Number(selectedProduct.stock) || 0) : 1}
              value={quantity}
              disabled={!selectedProduct || Number(selectedProduct.stock) < 1}
              onChange={(e) => {
                const maxStock = Math.max(0, Number(selectedProduct?.stock) || 0);
                const nextQuantity = Math.floor(Number(e.target.value) || 1);
                setQuantity(Math.min(maxStock || 1, Math.max(1, nextQuantity)));
              }}
            />
            {selectedProduct && (
              <p className="stock-help">
                {Number(selectedProduct.stock) > 0
                  ? `Одоогийн үлдэгдэл: ${selectedProduct.stock} ширхэг`
                  : 'Уучлаарай, энэ бүтээгдэхүүн дууссан байна.'}
              </p>
            )}

            {selectedProduct && (
              <div className="order-total">
                <span>Нийт дүн</span>
                <strong>{formatPrice(selectedProduct.price * quantity)}</strong>
              </div>
            )}

            <div className="form-divider" />

            <label>Таны нэр *</label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Нэрээ оруулна уу"
              required
            />

            <label>Утасны дугаар *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Утасны дугаар"
              required
            />

            <label>Хүргэлтийн хаяг *</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Дүүрэг, хороо, дэлгэрэнгүй хаяг"
              rows="3"
              required
            />

            {orderMessage && (
              <p className="order-message">{orderMessage}</p>
            )}

            <button
              className="primary-button submit-order"
              type="submit"
              disabled={submitting || !selectedProduct || Number(selectedProduct.stock) < 1}
            >
              {submitting ? 'Илгээж байна...' : 'Захиалга илгээх'}
            </button>
          </form>
        </section>

        <section className="about-section" id="about">
          <span className="eyebrow">OUR STORY</span>
          <h2>Монгол эсгий урлалын үнэ цэнэ</h2>
          <p>
            Эртний уламжлал, байгалийн материал, орчин үеийн загварыг
            хослуулан бүтээсэн ESGII. Бид монгол ур хийцийг өдөр тутмын
            амьдралд ойртуулж, өв соёлоо шинэ өнгө төрхөөр хүргэхийг зорьдог.
          </p>
        </section>
      </main>

      <footer className="footer" id="contact">
        <a href="/" className="brand-name">ESGII<span>.</span></a>
        <p>Монгол урлал. Байгалийн мэдрэмж.</p>
        <a
          href="https://www.facebook.com/share/1dNWU2JQGY/"
          target="_blank"
          rel="noreferrer"
        >
          Facebook — Emeegiinuglaash
        </a>
        <small>© {new Date().getFullYear()} ESGII. Бүх эрх хуулиар хамгаалагдсан.</small>
      </footer>
    </div>
  );
}

export default App;