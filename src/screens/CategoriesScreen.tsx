// Categories Screen — Tiki product listing style
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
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
import {
    Category,
    fetchCategories,
    fetchProducts,
    fetchProductsByCategory,
    Product,
} from '../components/database';
import { useAppContext } from '../context/AppContext';

const { width: W } = Dimensions.get('window');
const BLUE   = '#1A94FF';
const ORANGE = '#FF6B35';
const RED    = '#FF3B30';

type RootStackParamList = {
  ProductDetail: { productId: number };
  Cart: undefined;
  Search: undefined;
};
type Nav = NativeStackNavigationProp<RootStackParamList>;

type SortKey = 'popular' | 'best_seller' | 'newest' | 'price';
const SORT_TABS: { key: SortKey; label: string }[] = [
  { key: 'popular',     label: 'Phổ biến' },
  { key: 'best_seller', label: 'Bán chạy' },
  { key: 'newest',      label: 'Hàng mới' },
  { key: 'price',       label: 'Giá' },
];

// Demo banners per screen
const BANNERS = [
  {
    id: '1',
    bg: '#E8F4FF',
    img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=200&fit=crop',
  },
  {
    id: '2',
    bg: '#FFF0EB',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=200&fit=crop',
  },
  {
    id: '3',
    bg: '#F0FFF4',
    img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&h=200&fit=crop',
  },
];

// Fake brand/origin data
const BRANDS = ['BRAIN COSMOS', 'SENSILIS', 'ROHTO', 'BIODERMA', 'LA ROCHE', 'CETAPHIL'];
const ORIGINS = ['Made in Japan', 'Made in Spain', 'Made in France', 'Made in Korea', 'Made in USA'];
const DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const getDelivery = (id: number) => {
  const day = DAYS[id % DAYS.length];
  const d = new Date(Date.now() + 86400000 * (2 + (id % 3)));
  return `Giao ${day}, ${d.getDate()}/${d.getMonth() + 1}`;
};

