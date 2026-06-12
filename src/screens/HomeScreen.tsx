// Home Screen — Tiki-style layout
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Category, fetchCategories, fetchProducts, Product } from '../components/database';
import { useAppContext } from '../context/AppContext';

const { width: W } = Dimensions.get('window');

type RootStackParamList = {
  ProductDetail: { productId: number };
  Cart: undefined;
  Search: undefined;
};
type Nav = NativeStackNavigationProp<RootStackParamList>;

// ── Màu chủ đạo ───────────────────────────────────────────────────────────
const BLUE    = '#1A94FF';
const BLUE_DK = '#0D6ECC';
const ORANGE  = '#FF6B35';
const BG      = '#F4F6F8';

// ── Banners ───────────────────────────────────────────────────────────────
const BANNERS = [
  {
    id: '1', bg: '#1A94FF',
    badge: 'DUY NHẤT HÔM NAY',
    title: 'Siêu Sale Hè 2026',
    sub: 'Giảm đến 50% toàn bộ sản phẩm',
    cta: 'MUA NGAY',
    img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&h=200&fit=crop',
  },
  {
    id: '2', bg: '#F59E0B',
    badge: 'FLASH SALE',
    title: 'Flash Sale 12:00',
    sub: 'Chớp ngay ưu đãi giới hạn',
    cta: 'XEM NGAY',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=200&fit=crop',
  },
  {
    id: '3', bg: '#22C55E',
    badge: 'FREESHIP',
    title: 'Freeship Mọi Đơn',
    sub: 'Đơn hàng từ 150.000đ trở lên',
    cta: 'TÌM HIỂU',
    img: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=200&fit=crop',
  },
];

// ── Quick-access icons (2 hàng × 5) ──────────────────────────────────────
const QUICK_ICONS = [
  { id: '1', label: 'Giải Nhiệt\nHè Cháy',     icon: 'flame' as const,              color: '#FF4B4B' },
  { id: '2', label: 'Velvy\nTrading',            icon: 'storefront' as const,         color: BLUE },
  { id: '3', label: 'Hot Coupon\nMỗi Ngày',     icon: 'ticket' as const,             color: '#FF6B35' },
  { id: '4', label: 'Đại Siêu\nThị Online',     icon: 'basket' as const,             color: '#22C55E' },
  { id: '5', label: 'VIP',                       icon: 'diamond' as const,            color: '#8B5CF6' },
  { id: '6', label: 'Mini\nGame',                icon: 'game-controller' as const,   color: '#F59E0B' },
  { id: '7', label: 'Hàng\nThế Giới',            icon: 'globe' as const,              color: '#06B6D4' },
  { id: '8', label: 'Thiết Bị\nVăn Phòng',      icon: 'desktop' as const,            color: '#6366F1' },
  { id: '9', label: 'Sách Hay\nNgày Hè',        icon: 'book' as const,               color: '#10B981' },
  { id: '10',label: 'Xả Kho\nNửa Giá',          icon: 'pricetag' as const,           color: '#EF4444' },
];

// ── Promo strip ───────────────────────────────────────────────────────────
const PROMO = [
  { id: '1', text: 'Cam kết 1 đổi 1',    icon: 'shield-checkmark-outline' as const, color: BLUE },
  { id: '2', text: 'Hoàn 200% hàng giả', icon: 'refresh-circle-outline' as const,   color: '#22C55E' },
  { id: '3', text: 'Freeship mọi đơn',   icon: 'car-outline' as const,              color: '#F59E0B' },
];

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
    .format(p).replace(/\s+/g, '');

