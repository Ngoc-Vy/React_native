// Product Detail Screen — Tiki-style
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    Image,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Category, fetchCategories, fetchProductById, fetchProducts, Product } from '../components/database';
import { useAppContext } from '../context/AppContext';

const { width: W } = Dimensions.get('window');
const BLUE   = '#1A94FF';
const RED    = '#FF3B30';
const ORANGE = '#FF6B35';
const GREEN  = '#22C55E';

type RouteParams = { productId: number };

// Fake image gallery (carousel)
const GALLERY_EXTRA = [
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop',
];

// Voucher tiers
const VOUCHERS = [
  { label: 'MEMBER', sub: 'TỐI ĐA\n30K', sub2: 'VOUCHER 8%',  color: '#FF6B35' },
  { label: 'GOLD',   sub: 'TỐI ĐA\n80K', sub2: 'VOUCHER 10%', color: '#F59E0B' },
  { label: 'DIAMOND',sub: 'TỐI ĐA\n200K',sub2: 'VOUCHER 15%', color: '#8B5CF6' },
];

// Highlights bullets
const HIGHLIGHTS = [
  'Tạo lớp bọt mịn, nhẹ nhàng rửa sạch lớp tế bào chết và bụi bẩn.',
  'Dịu nhẹ với da, không gây cảm giác căng khô.',
  'Bổ sung độ ẩm cho da, giữ cho da luôn mềm mại và tươi mới.',
];

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const BRANDS = ['Hada Labo', 'Rohto', 'Bioderma', 'La Roche-Posay', 'Cetaphil', 'CeraVe'];
const ORIGINS = ['Nhật Bản', 'Hàn Quốc', 'Pháp', 'Mỹ', 'Đức'];

