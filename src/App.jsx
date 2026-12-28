import { useState, useEffect } from 'react';
import './App.css';
import { supabase } from './supabaseClient';

import product1 from './products/product1.jpg';
import product2 from './products/product2.jpg';
import product3 from './products/product3.jpg';
import product4 from './products/product4.jpg';
import product5 from './products/product5.jpg';

const ADMIN_UID = 'b795ded6-85ec-4c88-bb75-36382acd4f9b';

const products = [
  { id: 1, name: 'Эсгий гутал №1', image: product1, price: 169900, description: 'Монгол эсгий урлалаар бүтээсэн өвөрмөц загвар.' },
  { id: 2, name: 'Эсгий гутал №2', image: product2, price: 169900, description: 'Өдөр тутам өмсөхөд тохиромжтой загвар.' },
  { id: 3, name: 'Эсгий гутал №3', image: product3, price: 169900, description: 'Өнгөлөг, содон төрхтэй эсгий загвар.' },
  { id: 4, name: 'Эсгий гутал №4', image: product4, price: 169900, description: 'Гар урлалын өвөрмөц хийцтэй загвар.' },
  { id: 5, name: 'Эсгий гутал №5', image: product5, price: 169900, description: 'Хүүхэд, гэр бүлийнхэнд зориулсан загвар.' },
];

const sizes = [
  ['22','13.5'], ['23','14'], ['24','14.5'],
  ['25','15'], ['26','16'], ['27','16.5'],
  ['28','17'], ['29','18'], ['30','18.5'],
  ['31','19'], ['32','20'], ['33','20.5'],
  ['34','21'], ['35','22'], ['36','22.5'],
  ['37','23.5'], ['38','24'], ['39','25'],
  ['40','25.5'], ['41','26'], ['42','27'],
  ['43','27.5'], ['44','28'], ['45','29'],
];