// ── Component ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const navigation   = useNavigation<Nav>();
  const { addToCart, cartCount } = useAppContext();

  const [products,    setProducts]    = useState<Product[]>([]);
  const [categories,  setCategories]  = useState<Category[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [bannerIdx,   setBannerIdx]   = useState(0);
  const bannerRef = useRef<ScrollView>(null);

  useEffect(() => {
    (async () => {
      const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);
      setLoading(false);
    })();
  }, []);

  // Auto-scroll banner
  useEffect(() => {
    const t = setInterval(() => {
      const next = (bannerIdx + 1) % BANNERS.length;
      bannerRef.current?.scrollTo({ x: next * W, animated: true });
      setBannerIdx(next);
    }, 3500);
    return () => clearInterval(t);
  }, [bannerIdx]);

  const handleAddToCart = useCallback((product: Product) => {
    addToCart({
      productId: product.id,
      name:      product.name,
      img:       product.img,
      price:     product.price,
      quantity:  1,
      categoryId: product.categoryId,
    });
    Alert.alert('✅ Thành công', `Đã thêm "${product.name}" vào giỏ!`);
  }, [addToCart]);

  // ── Banner ───────────────────────────────────────────────────────────
  const renderBanner = () => (
    <View>
      <ScrollView
        ref={bannerRef}
        horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e =>
          setBannerIdx(Math.round(e.nativeEvent.contentOffset.x / W))
        }
      >
        {BANNERS.map(b => (
          <TouchableOpacity key={b.id} activeOpacity={0.95} style={[S.bannerSlide, { backgroundColor: b.bg }]}>
            {/* Decorative circles */}
            <View style={S.bannerCircle1} />
            <View style={S.bannerCircle2} />

            {/* Badge */}
            <View style={S.bannerBadge}>
              <Text style={S.bannerBadgeText}>{b.badge}</Text>
            </View>

            {/* Text */}
            <View style={S.bannerLeft}>
              <Text style={S.bannerTitle}>{b.title}</Text>
              <Text style={S.bannerSub}>{b.sub}</Text>
              <TouchableOpacity style={S.bannerCta}>
                <Text style={S.bannerCtaText}>{b.cta} ›</Text>
              </TouchableOpacity>
            </View>

            {/* Image */}
            <Image source={{ uri: b.img }} style={S.bannerImg} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Dots */}
      <View style={S.dots}>
        {BANNERS.map((_, i) => (
          <View key={i} style={[S.dot, i === bannerIdx && S.dotActive]} />
        ))}
      </View>
    </View>
  );

  // ── Quick icons grid ──────────────────────────────────────────────────
  const renderQuickIcons = () => {
    const ITEM_W = W / 5;
    const rows   = [QUICK_ICONS.slice(0, 5), QUICK_ICONS.slice(5, 10)];
    return (
      <View style={S.quickSection}>
        {rows.map((row, ri) => (
          <View key={ri} style={S.quickRow}>
            {row.map(item => (
              <TouchableOpacity key={item.id} style={[S.quickItem, { width: ITEM_W }]} activeOpacity={0.75}>
                <View style={[S.quickIconCircle, { backgroundColor: item.color + '18' }]}>
                  <Ionicons name={item.icon} size={24} color={item.color} />
                </View>
                <Text style={S.quickLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    );
  };

  // ── Promo strip ───────────────────────────────────────────────────────
  const renderPromo = () => (
    <ScrollView
      horizontal showsHorizontalScrollIndicator={false}
      style={S.promoStrip}
      contentContainerStyle={S.promoStripContent}
    >
      {PROMO.map(p => (
        <View key={p.id} style={S.promoItem}>
          <Ionicons name={p.icon} size={13} color={p.color} />
          <Text style={S.promoText}>{p.text}</Text>
        </View>
      ))}
    </ScrollView>
  );

  // ── Horizontal product card ───────────────────────────────────────────
  const renderHCard = (item: Product, showDiscount = true) => {
    const oldPrice = Math.round(item.price * 1.35 / 1000) * 1000;
    const discount = Math.round((1 - item.price / oldPrice) * 100);
    return (
      <TouchableOpacity
        key={item.id}
        style={S.hCard}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        activeOpacity={0.92}
      >
        <View style={S.hCardImgWrap}>
          <Image source={{ uri: item.img }} style={S.hCardImg} />
          {showDiscount && (
            <View style={S.discountBadge}>
              <Text style={S.discountText}>-{discount}%</Text>
            </View>
          )}
        </View>
        {/* Stars */}
        <View style={S.starRow}>
          {[1,2,3,4,5].map(i => (
            <Ionicons key={i} name="star" size={9} color={i <= 4 ? '#FFA500' : '#E0E0E0'} />
          ))}
        </View>
        <Text style={S.hCardName} numberOfLines={2}>{item.name}</Text>
        <Text style={S.hCardPrice}>{fmt(item.price)}</Text>
        <Text style={S.hCardOld}>{fmt(oldPrice)}</Text>
        <Text style={S.hCardDelivery}>Giao thứ 7</Text>
      </TouchableOpacity>
    );
  };

  // ── Flash sale card ───────────────────────────────────────────────────
  const renderFlashCard = (item: Product) => {
    const oldPrice = Math.round(item.price * 1.6 / 1000) * 1000;
    const discount = Math.round((1 - item.price / oldPrice) * 100);
    return (
      <TouchableOpacity
        key={item.id}
        style={S.fsCard}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        activeOpacity={0.92}
      >
        <View style={S.fsImgWrap}>
          <Image source={{ uri: item.img }} style={S.fsImg} />
          <View style={S.discountBadge}>
            <Text style={S.discountText}>-{discount}%</Text>
          </View>
          <View style={S.fsNewBadge}>
            <Text style={S.fsNewText}>Vừa mở bán</Text>
          </View>
        </View>
        <Text style={S.fsPrice}>{fmt(item.price)}</Text>
      </TouchableOpacity>
    );
  };

  // ── Section header ────────────────────────────────────────────────────
  const SectionHeader = ({ icon, title, sub, onSeeAll, countdown }:
    { icon?: string; title: string; sub?: string; onSeeAll?: () => void; countdown?: string }) => (
    <View style={S.secHeader}>
      <View style={S.secHeaderLeft}>
        {icon && <Ionicons name={icon as any} size={16} color={ORANGE} style={{ marginRight: 5 }} />}
        <Text style={S.secTitle}>{title}</Text>
        {sub && <><View style={S.secDot} /><Text style={S.secSub}>{sub}</Text></>}
        {countdown && (
          <View style={S.countdownRow}>
            {countdown.split(':').map((v, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Text style={S.countdownColon}>:</Text>}
                <View style={S.countdownBox}><Text style={S.countdownNum}>{v}</Text></View>
              </React.Fragment>
            ))}
          </View>
        )}
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={S.seeAll}>Xem tất cả</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // ── Grid product card ─────────────────────────────────────────────────
  const CARD_W = (W - 32 - 8) / 2;
  const renderGridCard = ({ item }: { item: Product }) => {
    const oldPrice = Math.round(item.price * 1.3 / 1000) * 1000;
    const discount = Math.round((1 - item.price / oldPrice) * 100);
    return (
      <TouchableOpacity
        style={[S.gridCard, { width: CARD_W }]}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        activeOpacity={0.92}
      >
        <View style={S.gridImgWrap}>
          <Image source={{ uri: item.img }} style={S.gridImg} />
          <View style={S.discountBadge}>
            <Text style={S.discountText}>-{discount}%</Text>
          </View>
          {/* Wishlist */}
          <TouchableOpacity style={S.wishBtn} hitSlop={{ top:6,bottom:6,left:6,right:6 }}>
            <Ionicons name="heart-outline" size={15} color="#aaa" />
          </TouchableOpacity>
        </View>
        <View style={S.gridInfo}>
          <Text style={S.gridName} numberOfLines={2}>{item.name}</Text>
          <View style={S.starRow}>
            {[1,2,3,4,5].map(i => (
              <Ionicons key={i} name="star" size={9} color={i <= 4 ? '#FFA500' : '#E0E0E0'} />
            ))}
            <Text style={S.ratingCount}>(128)</Text>
          </View>
          <Text style={S.gridPrice}>{fmt(item.price)}</Text>
          <Text style={S.gridOld}>{fmt(oldPrice)}</Text>
          <TouchableOpacity style={S.addBtn} onPress={() => handleAddToCart(item)}>
            <Ionicons name="cart-outline" size={12} color={BLUE} />
            <Text style={S.addBtnText}>Thêm vào giỏ</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // ── List Header (mọi thứ trên grid) ──────────────────────────────────
  const ListHeader = () => (
    <View>
      {/* ── Banner ── */}
      {renderBanner()}

      {/* ── Quick icons ── */}
      {renderQuickIcons()}

      {/* ── Promo strip ── */}
      {renderPromo()}

      {/* ── Top Deal section ── */}
      <View style={S.section}>
        <SectionHeader
          icon="thumbs-up"
          title="TOP DEAL"
          sub="SIÊU RẺ"
          onSeeAll={() => {}}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.hScroll}>
          {products.slice(0, 8).map(p => renderHCard(p))}
        </ScrollView>
      </View>

      {/* ── Flash Sale section ── */}
      <View style={[S.section, { marginTop: 8 }]}>
        <SectionHeader
          icon="flash"
          title="Flash Sale"
          onSeeAll={() => {}}
          countdown="00:02:59"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.hScroll}>
          {products.slice(0, 8).map(p => renderFlashCard(p))}
        </ScrollView>
      </View>

      {/* ── Category chips ── */}
      <View style={[S.section, { marginTop: 8 }]}>
        <SectionHeader icon="grid" title="Gợi ý hôm nay" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.chipScroll}>
          <TouchableOpacity style={[S.chip, S.chipActive]}>
            <Text style={[S.chipText, S.chipTextActive]}>Tất cả</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity key={cat.id} style={S.chip}>
              <Text style={S.chipText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading && <ActivityIndicator color={BLUE} style={{ marginVertical: 16 }} />}
    </View>
  );

  return (
    <View style={S.screen}>
      <StatusBar barStyle="light-content" backgroundColor={BLUE} />

      {/* ── Header (sticky, outside FlatList) ── */}
      <View style={S.header}>
        {/* Row 1: promo text */}
        <View style={S.headerPromoRow}>
          <View style={{ flex: 1 }}>
            <Text style={S.headerPromo1}>Mở Velvy — Đón Deal Festival</Text>
            <Text style={S.headerPromo2}>Săn deal giảm đến 50% ›</Text>
          </View>
          {/* Mascot placeholder */}
          <View style={S.mascot}>
            <Ionicons name="happy" size={36} color="#FFD700" />
          </View>
        </View>

        {/* Row 2: search + cart */}
        <View style={S.searchRow}>
          <View style={S.searchBar}>
            <Ionicons name="search-outline" size={16} color="#999" style={{ marginRight: 6 }} />
            <TextInput
              style={S.searchInput}
              placeholder="Bạn tìm gì hôm nay"
              placeholderTextColor="#999"
              onFocus={() => navigation.navigate('Search')}
            />
            <Ionicons name="qr-code-outline" size={18} color="#999" />
          </View>
          <TouchableOpacity style={S.cartBtn} onPress={() => navigation.navigate('Cart')}>
            <Ionicons name="cart-outline" size={24} color="#fff" />
            {cartCount > 0 && (
              <View style={S.cartBadge}>
                <Text style={S.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Main content ── */}
      <FlatList
        data={products}
        keyExtractor={item => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={S.gridRow}
        contentContainerStyle={S.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<ListHeader />}
        ListEmptyComponent={
          !loading ? (
            <View style={S.empty}>
              <Ionicons name="cube-outline" size={48} color="#ddd" />
              <Text style={S.emptyText}>Chưa có sản phẩm</Text>
            </View>
          ) : null
        }
        renderItem={renderGridCard}
      />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },

  // ── Header ───────────────────────────────────────────────────────────────
  header: {
    backgroundColor: BLUE,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  headerPromoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerPromo1: { fontSize: 13, color: '#fff', fontWeight: '500' },
  headerPromo2: { fontSize: 13, color: '#FFD700', fontWeight: '700', marginTop: 1 },
  mascot: {
    width: 52, height: 52,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 26,
    justifyContent: 'center', alignItems: 'center',
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#333', padding: 0 },
  cartBtn: { position: 'relative', padding: 4 },
  cartBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: 16, height: 16, borderRadius: 8,
    backgroundColor: ORANGE,
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff' },

  // ── Banner ───────────────────────────────────────────────────────────────
  bannerSlide: {
    width: W, height: 160,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerCircle1: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.1)', right: -20, top: -40,
  },
  bannerCircle2: {
    position: 'absolute', width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.07)', right: 80, bottom: -20,
  },
  bannerBadge: {
    position: 'absolute', top: 10, right: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)',
  },
  bannerBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  bannerLeft: { flex: 1, zIndex: 2 },
  bannerTitle: { fontSize: 20, fontWeight: '900', color: '#fff', marginBottom: 4 },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.88)', marginBottom: 10 },
  bannerCta: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 999,
  },
  bannerCtaText: { fontSize: 12, fontWeight: '700', color: BLUE },
  bannerImg: {
    width: 130, height: 130,
    borderRadius: 12,
    resizeMode: 'cover',
    zIndex: 2,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 8, backgroundColor: '#fff' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ddd', marginHorizontal: 2 },
  dotActive: { width: 18, backgroundColor: BLUE, borderRadius: 3 },

  // ── Quick icons ───────────────────────────────────────────────────────────
  quickSection: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    marginTop: 6,
  },
  quickRow: { flexDirection: 'row', marginBottom: 4 },
  quickItem: { alignItems: 'center', paddingVertical: 8 },
  quickIconCircle: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 5,
  },
  quickLabel: { fontSize: 10, color: '#333', textAlign: 'center', lineHeight: 13 },

  // ── Promo strip ───────────────────────────────────────────────────────────
  promoStrip: {
    backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#f0f0f0',
    marginTop: 6,
  },
  promoStripContent: {
    paddingHorizontal: 16, paddingVertical: 10, gap: 24,
  },
  promoItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  promoText: { fontSize: 11, color: '#555' },

  // ── Section ───────────────────────────────────────────────────────────────
  section: {
    backgroundColor: '#fff',
    marginTop: 6,
    paddingBottom: 12,
  },
  secHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 14, paddingBottom: 10,
  },
  secHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  secTitle: { fontSize: 15, fontWeight: '800', color: '#1a1a1a' },
  secDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#aaa', marginHorizontal: 6 },
  secSub: { fontSize: 15, fontWeight: '800', color: ORANGE },
  seeAll: { fontSize: 13, color: BLUE, fontWeight: '500' },

  // Countdown
  countdownRow: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  countdownBox: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 5, paddingVertical: 2,
    borderRadius: 4, minWidth: 24, alignItems: 'center',
  },
  countdownNum: { fontSize: 11, fontWeight: '700', color: '#fff' },
  countdownColon: { fontSize: 11, fontWeight: '700', color: '#1a1a1a', marginHorizontal: 2 },

  // Horizontal scroll
  hScroll: { paddingHorizontal: 14, gap: 10 },

  // Horizontal product card
  hCard: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1, borderColor: '#f0f0f0',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3,
  },
  hCardImgWrap: { width: '100%', height: 130, backgroundColor: '#f8f8f8', position: 'relative' },
  hCardImg: { width: '100%', height: '100%', resizeMode: 'contain' },
  hCardName: { fontSize: 12, color: '#333', paddingHorizontal: 8, paddingTop: 6, lineHeight: 16, minHeight: 32 },
  hCardPrice: { fontSize: 14, fontWeight: '700', color: ORANGE, paddingHorizontal: 8, marginTop: 2 },
  hCardOld: { fontSize: 11, color: '#aaa', textDecorationLine: 'line-through', paddingHorizontal: 8 },
  hCardDelivery: { fontSize: 10, color: '#888', paddingHorizontal: 8, paddingBottom: 8, marginTop: 2 },

  // Star
  starRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, marginTop: 4 },
  ratingCount: { fontSize: 9, color: '#aaa', marginLeft: 3 },

  // Discount badge
  discountBadge: {
    position: 'absolute', top: 5, left: 5,
    backgroundColor: ORANGE,
    paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4,
  },
  discountText: { fontSize: 9, fontWeight: '700', color: '#fff' },

  // Flash sale card
  fsCard: {
    width: 110,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1, borderColor: '#f0f0f0',
    overflow: 'hidden',
    elevation: 1,
  },
  fsImgWrap: { width: '100%', height: 110, backgroundColor: '#f8f8f8', position: 'relative' },
  fsImg: { width: '100%', height: '100%', resizeMode: 'contain' },
  fsNewBadge: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: BLUE + 'CC',
    paddingVertical: 2, alignItems: 'center',
  },
  fsNewText: { fontSize: 8, color: '#fff', fontWeight: '600' },
  fsPrice: {
    fontSize: 13, fontWeight: '700', color: ORANGE,
    textAlign: 'center', padding: 8,
  },

  // Category chips
  chipScroll: { paddingHorizontal: 14, gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 999, borderWidth: 1, borderColor: '#e0e0e0',
    backgroundColor: '#fff', marginRight: 6,
  },
  chipActive: { backgroundColor: BLUE, borderColor: BLUE },
  chipText: { fontSize: 13, color: '#666' },
  chipTextActive: { color: '#fff', fontWeight: '600' },

  // ── Grid product card ─────────────────────────────────────────────────────
  listContent: { paddingBottom: 80 },
  gridRow: { justifyContent: 'space-between', paddingHorizontal: 12, marginTop: 8 },
  gridCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 4,
    elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3,
  },
  gridImgWrap: {
    width: '100%', height: (W - 32 - 8) / 2,
    backgroundColor: '#f8f8f8', position: 'relative',
  },
  gridImg: { width: '100%', height: '100%', resizeMode: 'contain' },
  wishBtn: {
    position: 'absolute', top: 6, right: 6,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center', alignItems: 'center',
  },
  gridInfo: { padding: 8 },
  gridName: { fontSize: 12, color: '#333', lineHeight: 16, minHeight: 32, marginBottom: 4 },
  gridPrice: { fontSize: 14, fontWeight: '700', color: ORANGE },
  gridOld: { fontSize: 11, color: '#aaa', textDecorationLine: 'line-through', marginBottom: 6 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: BLUE, borderRadius: 6, paddingVertical: 5,
  },
  addBtnText: { fontSize: 10, color: BLUE, fontWeight: '600', marginLeft: 3 },

  // Empty
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  emptyText: { fontSize: 15, color: '#aaa', marginTop: 12 },
});