export default function CategoriesScreen() {
  const navigation = useNavigation<Nav>();
  const { addToCart, cartCount } = useAppContext();

  const [categories,   setCategories]   = useState<Category[]>([]);
  const [products,     setProducts]     = useState<Product[]>([]);
  const [filtered,     setFiltered]     = useState<Product[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [sortKey,      setSortKey]      = useState<SortKey>('popular');
  const [priceAsc,     setPriceAsc]     = useState(true);
  const [selCatId,     setSelCatId]     = useState<number | null>(null);
  const [bannerIdx,    setBannerIdx]    = useState(0);
  const [showNow,      setShowNow]      = useState(false);
  const [showFreeship, setShowFreeship] = useState(false);
  const [searchText,   setSearchText]   = useState('');

  useEffect(() => {
    (async () => {
      const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);
      setCategories(cats);
      setProducts(prods);
      setFiltered(prods);
      setLoading(false);
    })();
  }, []);

  // Auto-scroll banner
  useEffect(() => {
    const t = setInterval(() => setBannerIdx(v => (v + 1) % BANNERS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const applySort = useCallback((list: Product[], key: SortKey, asc: boolean) => {
    const copy = [...list];
    if (key === 'price')       copy.sort((a, b) => asc ? a.price - b.price : b.price - a.price);
    if (key === 'newest')      copy.sort((a, b) => b.id - a.id);
    if (key === 'best_seller') copy.sort((a, b) => a.id - b.id);
    return copy;
  }, []);

  const handleSort = (key: SortKey) => {
    const newAsc = key === 'price' ? !priceAsc : true;
    if (key === 'price') setPriceAsc(newAsc);
    setSortKey(key);
    setFiltered(prev => applySort(prev, key, newAsc));
  };

  const handleCatFilter = async (catId: number | null) => {
    setSelCatId(catId);
    setLoading(true);
    const prods = catId ? await fetchProductsByCategory(catId) : products;
    setFiltered(applySort(prods, sortKey, priceAsc));
    setLoading(false);
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    const base = selCatId ? products.filter(p => p.categoryId === selCatId) : products;
    const result = text.trim()
      ? base.filter(p => p.name.toLowerCase().includes(text.toLowerCase()))
      : base;
    setFiltered(applySort(result, sortKey, priceAsc));
  };

  const handleAddToCart = (p: Product) => {
    addToCart({ productId: p.id, name: p.name, img: p.img, price: p.price, quantity: 1, categoryId: p.categoryId });
    Alert.alert('✅ Thành công', `Đã thêm "${p.name}" vào giỏ!`);
  };

  // ── Product card (2 cột, chi tiết như Tiki) ───────────────────────────
  const CARD_W = (W - 3) / 2;

  const renderProduct = ({ item, index }: { item: Product; index: number }) => {
    const oldPrice = Math.round(item.price * 1.12 / 1000) * 1000;
    const discount = Math.round((1 - item.price / oldPrice) * 100);
    const brand    = BRANDS[item.id % BRANDS.length];
    const origin   = ORIGINS[item.id % ORIGINS.length];
    const delivery = getDelivery(item.id);

    return (
      <TouchableOpacity
        style={[S.card, { width: CARD_W, marginLeft: index % 2 === 0 ? 0 : 2 }]}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        activeOpacity={0.93}
      >
        {/* Product image */}
        <View style={S.cardImgWrap}>
          <Image source={{ uri: item.img }} style={S.cardImg} />
          {/* Labels */}
          <View style={S.labelRow}>
            <View style={S.labelFree}><Text style={S.labelFreeText}>FREESHIP</Text></View>
            <View style={S.labelFree}><Text style={S.labelFreeText}>XTRA</Text></View>
            <View style={S.labelAuth}><Text style={S.labelAuthText}>✓ CHÍNH HÃNG</Text></View>
          </View>
        </View>

        {/* Price */}
        <View style={S.cardBody}>
          <View style={S.priceRow}>
            <Text style={S.price}>{fmt(item.price)}</Text>
            <View style={S.discountBadge}>
              <Text style={S.discountText}>-{discount}%</Text>
            </View>
          </View>

          {/* Brand + origin */}
          <Text style={S.brand}>{brand}</Text>
          <Text style={S.origin}>{origin}</Text>

          {/* Name */}
          <Text style={S.name} numberOfLines={3}>{item.name}</Text>

          {/* Stars */}
          <View style={S.starRow}>
            {[1,2,3,4,5].map(i => (
              <Ionicons key={i} name="star" size={10} color={i <= 4 ? '#FFA500' : '#E0E0E0'} />
            ))}
            <Text style={S.ratingCount}>(128)</Text>
          </View>

          {/* Combo tag */}
          {item.id % 3 === 0 && (
            <View style={S.comboTag}><Text style={S.comboText}>2 Combo</Text></View>
          )}

          {/* Delivery */}
          <Text style={S.delivery}>{delivery}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // ── List header ────────────────────────────────────────────────────────
  const ListHeader = () => (
    <View>
      {/* Promo strip */}
      <TouchableOpacity style={S.promoStrip} activeOpacity={0.9}>
        <Ionicons name="refresh-circle-outline" size={18} color="#F59E0B" />
        <Text style={S.promoText}>
          <Text style={S.promoBold}>30 NGÀY </Text>đổi ý & miễn phí trả hàng
        </Text>
        <Ionicons name="chevron-forward" size={14} color="#888" />
      </TouchableOpacity>

      {/* Banner */}
      <View style={S.bannerWrap}>
        <ScrollView
          horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => setBannerIdx(Math.round(e.nativeEvent.contentOffset.x / W))}
        >
          {BANNERS.map(b => (
            <TouchableOpacity key={b.id} activeOpacity={0.95} style={{ width: W }}>
              <Image source={{ uri: b.img }} style={S.bannerImg} />
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={S.bannerDots}>
          {BANNERS.map((_, i) => (
            <View key={i} style={[S.dot, i === bannerIdx && S.dotActive]} />
          ))}
        </View>
      </View>

      {/* Sort tabs */}
      <View style={S.sortTabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.sortTabsRow}>
          {SORT_TABS.map(t => (
            <TouchableOpacity
              key={t.key}
              style={[S.sortTab, sortKey === t.key && S.sortTabActive]}
              onPress={() => handleSort(t.key)}
            >
              <Text style={[S.sortTabText, sortKey === t.key && S.sortTabTextActive]}>
                {t.label}
                {t.key === 'price' && (
                  <Text> {priceAsc ? '↑' : '↓'}</Text>
                )}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Filter chips */}
      <View style={S.filterRow}>
        <TouchableOpacity style={S.filterBtn}>
          <Ionicons name="options-outline" size={14} color="#333" />
          <Text style={S.filterBtnText}> Lọc</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[S.filterChip, showNow && S.filterChipActive]}
          onPress={() => setShowNow(v => !v)}
        >
          <Text style={[S.filterChipText, { color: showNow ? '#fff' : RED, fontWeight: '800' }]}>NOW</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[S.filterChip, S.filterChipFreeship, showFreeship && S.filterChipActive]}
          onPress={() => setShowFreeship(v => !v)}
        >
          <Text style={[S.filterChipText, { color: showFreeship ? '#fff' : BLUE }]}>
            FREESHIP <Text style={{ color: showFreeship ? '#fff' : ORANGE, fontWeight: '800' }}>XTRA</Text>
          </Text>
        </TouchableOpacity>
        {/* Category chips */}
        {categories.slice(0, 3).map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[S.filterChip, selCatId === cat.id && S.filterChipActive]}
            onPress={() => handleCatFilter(selCatId === cat.id ? null : cat.id)}
          >
            <Text style={[S.filterChipText, selCatId === cat.id && { color: '#fff' }]}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Delivery address */}
      <TouchableOpacity style={S.addressRow}>
        <Ionicons name="location-outline" size={14} color={BLUE} />
        <Text style={S.addressText}>
          {'Giao đến: '}
          <Text style={S.addressBold}>TP. Hồ Chí Minh, Quận 1, P. Bến Nghé</Text>
        </Text>
        <Ionicons name="chevron-forward" size={13} color={BLUE} />
      </TouchableOpacity>

      {/* Result count */}
      <View style={S.resultRow}>
        <Text style={S.resultText}>
          <Text style={{ fontWeight: '700', color: BLUE }}>{filtered.length}</Text>
          {' sản phẩm'}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={S.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ── Header ── */}
      <View style={S.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
          <Ionicons name="chevron-back" size={22} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity
          style={S.searchBar}
          onPress={() => navigation.navigate('Search')}
          activeOpacity={0.85}
        >
          <Ionicons name="search-outline" size={15} color="#aaa" style={{ marginRight: 6 }} />
          <TextInput
            style={S.searchInput}
            placeholder="Sản phẩm chăm sóc da mặt kh..."
            placeholderTextColor="#aaa"
            value={searchText}
            onChangeText={handleSearch}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={14} color="#aaa" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={S.cartBtn}>
          <Ionicons name="cart-outline" size={22} color="#333" />
          {cartCount > 0 && (
            <View style={S.cartBadge}>
              <Text style={S.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={S.moreBtn}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#333" />
        </TouchableOpacity>
      </View>

      {/* ── Content ── */}
      {loading ? (
        <View style={S.loader}><ActivityIndicator size="large" color={BLUE} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          renderItem={renderProduct}
          ListHeaderComponent={<ListHeader />}
          contentContainerStyle={S.listContent}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={S.columnWrapper}
          ListEmptyComponent={
            <View style={S.empty}>
              <Ionicons name="cube-outline" size={48} color="#ddd" />
              <Text style={S.emptyText}>Không tìm thấy sản phẩm</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6F8' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingBottom: 10,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backBtn: { padding: 4 },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F4F6F8', borderRadius: 8,
    paddingHorizontal: 10, height: 38,
    borderWidth: 1, borderColor: '#E8E8E8',
  },
  searchInput: { flex: 1, fontSize: 13, color: '#333', padding: 0 },
  cartBtn: { position: 'relative', padding: 4 },
  cartBadge: {
    position: 'absolute', top: 0, right: 0,
    minWidth: 15, height: 15, borderRadius: 8,
    backgroundColor: RED, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2,
  },
  cartBadgeText: { fontSize: 8, fontWeight: '800', color: '#fff' },
  moreBtn: { padding: 4 },

  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingBottom: 80 },
  columnWrapper: { gap: 2, backgroundColor: '#F4F6F8' },

  // Promo strip
  promoStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFDE7',
    paddingHorizontal: 14, paddingVertical: 9,
    borderBottomWidth: 1, borderBottomColor: '#F0E68C',
    gap: 8,
  },
  promoText: { flex: 1, fontSize: 13, color: '#555' },
  promoBold: { fontWeight: '700', color: '#F59E0B' },

  // Banner
  bannerWrap: { backgroundColor: '#fff' },
  bannerImg: { width: W, height: 160, resizeMode: 'cover' },
  bannerDots: {
    flexDirection: 'row', justifyContent: 'center',
    paddingVertical: 8, gap: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ddd' },
  dotActive: { width: 18, backgroundColor: BLUE, borderRadius: 3 },

  // Sort tabs
  sortTabsWrap: {
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  sortTabsRow: { paddingHorizontal: 14, gap: 4 },
  sortTab: {
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  sortTabActive: { borderBottomColor: BLUE },
  sortTabText: { fontSize: 14, color: '#888', fontWeight: '500' },
  sortTabTextActive: { color: BLUE, fontWeight: '700' },

  // Filter chips
  filterRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12, paddingVertical: 8,
    gap: 8, flexWrap: 'wrap',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  filterBtn: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 999, borderWidth: 1, borderColor: '#ddd',
  },
  filterBtnText: { fontSize: 13, color: '#333' },
  filterChip: {
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 999, borderWidth: 1, borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  filterChipFreeship: { borderColor: '#E8F4FF' },
  filterChipActive: { backgroundColor: BLUE, borderColor: BLUE },
  filterChipText: { fontSize: 12, color: '#555', fontWeight: '600' },

  // Address
  addressRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14, paddingVertical: 9,
    gap: 5, marginTop: 2,
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  addressText: { flex: 1, fontSize: 13, color: '#555' },
  addressBold: { color: BLUE, fontWeight: '600', textDecorationLine: 'underline' },

  resultRow: {
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: '#F4F6F8',
  },
  resultText: { fontSize: 13, color: '#777' },

  // ── Product card ────────────────────────────────────────────────────────
  card: {
    backgroundColor: '#fff',
    marginBottom: 2,
    overflow: 'hidden',
  },
  cardImgWrap: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F8F8F8',
    position: 'relative',
  },
  cardImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  labelRow: {
    position: 'absolute', bottom: 6, left: 6,
    flexDirection: 'row', gap: 3, flexWrap: 'wrap',
  },
  labelFree: {
    backgroundColor: '#E8F4FF',
    paddingHorizontal: 4, paddingVertical: 2,
    borderRadius: 3,
  },
  labelFreeText: { fontSize: 8, color: BLUE, fontWeight: '700' },
  labelAuth: {
    backgroundColor: '#E8F4FF',
    paddingHorizontal: 4, paddingVertical: 2,
    borderRadius: 3,
  },
  labelAuthText: { fontSize: 8, color: BLUE, fontWeight: '600' },

  cardBody: { padding: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  price: { fontSize: 15, fontWeight: '800', color: RED },
  discountBadge: {
    backgroundColor: '#FFF0EB',
    paddingHorizontal: 5, paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: { fontSize: 10, fontWeight: '700', color: ORANGE },

  brand: { fontSize: 10, color: '#888', fontWeight: '600', textTransform: 'uppercase', marginBottom: 1 },
  origin: { fontSize: 10, color: '#888', marginBottom: 4 },
  name: { fontSize: 12, color: '#1a1a1a', lineHeight: 17, marginBottom: 5, minHeight: 34 },

  starRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  ratingCount: { fontSize: 9, color: '#aaa', marginLeft: 3 },

  comboTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, marginBottom: 4,
  },
  comboText: { fontSize: 10, color: '#555' },

  delivery: { fontSize: 11, color: '#888' },

  empty: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyText: { fontSize: 14, color: '#aaa', marginTop: 12 },
});