function App() {
  const isAdminPage = window.location.pathname === '/admin';

  const [selected, setSelected] = useState(products[0]);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [confirmation, setConfirmation] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!isAdminPage) return;

    let mounted = true;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        setLoginError(error.message);
      }

      setSession(data?.session || null);
      setAuthLoading(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isAdminPage]);
  useEffect(() => {
    if (!isAdminPage || !session) return;

    if (session.user.id !== ADMIN_UID) {
      supabase.auth.signOut();
      setSession(null);
      setLoginError('Энэ бүртгэл админ эрхгүй байна.');
      return;
    }

    fetchOrders();
  }, [isAdminPage, session]);

  const fetchOrders = async () => {
    setOrdersLoading(true);

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      alert('Захиалга татахад алдаа гарлаа: ' + error.message);
    } else {
      setOrders(data || []);
    }

    setOrdersLoading(false);
  };

  const loginAdmin = async (e) => {
    e.preventDefault();
    setLoginError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoginError('Нэвтрэхэд алдаа гарлаа. Имэйл, нууц үгээ шалгана уу.');
      return;
    }

    if (data.user?.id !== ADMIN_UID) {
      await supabase.auth.signOut();
      setLoginError('Энэ бүртгэл админ эрхгүй байна.');
    }
  };

  const logoutAdmin = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setOrders([]);
  };

  const updateOrderStatus = async (id, status) => {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id);

    if (error) {
      alert('Төлөв өөрчлөхөд алдаа гарлаа: ' + error.message);
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );
  };

  const selectProduct = (product) => {
    setSelected(product);
    setSize('');
    setColor('');
    setQuantity(1);
    setConfirmation(false);
  };

  const submitOrder = async (e) => {
    e.preventDefault();

    if (
      !size ||
      !color ||
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      alert('Бүх мэдээллээ бүрэн бөглөнө үү.');
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from('orders')
      .insert({
        customer_name: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        product_name: selected.name,
        size,
        color,
        quantity,
        total_price: selected.price * quantity,
        status: 'Шинэ',
      });

    setSubmitting(false);

    if (error) {
      alert('Захиалга илгээхэд алдаа гарлаа: ' + error.message);
      return;
    }

    setConfirmation(true);
  };

  if (isAdminPage) {
    if (authLoading) {
      return <div className="admin-page">Ачаалж байна...</div>;
    }

    if (!session) {
      return (
        <div className="admin-page">
          <div className="admin-login">
            <h1>ESGII.</h1>
            <h2>Админ нэвтрэх</h2>

            <form onSubmit={loginAdmin}>
              <label>Имэйл хаяг</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Имэйл хаяг"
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

              {loginError && (
                <p className="admin-error">{loginError}</p>
              )}

              <button type="submit">Нэвтрэх</button>
            </form>

            <a href="/">Дэлгүүр рүү буцах</a>
          </div>
        </div>
      );
    }

    if (session.user.id !== ADMIN_UID) {
      return (
        <div className="admin-page">
          Админ эрх шалгаж байна...
        </div>
      );
    }

    return (
      <div className="admin-page">
        <div className="admin-dashboard">
          <header className="admin-header">
            <div>
              <h1>ESGII.</h1>
              <p>Захиалгын удирдлага</p>
            </div>

            <div>
              <a href="/">Дэлгүүр харах</a>
              <button onClick={logoutAdmin}>Гарах</button>
            </div>
          </header>

          <h2>Нийт захиалга: {orders.length}</h2>

          <button onClick={fetchOrders} disabled={ordersLoading}>
            {ordersLoading ? 'Ачаалж байна...' : 'Шинэчлэх'}
          </button>

          {ordersLoading ? (
            <p>Захиалгуудыг ачаалж байна...</p>
          ) : orders.length === 0 ? (
            <p>Одоогоор захиалга алга байна.</p>
          ) : (
            <div className="admin-orders">
              {orders.map((order) => (
                <div className="admin-order-card" key={order.id}>
                  <h3>Захиалга #{order.id}</h3>

                  <p>
                    Огноо: {new Date(order.created_at).toLocaleString('mn-MN')}
                  </p>
                  <p>Нэр: {order.customer_name}</p>
                  <p>Утас: {order.phone}</p>
                  <p>Хаяг: {order.address}</p>
                  <p>Загвар: {order.product_name}</p>
                  <p>Размер: {order.size}</p>
                  <p>Өнгө: {order.color}</p>
                  <p>Тоо ширхэг: {order.quantity}</p>
                  <p>
                    Нийт үнэ: {Number(order.total_price).toLocaleString('mn-MN')}₮
                  </p>

                  <label>Захиалгын төлөв</label>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value)
                    }
                  >
                    <option value="Шинэ">Шинэ</option>
                    <option value="Холбогдсон">Холбогдсон</option>
                    <option value="Бэлтгэж байна">Бэлтгэж байна</option>
                    <option value="Хүргэгдсэн">Хүргэгдсэн</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar">
        <h2>ESGII.</h2>
        <div>
          <a href="#home">Нүүр</a>
          <a href="#product">Бүтээлүүд</a>
          <a href="#about">Бидний тухай</a>
        </div>
      </nav><section className="hero" id="home">
        <div className="hero-content">
          <p>MADE WITH LOVE · MADE IN MONGOLIA</p>
          <h1>Монгол эсгий урлалын үнэ цэнэ</h1>
          <p>
            Монгол уламжлалт эсгий урлалыг орчин үеийн загвартай
            хослуулсан өвөрмөц бүтээлүүд.
          </p>
          <a href="#product">Бүтээлүүд үзэх</a>
        </div>

        <div className="hero-image">
          <img src={product1} alt="ESGII эсгий гутал" />
        </div>
      </section>

      <section className="products-section" id="product">
        <h2>Бидний бүтээлүүд</h2>

        <div className="product-grid">
          {products.map((product) => (
            <div
              className={`product-card ${
                selected.id === product.id ? 'selected-product' : ''
              }`}
              key={product.id}
              onClick={() => selectProduct(product)}
            >
              <img
                src={product.image}
                alt={product.name}
                onClick={(e) => {
                  e.stopPropagation();
                  setImagePreview(product);
                }}
              />

              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <strong>
                {product.price.toLocaleString('mn-MN')}₮
              </strong>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  selectProduct(product);
                  document.getElementById('order')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }}
              >
                Загвар сонгох
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="order-section" id="order">
        <div className="order-product">
          <img
            src={selected.image}
            alt={selected.name}
            onClick={() => setImagePreview(selected)}
          />

          <h2>{selected.name}</h2>
          <p>{selected.description}</p>
          <h3>{selected.price.toLocaleString('mn-MN')}₮</h3>
        </div>

        <div className="order-form">
          <form className="order-details" onSubmit={submitOrder}>
            <h3>Захиалгын мэдээлэл</h3>

            <label>Размер сонгох</label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              required
            >
              <option value="">Размер сонгоно уу</option>
              {sizes.map(([number, cm]) => (
                <option key={number} value={number}>
                  {number} размер — {cm} см
                </option>
              ))}
            </select>

            <label>Өнгө</label>
            <input
              type="text"
              placeholder="Жишээ нь: Бор, цагаан..."
              value={color}
              onChange={(e) => setColor(e.target.value)}
              required
            />

            <label>Тоо ширхэг</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, Number(e.target.value)))
              }
              required
            />

            <label>Захиалагчийн нэр</label>
            <input
              type="text"
              placeholder="Таны нэр"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />

            <label>Утасны дугаар</label>
            <input
              type="tel"
              placeholder="Утасны дугаар"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <label>Хүргэлтийн хаяг</label>
            <textarea
              rows="3"
              placeholder="Дүүрэг, хороо, байр, тоот..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />

            <h3>
              Нийт үнэ: {(selected.price * quantity).toLocaleString('mn-MN')}₮
            </h3>

            <button
              className="order-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Илгээж байна...' : 'Захиалга илгээх'}
            </button>
          </form>

          {confirmation && (
            <div className="confirmation">
              <h3>Захиалга амжилттай илгээгдлээ!</h3>
              <p>Загвар: {selected.name}</p>
              <p>Размер: {size}</p>
              <p>Өнгө: {color}</p>
              <p>Тоо ширхэг: {quantity}</p>
              <p>Нэр: {customerName}</p>
              <p>Утас: {phone}</p>
              <p>Хаяг: {address}</p>

              <h3>
                Нийт: {(selected.price * quantity).toLocaleString('mn-MN')}₮
              </h3>

              <p>Таны захиалга ESGII дэлгүүрт амжилттай бүртгэгдлээ.</p>
            </div>
          )}
        </div>
      </section>

      <section className="about" id="about">
        <h2>Бидний тухай</h2>
        <p>
          Монгол уламжлалт эсгий урлалыг орчин үеийн загвартай
          хослуулан, гар урлалын үнэ цэнийг түгээн бүтээнэ.
        </p>
      </section>

      <footer>
        <h2>ESGII.</h2>
        <p>MADE WITH LOVE · MADE IN MONGOLIA</p>

        <a
          href="https://www.facebook.com/share/1dNWU2JQGY/"
          target="_blank"
          rel="noopener noreferrer"
          className="facebook-link"
        >
          Facebook хуудас
        </a>
      </footer>

      {imagePreview && (
        <div
          className="image-modal"
          onClick={() => setImagePreview(null)}
        >
          <button
            className="image-modal-close"
            type="button"
            onClick={() => setImagePreview(null)}
            aria-label="Зураг хаах"
          >
            ×
          </button>

          <img
            src={imagePreview.image}
            alt={imagePreview.name}
            onClick={(e) => e.stopPropagation()}
          />

          <p>{imagePreview.name}</p>
          <span>Хаахын тулд зурагны гадна дарна уу</span>
        </div>
      )}
    </div>
  );
}

export default App;
