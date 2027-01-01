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
  
  const DEFAULT_SITE_SETTINGS = {
    heroEyebrow: 'MONGOLIAN FELT CRAFT', heroTitle: 'Монгол өв соёл.',
    heroTitleEmphasis: 'Орчин үеийн мэдрэмж.',
    heroTranslations: {
      mn: { title: 'Монголын өв соёл,', emphasis: 'орчин үеийн мэдрэмж.' },
      en: { title: 'Mongolian heritage,', emphasis: 'a modern feeling.' },
      ru: { title: 'Монгольское наследие,', emphasis: 'современное ощущение.' },
      zh: { title: '蒙古文化传承，', emphasis: '现代生活美学。' },
    },
    heroDescription: 'Байгалийн цэвэр эсгий, монгол ур хийц, сэтгэл шингэсэн бүтээлүүдийг танд хүргэж байна.',
    heroButton: 'Бүтээлүүд үзэх', heroImage: '',
    aboutTitle: 'Монгол эсгий урлалын үнэ цэнэ',
    aboutDescription: 'Эртний уламжлал, байгалийн материал, орчин үеийн загварыг хослуулан бүтээсэн EMEEGIINUGLAASH. Бид монгол ур хийцийг өдөр тутмын амьдралд ойртуулж, өв соёлоо шинэ өнгө төрхөөр хүргэхийг зорьдог.',
    productsEyebrow: 'OUR COLLECTION',
    productsTitle: 'Бидний бүтээлүүд',
    productsDescription: 'Танд зориулан урласан онцгой загварууд.',
    contactTagline: 'Монгол урлал. Байгалийн мэдрэмж.',
    contactPhone: '',
    contactEmail: '',
    contactAddress: '',
    facebookUrl: 'https://www.facebook.com/share/1dNWU2JQGY/',
    backgroundColor: '#071426', textColor: '#eaf6ff', accentColor: '#18d9d0',
  };

  const normalizeHeroTranslations = (settings) =>
    Object.fromEntries(
      Object.entries(DEFAULT_SITE_SETTINGS.heroTranslations).map(([locale, fallback]) => {
        const saved = settings.heroTranslations?.[locale] || {};
        return [locale, {
          title: saved.title || (locale === 'mn' && settings.heroTitle) || fallback.title,
          emphasis: saved.emphasis || (locale === 'mn' && settings.heroTitleEmphasis) || fallback.emphasis,
        }];
      })
    );
 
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
    const [paymentOrder, setPaymentOrder] = useState(null);
    const [receiptFile, setReceiptFile] = useState(null);
    const [receiptUploading, setReceiptUploading] = useState(false);
  
    const [session, setSession] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [authPhone, setAuthPhone] = useState('+976');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);

  
    const [adminTab, setAdminTab] = useState('orders');
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [adminMessage, setAdminMessage] = useState('');
    const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
    const [siteImageFile, setSiteImageFile] = useState(null);
    const [siteImagePreview, setSiteImagePreview] = useState('');
    const [savingSiteSettings, setSavingSiteSettings] = useState(false);
    const [heroTextLanguage, setHeroTextLanguage] = useState('mn');
  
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
    const [activePage, setActivePage] = useState('home');
  const [language, setLanguage] = useState(() => localStorage.getItem('emee-language') || 'mn');
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileNotice, setProfileNotice] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const translations = {
    mn:{home:'Нүүр хуудас',products:'Бидний бүтээл',order:'Захиалга',about:'Бидний тухай',news:'Мэдээ, мэдээлэл',contact:'Холбоо барих',account:'Миний булан',login:'Нэвтрэх / Бүртгүүлэх',hero:'Монголын өв соёл,',hero2:'орчин үеийн мэдрэмж.',loginTitle:'Хэрэглэгчийн нэвтрэх хэсэг',email:'Имэйл хаяг',password:'Нууц үг',signIn:'Нэвтрэх',logout:'Гарах',loggedIn:'Та системд амжилттай нэвтэрлээ.',myInfo:'Миний мэдээлэл',myOrders:'Миний захиалгууд',name:'Таны нэр',phone:'Утасны дугаар',address:'Хүргэлтийн хаяг',save:'Мэдээлэл хадгалах',historyNote:'Захиалгын түүхийг харуулахын тулд захиалгыг хэрэглэгчийн бүртгэлтэй холбох өгөгдлийн сангийн шинэчлэл шаардлагатай.'},
    en:{home:'Home',products:'Our Collection',order:'Order',about:'About Us',news:'News',contact:'Contact',account:'My Account',login:'Sign In / Register',hero:'Mongolian heritage,',hero2:'a modern feeling.',loginTitle:'Customer Sign In',email:'Email address',password:'Password',signIn:'Sign In',logout:'Sign Out',loggedIn:'You are successfully signed in.',myInfo:'My Information',myOrders:'My Orders',name:'Your name',phone:'Phone number',address:'Delivery address',save:'Save information',historyNote:'Order history requires a database update to link orders to customer accounts.'},
    ru:{home:'Главная',products:'Наши изделия',order:'Заказ',about:'О нас',news:'Новости',contact:'Контакты',account:'Мой кабинет',login:'Войти / Регистрация',hero:'Монгольское наследие,',hero2:'современное ощущение.',loginTitle:'Вход клиента',email:'Электронная почта',password:'Пароль',signIn:'Войти',logout:'Выйти',loggedIn:'Вы успешно вошли в систему.',myInfo:'Мои данные',myOrders:'Мои заказы',name:'Ваше имя',phone:'Номер телефона',address:'Адрес доставки',save:'Сохранить данные',historyNote:'Для истории заказов необходимо связать заказы с аккаунтами клиентов в базе данных.'},
    zh:{home:'首页',products:'我们的作品',order:'订购',about:'关于我们',news:'新闻资讯',contact:'联系我们',account:'个人中心',login:'登录 / 注册',hero:'蒙古文化传承，',hero2:'现代生活美学。',loginTitle:'用户登录',email:'电子邮箱',password:'密码',signIn:'登录',logout:'退出登录',loggedIn:'您已成功登录。',myInfo:'我的信息',myOrders:'我的订单',name:'姓名',phone:'电话号码',address:'收货地址',save:'保存信息',historyNote:'订单历史需要先在数据库中将订单与客户账户关联。'}
  };
  const t = (key) => translations[language]?.[key] || translations.mn[key] || key;
  function changeLanguage(next) { setLanguage(next); localStorage.setItem('emee-language', next); }

  
    const activeProducts = useMemo(
      () => products.filter((product) => product.active !== false),
      [products]
    );
  
    useEffect(() => {
      loadProducts();
    loadSiteSettings();
  
      supabase.auth.getSession().then(({ data }) => {
        setSession(data.session);
        setAuthLoading(false);
      });
  
      const { data: listener } = supabase.auth.onAuthStateChange(
        (event, newSession) => {
          setSession(newSession);
          if (event === 'PASSWORD_RECOVERY') setActivePage('account');
          setAuthLoading(false);
        }
      );
  
      return () => listener.subscription.unsubscribe();
    }, []);
  
    useEffect(() => {
      if (!session?.user) return;
      const meta = session.user.user_metadata || {};
      setProfileName(meta.full_name || meta.name || '');
      setProfilePhone(meta.phone || session.user.phone || '');
      setProfileAddress(meta.address || '');
    }, [session?.user?.id]);

    useEffect(() => {
      if (isAdmin) {
        loadOrders();
        loadProducts();
      }
    }, [isAdmin]);
  
    async function loadSiteSettings() {
    const { data, error } = await supabase.from('site_settings').select('settings').eq('id', 'main').maybeSingle();
    if (error) { console.error('Site settings loading error:', error); return; }
    if (data?.settings) {
      const saved = { ...data.settings };
      saved.heroTranslations = normalizeHeroTranslations(saved);
      if (saved.backgroundColor === '#f8f6f1') saved.backgroundColor = DEFAULT_SITE_SETTINGS.backgroundColor;
      if (saved.textColor === '#29251f') saved.textColor = DEFAULT_SITE_SETTINGS.textColor;
      if (saved.accentColor === '#8b6f4e') saved.accentColor = DEFAULT_SITE_SETTINGS.accentColor;
      setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...saved });
      setSiteImagePreview(saved.heroImage || '');
    }
  }
 
  function updateSiteSetting(key, value) {
    setSiteSettings((current) => ({ ...current, [key]: value }));
  }

  function updateHeroText(key, value) {
    setSiteSettings((current) => {
      const heroTranslations = {
        ...current.heroTranslations,
        [heroTextLanguage]: {
          ...current.heroTranslations[heroTextLanguage],
          [key]: value,
        },
      };
      return {
        ...current,
        heroTranslations,
        ...(heroTextLanguage === 'mn' && key === 'title' ? { heroTitle: value } : {}),
        ...(heroTextLanguage === 'mn' && key === 'emphasis' ? { heroTitleEmphasis: value } : {}),
      };
    });
  }
 
  function handleSiteImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setAdminMessage('Зөвхөн 5MB-аас бага хэмжээтэй зураг оруулна уу.'); return;
    }
    setSiteImageFile(file);
    setSiteImagePreview(URL.createObjectURL(file));
  }
 
  async function saveSiteSettings(event) {
    event.preventDefault(); setSavingSiteSettings(true); setAdminMessage('');
    let nextSettings = { ...siteSettings };
    if (siteImageFile) {
      const ext = (siteImageFile.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `hero/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('site-assets').upload(path, siteImageFile, { contentType: siteImageFile.type, cacheControl: '3600' });
      if (uploadError) { setAdminMessage('Зураг оруулахад алдаа гарлаа: ' + uploadError.message); setSavingSiteSettings(false); return; }
      nextSettings.heroImage = supabase.storage.from('site-assets').getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase.from('site_settings').upsert({ id: 'main', settings: nextSettings, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) setAdminMessage('Тохиргоо хадгалахад алдаа гарлаа: ' + error.message);
    else { setSiteSettings(nextSettings); setSiteImagePreview(nextSettings.heroImage || ''); setSiteImageFile(null); setAdminMessage('Дизайн тохиргоо амжилттай хадгалагдлаа.'); }
    setSavingSiteSettings(false);
  }
 
  async function loadProducts() {
      setProductsLoading(true);
  
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: true });
  
      if (error) {
        console.error('Products loading error:', error);
        setAdminMessage('Бүтээгдэхүүн ачаалахад алдаа гарлаа: ' + error.message);
      } else {
        // Зөвхөн Supabase-д хадгалагдсан бүтээгдэхүүнийг харуулна.
        // Ингэснээр устгасан бүтээгдэхүүн defaultProducts-оос буцаж нэмэгдэхгүй.
        setProducts(data || []);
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
        const rows = await Promise.all((data || []).map(async (order) => {
          if (!order.receipt_url) return order;
          const { data: signed } = await supabase.storage
            .from('payment-receipts')
            .createSignedUrl(order.receipt_url, 60 * 60);
          return { ...order, receipt_signed_url: signed?.signedUrl || '' };
        }));
        setOrders(rows);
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
  
    async function handleRegister(event) {
    event.preventDefault();
    setLoginError('');
    setAuthNotice('');
    setAuthBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: authName }, emailRedirectTo: window.location.origin },
    });
    if (error) setLoginError('Бүртгэл үүсгэхэд алдаа гарлаа: ' + error.message);
    else if (data.session) {
      setSession(data.session);
      setAuthNotice('Бүртгэл амжилттай үүслээ.');
    } else {
      setAuthNotice('Бүртгэл үүслээ. Имэйл хаяг руу илгээсэн баталгаажуулах холбоос дээр дарна уу.');
    }
    setAuthBusy(false);
  }

  async function handlePasswordReset(event) {
    event.preventDefault();
    setLoginError('');
    setAuthNotice('');
    setAuthBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/`,
    });
    if (error) setLoginError('Сэргээх холбоос илгээж чадсангүй: ' + error.message);
    else setAuthNotice('Нууц үг сэргээх холбоосыг таны имэйл рүү илгээлээ.');
    setAuthBusy(false);
  }

  async function handlePasswordUpdate(event) {
    event.preventDefault();
    setLoginError('');
    setAuthNotice('');
    setAuthBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setLoginError('Нууц үг шинэчлэхэд алдаа гарлаа: ' + error.message);
    else {
      setAuthNotice('Нууц үг амжилттай шинэчлэгдлээ.');
      setNewPassword('');
    }
    setAuthBusy(false);
  }


  async function handleSocialLogin(provider) {
    setLoginError('');
    setAuthNotice('');
    setAuthBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) {
      setLoginError(`${provider === 'google' ? 'Google' : 'Facebook'}-ээр нэвтрэхэд алдаа гарлаа: ` + error.message);
      setAuthBusy(false);
    }
  }

  async function handleSendPhoneOtp(event) {
    event.preventDefault();
    setLoginError('');
    setAuthNotice('');
    setAuthBusy(true);
    const normalizedPhone = authPhone.replace(/[\s()-]/g, '');
    const { error } = await supabase.auth.signInWithOtp({ phone: normalizedPhone });
    if (error) {
      setLoginError('SMS код илгээж чадсангүй: ' + error.message);
    } else {
      setPhoneOtpSent(true);
      setAuthNotice('Таны утсанд 6 оронтой баталгаажуулах код илгээлээ.');
    }
    setAuthBusy(false);
  }

  async function handleVerifyPhoneOtp(event) {
    event.preventDefault();
    setLoginError('');
    setAuthNotice('');
    setAuthBusy(true);
    const normalizedPhone = authPhone.replace(/[\s()-]/g, '');
    const { error } = await supabase.auth.verifyOtp({
      phone: normalizedPhone,
      token: phoneOtp.trim(),
      type: 'sms',
    });
    if (error) setLoginError('Код буруу эсвэл хугацаа дууссан байна: ' + error.message);
    else setAuthNotice('Утасны дугаараар амжилттай нэвтэрлээ.');
    setAuthBusy(false);
  }

  async function saveCustomerProfile(event) {
    event.preventDefault();
    if (!session?.user) return;
    setProfileSaving(true); setProfileNotice('');
    const { error } = await supabase.auth.updateUser({ data: { full_name: profileName.trim(), phone: profilePhone.trim(), address: profileAddress.trim() } });
    setProfileNotice(error ? 'Хадгалахад алдаа гарлаа: ' + error.message : 'Мэдээлэл амжилттай хадгалагдлаа.');
    setProfileSaving(false);
  }

  async function handleLogout() {
      await supabase.auth.signOut();
      setSession(null);
      window.location.href = '/';
    }
  
    function openOrder(product) {
      setSelectedProduct(product);
      setSelectedSize('');
      setSelectedColor('');
      setQuantity(1);
      setOrderMessage('');
      setActivePage('order');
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
  
      setSubmitting(true);
      setOrderMessage('');
  
      const { data: orderRows, error } = await supabase.rpc('create_bank_transfer_order', {
        p_customer_name: customerName.trim(),
        p_phone: phone.trim(),
        p_address: address.trim(),
        p_product_name: selectedProduct.name,
        p_size: selectedSize,
        p_color: selectedColor || 'Сонгоогүй',
        p_quantity: quantity,
        p_total_price: Number(selectedProduct.price) * quantity,
      });
      const data = Array.isArray(orderRows) ? orderRows[0] : orderRows;
  
      if (error) {
        console.error('Order insert error:', error);
        setOrderMessage('Захиалга илгээхэд алдаа гарлаа: ' + error.message);
      } else {
        setPaymentOrder(data);
        setReceiptFile(null);
        setOrderMessage('Захиалга амжилттай бүртгэгдлээ. Доорх данс руу шилжүүлээд баримтаа оруулна уу.');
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
  
    async function uploadPaymentReceipt(event) {
      event.preventDefault();
      if (!paymentOrder || !receiptFile) {
        setOrderMessage('Шилжүүлгийн баримтын зургаа сонгоно уу.');
        return;
      }
      if (!receiptFile.type.startsWith('image/') || receiptFile.size > 5 * 1024 * 1024) {
        setOrderMessage('5MB-аас бага хэмжээтэй зураг оруулна уу.');
        return;
      }
      setReceiptUploading(true);
      const ext = (receiptFile.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${paymentOrder.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(path, receiptFile, { contentType: receiptFile.type, upsert: false });
      if (uploadError) {
        setOrderMessage('Баримт оруулахад алдаа гарлаа: ' + uploadError.message);
        setReceiptUploading(false);
        return;
      }
      const { error: attachError } = await supabase.rpc('attach_order_receipt', {
        p_order_id: paymentOrder.id,
        p_receipt_token: paymentOrder.receipt_token,
        p_receipt_path: path,
      });
      if (attachError) {
        setOrderMessage('Баримтыг захиалгатай холбож чадсангүй: ' + attachError.message);
      } else {
        setOrderMessage('Баримт амжилттай илгээгдлээ. Төлбөрийг админ шалгаж баталгаажуулна.');
        setPaymentOrder(null);
        setReceiptFile(null);
      }
      setReceiptUploading(false);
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
  
    async function confirmOrderPayment(orderId) {
      const confirmed = window.confirm('Энэ захиалгын шилжүүлэг орсныг шалгасан уу? Баталгаажуулсны дараа үлдэгдэл хасагдана.');
      if (!confirmed) return;
      const { error } = await supabase.rpc('confirm_order_payment', { p_order_id: orderId });
      if (error) {
        setAdminMessage('Төлбөр баталгаажуулахад алдаа гарлаа: ' + error.message);
      } else {
        setAdminMessage('Төлбөр баталгаажлаа. Барааны үлдэгдэл шинэчлэгдлээ.');
        await loadOrders();
        await loadProducts();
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
              <span className="eyebrow">EMEEGIINUGLAASH STORE</span>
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
            <a href="/" className="brand-name">EMEEGIINUGLAASH<span>.</span></a>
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
              <button className={adminTab === 'design' ? 'active' : ''} onClick={() => setAdminTab('design')}>
               Дизайн тохиргоо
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
  
                        <div className="admin-payment-info" style={{ display: 'grid', gap: 8, margin: '16px 0', padding: 12, background: '#f7f5f1', borderRadius: 10 }}>
                          <strong>Төлбөр: {order.payment_status === 'paid' ? 'Төлөгдсөн' : 'Хүлээгдэж байна'}</strong>
                          {order.receipt_signed_url ? (
                            <a href={order.receipt_signed_url} target="_blank" rel="noreferrer">Шилжүүлгийн баримтыг харах</a>
                          ) : <span>Баримт ирээгүй</span>}
                          {order.payment_status !== 'paid' && (
                            <button type="button" className="secondary-button" onClick={() => confirmOrderPayment(order.id)}>Төлбөр баталгаажуулах</button>
                          )}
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
           {adminTab === 'design' && (
             <section className="admin-section">
               <div className="admin-section-heading"><div><h2>Нүүр хуудасны дизайн</h2><p>Бичвэр, зураг, өнгөө эндээс удирдана.</p></div></div>
               <form className="product-editor" onSubmit={saveSiteSettings}>
                 <h3>Нүүр хэсгийн бичвэр</h3>
                 <label>Жижиг гарчиг</label><input value={siteSettings.heroEyebrow} onChange={(e) => updateSiteSetting('heroEyebrow', e.target.value)} />
                 <label>Гарчгийн хэл</label>
                 <select value={heroTextLanguage} onChange={(e) => setHeroTextLanguage(e.target.value)}>
                   <option value="mn">Монгол</option>
                   <option value="en">English</option>
                   <option value="ru">Русский</option>
                   <option value="zh">中文</option>
                 </select>
                 <label>Үндсэн гарчиг</label><input value={siteSettings.heroTranslations[heroTextLanguage].title} onChange={(e) => updateHeroText('title', e.target.value)} />
                 <label>Онцолсон гарчиг</label><input value={siteSettings.heroTranslations[heroTextLanguage].emphasis} onChange={(e) => updateHeroText('emphasis', e.target.value)} />
                 <label>Тайлбар</label><textarea rows="3" value={siteSettings.heroDescription} onChange={(e) => updateSiteSetting('heroDescription', e.target.value)} />
                 <label>Товчны бичвэр</label><input value={siteSettings.heroButton} onChange={(e) => updateSiteSetting('heroButton', e.target.value)} />
                 <h3 style={{ marginTop: 24 }}>Нүүр зураг</h3>
                 <label>Зураг сонгох (5MB хүртэл)</label><input type="file" accept="image/*" onChange={handleSiteImageChange} />
                 {siteImagePreview && <img src={siteImagePreview} alt="Нүүр зургийн урьдчилсан харагдац" className="product-editor-preview" />}
                 <h3 style={{ marginTop: 24 }}>Бидний тухай</h3>
                 <label>Гарчиг</label><input value={siteSettings.aboutTitle} onChange={(e) => updateSiteSetting('aboutTitle', e.target.value)} />
                 <label>Тайлбар</label><textarea rows="4" value={siteSettings.aboutDescription} onChange={(e) => updateSiteSetting('aboutDescription', e.target.value)} />
                 <h3 style={{ marginTop: 24 }}>Бүтээгдэхүүний хэсэг</h3>
                 <label>Жижиг гарчиг</label><input value={siteSettings.productsEyebrow || DEFAULT_SITE_SETTINGS.productsEyebrow} onChange={(e) => updateSiteSetting('productsEyebrow', e.target.value)} />
                 <label>Үндсэн гарчиг</label><input value={siteSettings.productsTitle || DEFAULT_SITE_SETTINGS.productsTitle} onChange={(e) => updateSiteSetting('productsTitle', e.target.value)} />
                 <label>Тайлбар</label><textarea rows="2" value={siteSettings.productsDescription || DEFAULT_SITE_SETTINGS.productsDescription} onChange={(e) => updateSiteSetting('productsDescription', e.target.value)} />
                 <h3 style={{ marginTop: 24 }}>Холбоо барих мэдээлэл</h3>
                 <label>Доод хэсгийн уриа</label><input value={siteSettings.contactTagline || DEFAULT_SITE_SETTINGS.contactTagline} onChange={(e) => updateSiteSetting('contactTagline', e.target.value)} />
                 <label>Утасны дугаар</label><input value={siteSettings.contactPhone || ''} onChange={(e) => updateSiteSetting('contactPhone', e.target.value)} placeholder="Жишээ: 99112233" />
                 <label>Имэйл</label><input type="email" value={siteSettings.contactEmail || ''} onChange={(e) => updateSiteSetting('contactEmail', e.target.value)} placeholder="hello@example.com" />
                 <label>Хаяг</label><textarea rows="2" value={siteSettings.contactAddress || ''} onChange={(e) => updateSiteSetting('contactAddress', e.target.value)} placeholder="Дэлгүүрийн хаяг" />
                 <label>Facebook хуудасны холбоос</label><input value={siteSettings.facebookUrl || ''} onChange={(e) => updateSiteSetting('facebookUrl', e.target.value)} placeholder="https://facebook.com/..." />
                 <h3 style={{ marginTop: 24 }}>Өнгөний тохиргоо</h3>
                 <div className="editor-grid">
                   <div><label>Арын фон</label><input type="color" value={siteSettings.backgroundColor} onChange={(e) => updateSiteSetting('backgroundColor', e.target.value)} /></div>
                   <div><label>Бичвэрийн өнгө</label><input type="color" value={siteSettings.textColor} onChange={(e) => updateSiteSetting('textColor', e.target.value)} /></div>
                   <div><label>Товч, онцлох өнгө</label><input type="color" value={siteSettings.accentColor} onChange={(e) => updateSiteSetting('accentColor', e.target.value)} /></div>
                 </div>
                 <div className="editor-actions">
                   <button className="primary-button" type="submit" disabled={savingSiteSettings}>{savingSiteSettings ? 'Хадгалж байна...' : 'Дизайн тохиргоо хадгалах'}</button>
                   <button className="secondary-button" type="button" onClick={loadSiteSettings}>Дахин ачаалах</button>
                 </div>
               </form>
             </section>
           )}
          </section>
        </main>
      );
    }
  
    return (
      <div className="storefront" style={{ backgroundColor: siteSettings.backgroundColor, color: siteSettings.textColor, '--site-accent': siteSettings.accentColor }}>
        <aside className="site-sidebar">
          <a href="#home" className="sidebar-brand" onClick={(e) => { e.preventDefault(); setActivePage('home'); }}>
            <span className="sidebar-mark">Э</span>
            <span className="sidebar-brand-copy">EMEEGIINUGLAASH<small>MONGOLIAN FELT CRAFT</small></span>
          </a>
          <div className="sidebar-label">ҮНДСЭН ЦЭС</div>
          <nav className="sidebar-nav" aria-label="Үндсэн цэс">
            <button className={`sidebar-link ${activePage === 'home' ? 'active' : ''}`} onClick={() => setActivePage('home')}><span>⌂</span> {t('home')}</button>
            <button className={`sidebar-link ${activePage === 'products' ? 'active' : ''}`} onClick={() => setActivePage('products')}><span>✧</span> {t('products')}</button>
            <button className={`sidebar-link ${activePage === 'order' ? 'active' : ''}`} onClick={() => setActivePage('order')}><span>▣</span> {t('order')}</button>
            <button className={`sidebar-link ${activePage === 'about' ? 'active' : ''}`} onClick={() => setActivePage('about')}><span>◈</span> {t('about')}</button>
            <button className={`sidebar-link ${activePage === 'news' ? 'active' : ''}`} onClick={() => setActivePage('news')}><span>▤</span> {t('news')}</button>
            <button className={`sidebar-link ${activePage === 'contact' ? 'active' : ''}`} onClick={() => setActivePage('contact')}><span>⌖</span> {t('contact')}</button>
          </nav>
          <div className="sidebar-bottom">
            <div className="sidebar-label">ХЭРЭГЛЭГЧ</div>
            <button className={`sidebar-link ${activePage === 'account' ? 'active' : ''}`} onClick={() => setActivePage('account')}><span>◉</span> Миний булан</button>
            <button className="sidebar-link sidebar-login" onClick={() => setActivePage('account')}><span>↗</span> Нэвтрэх / Бүртгүүлэх</button>
            <a className="sidebar-admin" href="/admin">Админ удирдлага <span>↗</span></a>
          </div>
          <div className="sidebar-footnote">© {new Date().getFullYear()} EMEEGIINUGLAASH<br/>Монгол урлал • Сэтгэл шингэсэн бүтээл</div>
        </aside>
        <div className="site-content">
          <header className="store-topbar">
            <label className="language-picker"><span>◎</span><select value={language} onChange={(e) => changeLanguage(e.target.value)} aria-label="Language"><option value="mn">MN</option><option value="en">EN</option><option value="ru">RU</option><option value="zh">中文</option></select></label>
            {session ? <div className="top-profile-wrap"><button className="top-profile-button" onClick={() => setShowProfileMenu(v => !v)}>{session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture ? <img src={session.user.user_metadata.avatar_url || session.user.user_metadata.picture} alt=""/> : <span className="top-profile-fallback">{(profileName || session.user.email || 'U').slice(0,1).toUpperCase()}</span>}<span>{profileName || session.user.user_metadata?.full_name || session.user.email}</span><b>⌄</b></button>{showProfileMenu && <div className="top-profile-menu"><button onClick={() => {setActivePage('account');setShowProfileMenu(false);}}>{t('account')}</button><button onClick={handleLogout}>{t('logout')}</button></div>}</div> : <button className="top-login-button" onClick={() => {setActivePage('account');setAuthMode('login');}}>{t('login')}</button>}
          </header>
          <div className="mobile-topbar">
            <a href="#home" className="brand-name" onClick={(e) => { e.preventDefault(); setActivePage('home'); }}>EMEEGIINUGLAASH<span>.</span></a>
            <button className="nav-order" onClick={() => setActivePage('products')}>Бүтээл үзэх</button>
          </div>
          <main id="home" className={`page-shell page-${activePage}`}>
            {activePage === 'home' && (
              <section className="hero hero-home-only">
                <div className="hero-content">
                  <span className="eyebrow">{siteSettings.heroEyebrow}</span>
                  <h1>{siteSettings.heroTranslations?.[language]?.title || siteSettings.heroTranslations.mn.title}<br /><em>{siteSettings.heroTranslations?.[language]?.emphasis || siteSettings.heroTranslations.mn.emphasis}</em></h1>
                </div>
                <div className="hero-image hero-home-image">
                  <img src={siteSettings.heroImage || product1} alt="Монголын өв соёл, эсгий урлал" />
                  <span>EMEEGIINUGLAASH · MONGOLIA</span>
                </div>
              </section>
            )}
            {activePage === 'products' && (
          <section className="products-section" id="products">
            <div className="section-heading">
              <span className="eyebrow">{siteSettings.productsEyebrow || DEFAULT_SITE_SETTINGS.productsEyebrow}</span>
              <h2>{siteSettings.productsTitle || DEFAULT_SITE_SETTINGS.productsTitle}</h2>
              <p>{siteSettings.productsDescription || DEFAULT_SITE_SETTINGS.productsDescription}</p>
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
                        <button
                          className="product-order-button"
                          onClick={() => openOrder(product)}
                        >
                          Захиалах <span>↗</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
  
            )}
            {activePage === 'order' && (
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
                }}
              >
                <option value="">Бүтээгдэхүүн сонгох</option>
                {activeProducts.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} — {formatPrice(product.price)}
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
                max="20"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              />
  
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
                disabled={submitting}
              >
                {submitting ? 'Илгээж байна...' : 'Захиалга илгээх'}
              </button>
  
              {paymentOrder && (
                <div className="bank-transfer-panel" style={{ marginTop: 24, padding: 20, border: '1px solid #d8d0c4', borderRadius: 14, background: '#faf8f4' }}>
                  <h3>Шилжүүлгийн мэдээлэл</h3>
                  <p><strong>Захиалгын дугаар:</strong> #{paymentOrder.id}</p>
                  <p><strong>Банк:</strong> ХААН Банк</p>
                  <p><strong>Данс эзэмшигч:</strong> Маналжав Буян</p>
                  <p><strong>Дансны дугаар:</strong> 180005005250800481</p>
                  <p><strong>Шилжүүлэх дүн:</strong> {formatPrice(paymentOrder.total_price)}</p>
                  <p><strong>Гүйлгээний утга:</strong> EMEEGIINUGLAASH-{paymentOrder.id}</p>
                  <div>
                    <label>Шилжүүлгийн баримтын зураг (5MB хүртэл)</label>
                    <input type="file" accept="image/*" onChange={(e) => setReceiptFile(e.target.files?.[0] || null)} />
                    <button className="primary-button" type="button" disabled={receiptUploading || !receiptFile} onClick={() => uploadPaymentReceipt({ preventDefault: () => {} })}>
                      {receiptUploading ? 'Баримт илгээж байна...' : 'Баримт илгээх'}
                    </button>
                  </div>
                  <small>Төлбөрийг шалгаж баталгаажуулсны дараа захиалга баталгаажна.</small>
                </div>
              )}
            </form>
          </section>
  
            )}
            {activePage === 'about' && (
              <div className="standalone-page">          <section className="about-section" id="about">
            <span className="eyebrow">OUR STORY</span>
            <h2>{siteSettings.aboutTitle}</h2>
           <p>{siteSettings.aboutDescription}</p>
          </section>

              </div>
            )}
            {activePage === 'news' && (
              <div className="standalone-page">          <section className="brand-news-section" id="news">
            <span className="eyebrow">FROM OUR WORKSHOP</span>
            <h2>Урлан бүтээх үйл явц</h2>
            <p>Монгол эсгий, уламжлалт ур хийц, бүтээл бүрийн ард шингэсэн хөдөлмөр, түүхийг бидэнтэй хамт мэдрээрэй.</p>
            <a href={siteSettings.facebookUrl || DEFAULT_SITE_SETTINGS.facebookUrl} target="_blank" rel="noreferrer" className="news-link">Шинэ мэдээлэл Facebook-ээс үзэх ↗</a>
          </section>

              </div>
            )}
            {activePage === 'account' && (
              <section className="account-page standalone-page" id="my-account">
                <span className="eyebrow">YOUR ACCOUNT</span>
                {!session ? (
                  <div className="auth-card">
                    <h2>{authMode === 'register' ? 'Шинээр бүртгүүлэх' : authMode === 'reset' ? 'Нууц үг сэргээх' : authMode === 'phone' ? 'Утасны дугаараар нэвтрэх' : t('loginTitle')}</h2>
                    <p>{authMode === 'register' ? 'Өөрийн бүртгэлээ үүсгэн захиалгаа хялбар удирдаарай.' : authMode === 'reset' ? 'Бүртгэлтэй имэйл хаягаа оруулна уу.' : authMode === 'phone' ? 'Утасны дугаарт тань SMS-ээр ирсэн кодоор нэвтэрнэ.' : 'Бүртгэлээрээ нэвтэрч өөрийн буланд орно уу.'}</p>
                    {authMode === 'phone' ? (
                      <form onSubmit={phoneOtpSent ? handleVerifyPhoneOtp : handleSendPhoneOtp}>
                        <label>Утасны дугаар<input type="tel" value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} placeholder="+97699112233" required /></label>
                        {phoneOtpSent && <label>SMS код<input inputMode="numeric" autoComplete="one-time-code" value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} placeholder="6 оронтой код" maxLength={6} required /></label>}
                        {loginError && <p className="error-message">{loginError}</p>}
                        {authNotice && <p className="auth-notice">{authNotice}</p>}
                        <button className="primary-button" type="submit" disabled={authBusy}>{authBusy ? 'Түр хүлээнэ үү...' : phoneOtpSent ? 'Код баталгаажуулах' : 'SMS код авах'}</button>
                        {phoneOtpSent && <button type="button" className="auth-text-button" onClick={() => { setPhoneOtpSent(false); setPhoneOtp(''); setAuthNotice(''); }}>Өөр дугаар оруулах</button>}
                      </form>
                    ) : (
                      <form onSubmit={authMode === 'register' ? handleRegister : authMode === 'reset' ? handlePasswordReset : handleLogin}>
                        {authMode === 'register' && <label>Таны нэр<input value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Нэрээ оруулна уу" required /></label>}
                        <label>{t("email")}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required /></label>
                        {authMode !== 'reset' && <label>{t("password")}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} placeholder="6-аас дээш тэмдэгт" required /></label>}
                        {loginError && <p className="error-message">{loginError}</p>}
                        {authNotice && <p className="auth-notice">{authNotice}</p>}
                        <button className="primary-button" type="submit" disabled={authBusy}>{authBusy ? 'Түр хүлээнэ үү...' : authMode === 'register' ? 'Бүртгүүлэх' : authMode === 'reset' ? 'Сэргээх холбоос авах' : 'Нэвтрэх'}</button>
                      </form>
                    )}
                    {authMode === 'login' && (
                      <>
                        <div className="auth-divider"><span>эсвэл</span></div>
                        <div className="auth-social-buttons">
                          <button type="button" onClick={() => handleSocialLogin('google')} disabled={authBusy}><span className="social-mark google-mark">G</span> Google-ээр нэвтрэх</button>
                          <button type="button" onClick={() => handleSocialLogin('facebook')} disabled={authBusy}><span className="social-mark facebook-mark">f</span> Facebook-ээр нэвтрэх</button>
                          <button type="button" onClick={() => { setAuthMode('phone'); setLoginError(''); setAuthNotice(''); setPhoneOtpSent(false); }} disabled={authBusy}><span className="social-mark phone-mark">☎</span> Утасны дугаараар нэвтрэх</button>
                        </div>
                      </>
                    )}
                    <div className="auth-switches">
                      {authMode !== 'login' && <button type="button" onClick={() => { setAuthMode('login'); setLoginError(''); setAuthNotice(''); setPhoneOtpSent(false); setPhoneOtp(''); }}>Нэвтрэх хэсэг рүү буцах</button>}
                      {authMode === 'login' && <>
                        <button type="button" onClick={() => { setAuthMode('register'); setLoginError(''); setAuthNotice(''); }}>Шинээр бүртгүүлэх</button>
                        <button type="button" onClick={() => { setAuthMode('reset'); setLoginError(''); setAuthNotice(''); }}>Нууц үгээ мартсан уу?</button>
                      </>}
                    </div>
                  </div>
                ) : (
                  <div className="account-dashboard">
                    <div className="account-welcome-card"><div className="account-profile-avatar">{session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture ? <img src={session.user.user_metadata.avatar_url || session.user.user_metadata.picture} alt="Profile"/> : (profileName || session.user.email || 'U').slice(0,1).toUpperCase()}</div><div className="account-welcome-copy"><span className="account-status"><i/> SIGNED IN</span><h2>Тавтай морил, {profileName || session.user.user_metadata?.full_name || session.user.email}.</h2><p>{t('loggedIn')} · {session.user.email}</p></div></div>
                    <form className="account-profile-form" onSubmit={saveCustomerProfile}><h3>{t('myInfo')}</h3><label>{t('name')}<input value={profileName} onChange={e=>setProfileName(e.target.value)}/></label><label>{t('phone')}<input value={profilePhone} onChange={e=>setProfilePhone(e.target.value)} placeholder="+976"/></label><label>{t('address')}<textarea rows="3" value={profileAddress} onChange={e=>setProfileAddress(e.target.value)}/></label>{profileNotice && <p className="auth-notice">{profileNotice}</p>}<button className="primary-button" type="submit" disabled={profileSaving}>{profileSaving?'...':t('save')}</button></form>
                    <section className="account-orders-placeholder"><h3>{t('myOrders')}</h3><p>{t('historyNote')}</p></section><button className="auth-logout account-logout" onClick={handleLogout}>{t('logout')}</button>
                  </div>
                )}
              </section>
            )}
            {activePage === 'contact' && (
              <section className="contact-page standalone-page" id="contact">
                <span className="eyebrow">CONTACT</span>
                <h2>Бидэнтэй холбогдох</h2>
                <p>{siteSettings.contactTagline || DEFAULT_SITE_SETTINGS.contactTagline}</p>
                {siteSettings.contactPhone && <p>Утас: <a href={`tel:${siteSettings.contactPhone}`}>{siteSettings.contactPhone}</a></p>}
                {siteSettings.contactEmail && <p>Имэйл: <a href={`mailto:${siteSettings.contactEmail}`}>{siteSettings.contactEmail}</a></p>}
                {siteSettings.contactAddress && <p>Хаяг: {siteSettings.contactAddress}</p>}
                <a href={siteSettings.facebookUrl || DEFAULT_SITE_SETTINGS.facebookUrl} target="_blank" rel="noreferrer" className="primary-button">Facebook хуудас ↗</a>
              </section>
            )}
          </main>
          <footer className="footer compact-footer">
            <a href="/" className="brand-name" onClick={(e) => { e.preventDefault(); setActivePage('home'); }}>EMEEGIINUGLAASH<span>.</span></a>
            <small>© {new Date().getFullYear()} EMEEGIINUGLAASH. Бүх эрх хуулиар хамгаалагдсан.</small>
          </footer>
        </div>
      </div>
    );
  }
  
  export default App;