export default function ProductDetailScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute();
  const { productId } = route.params as RouteParams;
  const { addToCart, cartCount } = useAppContext();

  const [product,    setProduct]    = useState<Product | null>(null);
  const [category,   setCategory]   = useState<Category | null>(null);
  const [related,    setRelated]    = useState<Product[]>([]);
  const [imgIdx,     setImgIdx]     = useState(0);
  const [liked,      setLiked]      = useState(false);
  const [quantity,   setQuantity]   = useState(1);
  const [addedModal, setAddedModal] = useState(false);
  const slideAnim = useRef(new Animated.Value(200)).current;

  useEffect(() => {
    (async () => {
      const p = await fetchProductById(productId);
      setProduct(p);
      if (p) {
        const cats = await fetchCategories();
        setCategory(cats.find(c => c.id === p.categoryId) ?? null);
        const all = await fetchProducts();
        setRelated(all.filter(x => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 6));
      }
    })();
  }, [productId]);

  if (!product) {
    return (
      <View style={S.loader}>
        <ActivityIndicator size="large" color={BLUE} />
      </View>
    );
  }

  const gallery  = [product.img, ...GALLERY_EXTRA];
  const oldPrice = Math.round(product.price * 1.57 / 1000) * 1000;
  const discount = Math.round((1 - product.price / oldPrice) * 100);
  const brand    = BRANDS[product.id % BRANDS.length];
  const origin   = ORIGINS[product.id % ORIGINS.length];
  const rating   = (3.8 + (product.id % 14) / 10).toFixed(1);
  const reviews  = 1000 + (product.id * 137) % 9000;
  const sold     = Math.floor((product.id * 317) % 200) + 'k';
  const couponSave = Math.round(product.price * 0.25 / 1000) * 1000;

  const handleAddToCart = () => {
    addToCart({ productId: product.id, name: product.name, img: product.img, price: product.price, quantity, categoryId: product.categoryId });
    // Show slide-up modal
    setAddedModal(true);
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 80, friction: 12 }).start();
  };

  const closeAddedModal = () => {
    Animated.timing(slideAnim, { toValue: 200, duration: 200, useNativeDriver: true }).start(() => setAddedModal(false));
  };

  const handleBuyNow = () => {
    addToCart({ productId: product.id, name: product.name, img: product.img, price: product.price, quantity, categoryId: product.categoryId });
    navigation.navigate('Checkout');
  };

  return (
    <View style={S.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ── Sticky header ── */}
      <View style={S.header}>
        <TouchableOpacity style={S.headerBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color="#333" />
        </TouchableOpacity>
        <View style={S.headerIcons}>
          <TouchableOpacity style={S.headerBtn}>
            <Ionicons name="scan-circle-outline" size={22} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity style={S.headerBtn} onPress={() => navigation.navigate('Cart')}>
            <Ionicons name="cart-outline" size={22} color="#333" />
            {cartCount > 0 && (
              <View style={S.cartBadge}>
                <Text style={S.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={S.headerBtn}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>

        {/* ── SECTION 1: Image carousel + vouchers ── */}
        <View style={S.imgSection}>
          {/* Voucher strip */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.voucherRow}>
            {VOUCHERS.map((v, i) => (
              <View key={i} style={[S.voucherCard, { borderColor: v.color }]}>
                <Text style={[S.voucherLabel, { backgroundColor: v.color }]}>{v.label}</Text>
                <Text style={[S.voucherSub, { color: v.color }]}>{v.sub}</Text>
                <Text style={[S.voucherSub2, { color: v.color }]}>{v.sub2}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Image + side panel */}
          <View style={S.imgRow}>
            {/* Main image */}
            <ScrollView
              horizontal pagingEnabled showsHorizontalScrollIndicator={false}
              style={S.galleryScroll}
              onMomentumScrollEnd={e => setImgIdx(Math.round(e.nativeEvent.contentOffset.x / (W * 0.62)))}
            >
              {gallery.map((uri, i) => (
                <Image key={i} source={{ uri }} style={S.galleryImg} />
              ))}
            </ScrollView>

            {/* Side category panel */}
            <View style={S.sideCat}>
              <Text style={S.sideCatType}>{category?.name?.toUpperCase() ?? 'SẢN PHẨM'}</Text>
              <View style={S.sideDivider} />
              <Text style={S.sideCatFeature}>LÀM SẠCH</Text>
              <View style={S.sideDivider} />
              <Text style={S.sideCatFeature}>DƯỠNG ẨM</Text>
              <View style={S.sideDivider} />
              <Text style={S.sideCatFeature}>80G</Text>
            </View>
          </View>

          {/* Counter + note */}
          <View style={S.imgFooter}>
            <Text style={S.imgCounter}>{imgIdx + 1}/{gallery.length}</Text>
            <Text style={S.imgNote}>* Voucher cho đơn hàng từ 128K  * Số lượng có hạn</Text>
          </View>
        </View>

        {/* ── SECTION 2: Tags + name + rating + price ── */}
        <View style={S.section}>
          {/* Trust tags */}
          <View style={S.tagRow}>
            <View style={S.tag30}>
              <Ionicons name="refresh-circle-outline" size={11} color={ORANGE} />
              <Text style={S.tag30Text}>30 NGÀY ĐỔI TRẢ</Text>
            </View>
            <View style={S.tagAuth}>
              <Ionicons name="checkmark-circle" size={11} color={BLUE} />
              <Text style={S.tagAuthText}>CHÍNH HÃNG</Text>
            </View>
            <Text style={S.tagBrand}>Thương hiệu: <Text style={{ color: BLUE }}>{brand}</Text></Text>
          </View>

          {/* Product name */}
          <Text style={S.productName}>{product.name}</Text>

          {/* Rating row */}
          <View style={S.ratingRow}>
            <Text style={S.ratingScore}>{rating}</Text>
            {[1,2,3,4,5].map(i => (
              <Ionicons key={i} name="star" size={13} color={parseFloat(rating) >= i ? '#FFA500' : '#E0E0E0'} />
            ))}
            <Text style={S.ratingCount}>({reviews.toLocaleString()})</Text>
            <View style={S.ratingDot} />
            <Text style={S.soldCount}>Đã bán {sold}</Text>
          </View>

          {/* Price block */}
          <View style={S.priceBlock}>
            <Text style={S.price}>{fmt(product.price)}</Text>
            <View style={S.discountBadge}>
              <Text style={S.discountText}>-{discount}%</Text>
            </View>
            <Ionicons name="pricetag-outline" size={14} color={ORANGE} style={{ marginLeft: 8 }} />
            <Text style={S.oldPrice}>{fmt(oldPrice)}</Text>
          </View>
          <Text style={S.priceNote}>Giá sau áp dụng mã khuyến mãi</Text>

          {/* Coupon saving */}
          <View style={S.couponRow}>
            <Ionicons name="pricetag" size={14} color={BLUE} />
            <Text style={S.couponText}>
              {'  Giảm '}
              <Text style={{ color: RED, fontWeight: '700' }}>{fmt(couponSave)}</Text>
              {' từ mã khuyến mãi của Velvy'}
            </Text>
          </View>

          {/* Highlights */}
          <View style={S.highlightSection}>
            <Text style={S.highlightTitle}>Đặc điểm nổi bật</Text>
            {HIGHLIGHTS.map((h, i) => (
              <View key={i} style={S.highlightRow}>
                <Ionicons name="checkmark-circle" size={16} color={BLUE} style={{ marginTop: 1 }} />
                <Text style={S.highlightText}>{h}</Text>
              </View>
            ))}
          </View>

          {/* See more */}
          <TouchableOpacity style={S.seeMoreRow}>
            <Ionicons name="happy-outline" size={18} color={BLUE} />
            <Text style={S.seeMoreText}>Xem thêm Ưu điểm & lưu ý của sản phẩm</Text>
            <Ionicons name="chevron-forward" size={14} color="#aaa" />
          </TouchableOpacity>
        </View>

        {/* ── SECTION 3: Quantity ── */}
        <View style={[S.section, { marginTop: 8 }]}>
          <View style={S.qtyRow}>
            <Text style={S.qtyLabel}>Số lượng</Text>
            <View style={S.qtyControls}>
              <TouchableOpacity
                style={S.qtyBtn}
                onPress={() => setQuantity(q => Math.max(1, q - 1))}
              >
                <Ionicons name="remove" size={18} color="#333" />
              </TouchableOpacity>
              <Text style={S.qtyText}>{quantity}</Text>
              <TouchableOpacity style={S.qtyBtn} onPress={() => setQuantity(q => q + 1)}>
                <Ionicons name="add" size={18} color="#333" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── SECTION 4: Bottom action bar (also visible when scrolled up) ── */}
        <View style={[S.section, { marginTop: 8 }]}>
          <View style={S.actionRow}>
            <TouchableOpacity style={S.addBtn} onPress={handleAddToCart}>
              <Text style={S.addBtnText}>Thêm vào giỏ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={S.buyBtn} onPress={handleBuyNow}>
              <Text style={S.buyBtnText}>Mua ngay</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={S.bnplBtn}>
            <Text style={S.bnplText}>Mua trước trả sau</Text>
          </TouchableOpacity>
        </View>

        {/* ── SECTION 5: Shipping info ── */}
        <View style={[S.section, { marginTop: 8 }]}>
          <Text style={S.secTitle}>Thông tin vận chuyển</Text>

          <TouchableOpacity style={S.shippingAddressRow}>
            <Ionicons name="location-outline" size={14} color="#555" />
            <Text style={S.shippingAddressText}>
              {'Giao đến: '}
              <Text style={{ color: '#333', textDecorationLine: 'underline' }}>
                TP. Hồ Chí Minh, Quận 1, P. Bến Nghé
              </Text>
            </Text>
            <Text style={S.changeText}>Đổi</Text>
          </TouchableOpacity>

          <View style={S.divider} />

          <View style={S.shippingRow}>
            <Ionicons name="car-outline" size={16} color={GREEN} />
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={S.shippingDay}>Giao Thứ Hai</Text>
              <Text style={S.shippingDate}>
                Ngày 15/06:{' '}
                <Text style={{ color: GREEN, fontWeight: '600' }}>Miễn phí</Text>
                <Text style={{ color: '#aaa', textDecorationLine: 'line-through' }}>
                  {'  32.700đ'}
                </Text>
              </Text>
            </View>
          </View>

          <View style={S.divider} />

          <View style={S.shippingRow}>
            <Ionicons name="car-sport-outline" size={16} color="#888" />
            <Text style={[S.shippingNote, { marginLeft: 10 }]}>
              Freeship 10k đơn từ 45k, Freeship 25k đơn từ 100k
            </Text>
          </View>
        </View>

        {/* ── SECTION 6: Vouchers ── */}
        <View style={[S.section, { marginTop: 8 }]}>
          <Text style={S.secTitle}>Ưu đãi khác</Text>
          <View style={S.voucherListRow}>
            <Text style={S.voucherListLabel}>3 mã giảm giá</Text>
            <View style={S.voucherTags}>
              <View style={S.voucherTag}><Text style={S.voucherTagText}>20%</Text></View>
              <View style={S.voucherTag}><Text style={S.voucherTagText}>20%</Text></View>
              <TouchableOpacity><Ionicons name="chevron-forward" size={16} color="#aaa" /></TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── SECTION 7: Trust badges ── */}
        <View style={[S.section, { marginTop: 8 }]}>
          <Text style={S.secTitle}>Yên tâm mua sắm</Text>

          {[
            { icon: 'shield-checkmark-outline' as const, text: 'Được đồng kiểm khi nhận hàng', bold: false },
            { icon: 'refresh-circle-outline' as const,   text: 'Được hoàn tiền 200%', sub: ' nếu là hàng giả.', bold: true },
            { icon: 'gift-outline' as const,             text: 'Đổi trả miễn phí trong 30 ngày. Được đổi ý.', bold: false },
          ].map((item, i) => (
            <View key={i} style={S.trustRow}>
              <Ionicons name={item.icon} size={18} color={BLUE} />
              <Text style={[S.trustText, { marginLeft: 10 }]}>
                {item.bold
                  ? <><Text style={{ fontWeight: '700' }}>{item.text}</Text>{item.sub}</>
                  : item.text}
              </Text>
            </View>
          ))}
          <TouchableOpacity><Text style={S.trustDetail}>Chi tiết</Text></TouchableOpacity>
        </View>

        {/* ── SECTION 8: Seller card ── */}
        <View style={[S.section, { marginTop: 8 }]}>
          <View style={S.sellerTop}>
            <View style={S.sellerLogoWrap}>
              <Text style={S.sellerLogoText}>V</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={S.sellerName}>Velvy Trading</Text>
              <View style={S.officialRow}>
                <Ionicons name="checkmark-circle" size={13} color={BLUE} />
                <Text style={S.officialText}>OFFICIAL</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#aaa" />
          </View>

          <View style={S.sellerStats}>
            <View style={S.sellerStat}>
              <Text style={S.sellerStatLabel}>⭐ 4.7/5</Text>
              <Text style={S.sellerStatSub}>(5.5tr+ đánh giá)</Text>
            </View>
            <View style={S.statDivider} />
            <View style={S.sellerStat}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="people-outline" size={14} color="#555" />
                <Text style={S.sellerStatLabel}>513.798</Text>
              </View>
              <Text style={S.sellerStatSub}>người theo dõi</Text>
            </View>
          </View>

          <View style={S.sellerBtns}>
            <TouchableOpacity style={S.sellerBtn}>
              <Ionicons name="storefront-outline" size={15} color="#333" />
              <Text style={S.sellerBtnText}>Xem cửa hàng</Text>
            </TouchableOpacity>
            <View style={S.sellerBtnDivider} />
            <TouchableOpacity style={S.sellerBtn}>
              <Ionicons name="chatbubble-outline" size={15} color="#333" />
              <Text style={S.sellerBtnText}>Chat</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── SECTION 9: Related products ── */}
        {related.length > 0 && (
          <View style={[S.section, { marginTop: 8 }]}>
            <Text style={S.secTitle}>Sản phẩm liên quan</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.relatedScroll}>
              {related.map(p => {
                const op = Math.round(p.price * 1.3 / 1000) * 1000;
                const dc = Math.round((1 - p.price / op) * 100);
                return (
                  <TouchableOpacity
                    key={p.id}
                    style={S.relatedCard}
                    onPress={() => navigation.replace('ProductDetail', { productId: p.id })}
                    activeOpacity={0.88}
                  >
                    <Image source={{ uri: p.img }} style={S.relatedImg} />
                    <Text style={S.relatedName} numberOfLines={2}>{p.name}</Text>
                    <Text style={S.relatedPrice}>{fmt(p.price)}</Text>
                    <Text style={S.relatedOld}>{fmt(op)}</Text>
                    <View style={S.relatedDiscount}>
                      <Text style={S.relatedDiscountText}>-{dc}%</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* ── Fixed bottom bar ── */}
      <View style={S.bottomBar}>
        {/* Wish + share */}
        <View style={S.bottomLeft}>
          <TouchableOpacity style={S.bottomIcon} onPress={() => setLiked(v => !v)}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? RED : '#666'} />
            <Text style={S.bottomIconText}>Yêu thích</Text>
          </TouchableOpacity>
          <TouchableOpacity style={S.bottomIcon}>
            <Ionicons name="share-social-outline" size={22} color="#666" />
            <Text style={S.bottomIconText}>Chia sẻ</Text>
          </TouchableOpacity>
        </View>

        {/* Add to cart + Buy now */}
        <TouchableOpacity style={S.bottomAddBtn} onPress={handleAddToCart}>
          <Text style={S.bottomAddText}>Thêm vào giỏ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.bottomBuyBtn} onPress={handleBuyNow}>
          <Text style={S.bottomBuyText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>

      {/* ── "Đã thêm vào giỏ hàng" modal ── */}
      <Modal visible={addedModal} transparent animationType="none" onRequestClose={closeAddedModal}>
        <TouchableOpacity style={S.modalOverlay} activeOpacity={1} onPress={closeAddedModal} />
        <Animated.View style={[S.addedModal, { transform: [{ translateY: slideAnim }] }]}>
          {/* Success row */}
          <View style={S.addedSuccessRow}>
            <Ionicons name="checkmark-circle" size={22} color="#22C55E" />
            <Text style={S.addedSuccessText}>Đã thêm vào giỏ hàng</Text>
          </View>
          {/* Product row */}
          <View style={S.addedProductRow}>
            <Image source={{ uri: product.img }} style={S.addedProductImg} />
            <Text style={S.addedProductName} numberOfLines={1}>{product.name}</Text>
          </View>
          {/* Divider */}
          <View style={S.addedDivider} />
          {/* Buttons */}
          <View style={S.addedBtnRow}>
            <TouchableOpacity style={S.addedCloseBtn} onPress={closeAddedModal}>
              <Text style={S.addedCloseBtnText}>Đóng</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={S.addedCartBtn}
              onPress={() => {
                closeAddedModal();
                setTimeout(() => navigation.navigate('Cart'), 250);
              }}
            >
              <Text style={S.addedCartBtnText}>Xem giỏ hàng</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Modal>
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6F8' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 8,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingBottom: 8,
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  headerBtn: { padding: 8, position: 'relative' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  cartBadge: {
    position: 'absolute', top: 4, right: 4,
    minWidth: 14, height: 14, borderRadius: 7,
    backgroundColor: RED, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2,
  },
  cartBadgeText: { fontSize: 8, fontWeight: '800', color: '#fff' },

  // Image section
  imgSection: { backgroundColor: '#fff', paddingBottom: 8 },
  voucherRow: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, gap: 8 },
  voucherCard: {
    borderWidth: 1.5, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 6,
    alignItems: 'center', minWidth: 80,
  },
  voucherLabel: {
    fontSize: 9, fontWeight: '800', color: '#fff',
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, marginBottom: 3,
  },
  voucherSub: { fontSize: 13, fontWeight: '800', textAlign: 'center' },
  voucherSub2: { fontSize: 9, fontWeight: '600' },

  imgRow: { flexDirection: 'row', paddingHorizontal: 8 },
  galleryScroll: { width: W * 0.62, height: W * 0.62 },
  galleryImg: { width: W * 0.62, height: W * 0.62, resizeMode: 'contain', backgroundColor: '#F8F8F8' },

  sideCat: {
    flex: 1, marginLeft: 8,
    backgroundColor: '#FFF0F5',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  sideCatType: { fontSize: 11, fontWeight: '800', color: RED, textAlign: 'center', paddingHorizontal: 4 },
  sideDivider: { width: '80%', height: 1, backgroundColor: '#FFD6E0', marginVertical: 6 },
  sideCatFeature: { fontSize: 11, fontWeight: '700', color: '#C0006C', textAlign: 'center' },

  imgFooter: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingTop: 6,
  },
  imgCounter: { fontSize: 12, color: '#888', fontWeight: '500' },
  imgNote: { fontSize: 10, color: '#aaa', flex: 1, textAlign: 'right' },

  // Section
  section: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 14 },
  secTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 12 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 10 },

  // Tags
  tagRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  tag30: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#FFF0EB', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6,
  },
  tag30Text: { fontSize: 10, fontWeight: '700', color: ORANGE },
  tagAuth: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#E8F4FF', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6,
  },
  tagAuthText: { fontSize: 10, fontWeight: '700', color: BLUE },
  tagBrand: { fontSize: 12, color: '#555' },

  // Product info
  productName: { fontSize: 16, fontWeight: '600', color: '#1a1a1a', lineHeight: 22, marginBottom: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 10 },
  ratingScore: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginRight: 2 },
  ratingCount: { fontSize: 12, color: '#888', marginLeft: 2 },
  ratingDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#ddd', marginHorizontal: 4 },
  soldCount: { fontSize: 12, color: '#888' },

  priceBlock: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  price: { fontSize: 22, fontWeight: '800', color: RED },
  discountBadge: {
    backgroundColor: '#FFF0EB', paddingHorizontal: 6, paddingVertical: 3,
    borderRadius: 5, marginLeft: 8,
  },
  discountText: { fontSize: 12, fontWeight: '700', color: ORANGE },
  oldPrice: { fontSize: 13, color: '#aaa', textDecorationLine: 'line-through', marginLeft: 4 },
  priceNote: { fontSize: 12, color: '#888', marginBottom: 8 },

  couponRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E8F4FF', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 8, marginBottom: 12,
  },
  couponText: { fontSize: 13, color: '#333', flex: 1 },

  // Highlights
  highlightSection: { marginBottom: 10 },
  highlightTitle: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginBottom: 8 },
  highlightRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  highlightText: { flex: 1, fontSize: 13, color: '#333', lineHeight: 18 },

  seeMoreRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F0F0F0',
  },
  seeMoreText: { flex: 1, fontSize: 13, color: '#333' },

  // Quantity
  qtyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  qtyLabel: { fontSize: 14, fontWeight: '600', color: '#1a1a1a' },
  qtyControls: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 8,
    borderWidth: 1, borderColor: '#ddd',
    justifyContent: 'center', alignItems: 'center',
  },
  qtyText: { fontSize: 16, fontWeight: '600', color: '#1a1a1a', marginHorizontal: 16 },

  // Action buttons (inside scroll)
  actionRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  addBtn: {
    flex: 1, height: 46, borderRadius: 8,
    borderWidth: 1.5, borderColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  addBtnText: { fontSize: 14, fontWeight: '600', color: BLUE },
  buyBtn: {
    flex: 1, height: 46, borderRadius: 8,
    backgroundColor: RED,
    justifyContent: 'center', alignItems: 'center',
  },
  buyBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
  bnplBtn: {
    height: 44, borderRadius: 8,
    borderWidth: 1, borderColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  bnplText: { fontSize: 13, fontWeight: '600', color: BLUE },

  // Shipping
  shippingAddressRow: {
    flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8,
  },
  shippingAddressText: { flex: 1, fontSize: 13, color: '#555' },
  changeText: { fontSize: 13, color: BLUE, fontWeight: '600' },
  shippingRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 4 },
  shippingDay: { fontSize: 13, fontWeight: '600', color: '#1a1a1a' },
  shippingDate: { fontSize: 12, color: '#555', marginTop: 2 },
  shippingNote: { fontSize: 12, color: '#888', flex: 1 },

  // Voucher list
  voucherListRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  voucherListLabel: { fontSize: 13, color: '#555' },
  voucherTags: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  voucherTag: {
    borderWidth: 1.5, borderColor: ORANGE,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 4,
  },
  voucherTagText: { fontSize: 12, fontWeight: '700', color: ORANGE },

  // Trust
  trustRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  trustText: { fontSize: 13, color: '#333', flex: 1, lineHeight: 18 },
  trustDetail: { fontSize: 13, color: BLUE, textDecorationLine: 'underline', marginTop: 4 },

  // Seller
  sellerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sellerLogoWrap: {
    width: 44, height: 44, borderRadius: 8,
    backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  sellerLogoText: { fontSize: 22, fontWeight: '900', color: '#fff' },
  sellerName: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  officialRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  officialText: { fontSize: 11, fontWeight: '700', color: BLUE },
  sellerStats: {
    flexDirection: 'row', borderWidth: 1, borderColor: '#F0F0F0',
    borderRadius: 10, overflow: 'hidden', marginBottom: 10,
  },
  sellerStat: { flex: 1, paddingVertical: 10, paddingHorizontal: 12 },
  statDivider: { width: 1, backgroundColor: '#F0F0F0' },
  sellerStatLabel: { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  sellerStatSub: { fontSize: 11, color: '#888', marginTop: 2 },
  sellerBtns: {
    flexDirection: 'row', borderWidth: 1, borderColor: '#E8E8E8',
    borderRadius: 8, overflow: 'hidden',
  },
  sellerBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, gap: 5 },
  sellerBtnDivider: { width: 1, backgroundColor: '#E8E8E8' },
  sellerBtnText: { fontSize: 13, fontWeight: '500', color: '#333' },

  // Related
  relatedScroll: { paddingHorizontal: 2, gap: 8 },
  relatedCard: {
    width: 130, backgroundColor: '#fff',
    borderRadius: 10, overflow: 'hidden',
    borderWidth: 1, borderColor: '#F0F0F0',
    position: 'relative',
  },
  relatedImg: { width: '100%', height: 120, resizeMode: 'cover', backgroundColor: '#F8F8F8' },
  relatedName: { fontSize: 12, color: '#333', padding: 6, lineHeight: 16, minHeight: 40 },
  relatedPrice: { fontSize: 13, fontWeight: '700', color: RED, paddingHorizontal: 6 },
  relatedOld: { fontSize: 11, color: '#aaa', textDecorationLine: 'line-through', paddingHorizontal: 6, paddingBottom: 6 },
  relatedDiscount: {
    position: 'absolute', top: 6, left: 6,
    backgroundColor: ORANGE, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4,
  },
  relatedDiscountText: { fontSize: 9, fontWeight: '700', color: '#fff' },

  // Bottom bar
  bottomBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10, paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    borderTopWidth: 1, borderTopColor: '#F0F0F0',
    gap: 6,
  },
  bottomLeft: { flexDirection: 'row', gap: 4 },
  bottomIcon: { alignItems: 'center', paddingHorizontal: 6 },
  bottomIconText: { fontSize: 9, color: '#666', marginTop: 2 },
  bottomAddBtn: {
    flex: 1, height: 44, borderRadius: 8,
    borderWidth: 1.5, borderColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  bottomAddText: { fontSize: 13, fontWeight: '600', color: BLUE },
  bottomBuyBtn: {
    flex: 1.3, height: 44, borderRadius: 8,
    backgroundColor: RED,
    justifyContent: 'center', alignItems: 'center',
  },
  bottomBuyText: { fontSize: 13, fontWeight: '600', color: '#fff' },

  // Added-to-cart modal
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  addedModal: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  addedSuccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  addedSuccessText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#22C55E',
  },
  addedProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    gap: 12,
  },
  addedProductImg: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#eee',
    resizeMode: 'contain',
  },
  addedProductName: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  addedDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 16,
  },
  addedBtnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  addedCloseBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addedCloseBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
  },
  addedCartBtn: {
    flex: 1.5,
    height: 46,
    borderRadius: 10,
    backgroundColor: BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addedCartBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});
