// Cart Screen — Tiki-style
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAppContext } from '../context/AppContext';

const BLUE   = '#1A94FF';
const RED    = '#FF3B30';
const GREEN  = '#22C55E';
const ORANGE = '#FF6B35';
const BG     = '#F4F6F8';

// Giả lập giảm giá trực tiếp 15% và mã KM từ Tiki ~12.5%
const DISCOUNT_RATE   = 0.15;
const COUPON_RATE     = 0.05;
const FREESHIP_MIN    = 45000;
const FREESHIP_XTRA   = 100000;

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const CartScreen = () => {
  const navigation = useNavigation<any>();
  const { cart, removeFromCart, updateCartQuantity, removeMultipleFromCart, user } = useAppContext();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Sync selectedIds when cart changes
  useEffect(() => {
    setSelectedIds(cart.map(i => i.productId));
  }, [cart.length]);

  const allSelected = selectedIds.length === cart.length && cart.length > 0;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : cart.map(i => i.productId));
  };

  const toggleItem = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectedItems = cart.filter(i => selectedIds.includes(i.productId));

  // Price breakdown
  const subtotal    = selectedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const originalSum = Math.round(subtotal / (1 - DISCOUNT_RATE) / 1000) * 1000;
  const directDisc  = originalSum - subtotal;
  const couponDisc  = Math.round(subtotal * COUPON_RATE / 1000) * 1000;
  const total       = subtotal - couponDisc;
  const savings     = originalSum - total;

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    Alert.alert('Xác nhận', `Xóa ${selectedIds.length} sản phẩm đã chọn?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa', style: 'destructive',
        onPress: () => removeMultipleFromCart(selectedIds),
      },
    ]);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      Alert.alert('Thông báo', 'Vui lòng chọn sản phẩm để thanh toán');
      return;
    }
    if (!user) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để thanh toán', [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }
    if (user.role === 'admin') {
      Alert.alert('Thông báo', 'Tài khoản Admin không được phép mua hàng!');
      return;
    }
    navigation.navigate('Checkout', { selectedItems });
  };

  // ── Render cart item ───────────────────────────────────────────────────
  const renderItem = ({ item }: { item: typeof cart[0] }) => {
    const isSelected = selectedIds.includes(item.productId);
    const oldPrice   = Math.round(item.price / (1 - DISCOUNT_RATE) / 1000) * 1000;

    return (
      <View style={S.itemCard}>
        {/* Checkbox */}
        <TouchableOpacity
          style={[S.checkbox, isSelected && S.checkboxActive]}
          onPress={() => toggleItem(item.productId)}
        >
          {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
        </TouchableOpacity>

        {/* Product image */}
        <Image source={{ uri: item.img }} style={S.itemImg} resizeMode="contain" />

        {/* Info */}
        <View style={S.itemInfo}>
          <Text style={S.itemName} numberOfLines={2}>{item.name}</Text>

          {/* Price row */}
          <View style={S.itemPriceRow}>
            <Text style={S.itemPrice}>{fmt(item.price)}</Text>
            <Ionicons name="pricetag-outline" size={13} color={ORANGE} style={{ marginHorizontal: 4 }} />
            <Text style={S.itemOldPrice}>{fmt(oldPrice)}</Text>
          </View>

          {/* Qty + Delete */}
          <View style={S.itemActions}>
            <View style={S.qtyWrap}>
              <TouchableOpacity
                style={S.qtyBtn}
                onPress={() => {
                  if (item.quantity > 1) updateCartQuantity(item.productId, item.quantity - 1);
                }}
              >
                <Ionicons name="remove" size={15} color="#333" />
              </TouchableOpacity>
              <Text style={S.qtyText}>{item.quantity}</Text>
              <TouchableOpacity
                style={S.qtyBtn}
                onPress={() => updateCartQuantity(item.productId, item.quantity + 1)}
              >
                <Ionicons name="add" size={15} color="#333" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => removeFromCart(item.productId)}>
              <Text style={S.deleteText}>Xoá</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ── Price summary block ────────────────────────────────────────────────
  const renderSummary = () => (
    <View style={S.summaryCard}>
      {/* Coupon row */}
      <TouchableOpacity style={S.couponRow}>
        <Ionicons name="pricetag-outline" size={16} color={BLUE} />
        <Text style={S.couponText}>Thêm mã khuyến mãi của Shop</Text>
        <Ionicons name="chevron-forward" size={16} color="#aaa" />
      </TouchableOpacity>

      {/* Freeship note */}
      <View style={S.freeshipNote}>
        <Text style={S.freeshipBadge}>FREESHIP XTRA</Text>
        <Text style={S.freeshipText}>
          {`  Freeship ${fmt(15000)} đơn từ ${fmt(FREESHIP_MIN)}, Freeship ${fmt(30000)} đơn từ ${fmt(FREESHIP_XTRA)}`}
        </Text>
      </View>

      <View style={S.divider} />

      {/* Breakdown rows */}
      <View style={S.summaryRow}>
        <Text style={S.summaryLabel}>Tổng tiền hàng</Text>
        <Text style={S.summaryValue}>{fmt(originalSum)}</Text>
      </View>
      <View style={S.summaryRow}>
        <Text style={S.summaryLabel}>Giảm giá trực tiếp</Text>
        <Text style={[S.summaryValue, { color: GREEN }]}>-{fmt(directDisc)}</Text>
      </View>
      <View style={S.summaryRow}>
        <Text style={S.summaryLabel}>Mã khuyến mãi từ Velvy</Text>
        <Text style={[S.summaryValue, { color: GREEN }]}>-{fmt(couponDisc)}</Text>
      </View>

      <View style={S.divider} />

      <View style={S.summaryRow}>
        <Text style={S.summaryLabelBold}>Tổng tiền thanh toán</Text>
        <Text style={S.summaryTotal}>{fmt(total)}</Text>
      </View>
      <View style={S.summaryRow}>
        <Text style={S.summaryLabel}>Tiết kiệm</Text>
        <Text style={[S.summaryValue, { color: GREEN }]}>{fmt(savings)}</Text>
      </View>
    </View>
  );

  // ── Promo bottom strip ─────────────────────────────────────────────────
  const renderPromoStrip = () => (
    <View style={S.promoStrip}>
      <Ionicons name="pricetag-outline" size={14} color={BLUE} />
      <Text style={S.promoStripText}>
        {'  '}
        <Text style={S.promoFreeship}>Tiki khuyến mãi</Text>
        {'   '}
        <Text style={S.promoTag}>FREESHIP</Text>
        {'  '}
        <Text style={S.promoTag}>28,8k</Text>
        {'  '}
        <Ionicons name="chevron-forward" size={11} color="#aaa" />
      </Text>
      {'\n'}
      <Text style={[S.promoStripText, { marginTop: 3 }]}>
        Mua thêm để freeship 70k cho đơn từ 200k, giảm 3% cho đơn từ...
      </Text>
    </View>
  );

  // ── Empty cart ─────────────────────────────────────────────────────────
  if (cart.length === 0) {
    return (
      <View style={S.screen}>
        <View style={S.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={S.headerBack}>
            <Ionicons name="close" size={22} color="#333" />
          </TouchableOpacity>
          <Text style={S.headerTitle}>Giỏ hàng</Text>
          <View style={{ width: 36 }} />
        </View>
        <View style={S.empty}>
          <Ionicons name="cart-outline" size={80} color="#ddd" />
          <Text style={S.emptyText}>Giỏ hàng trống</Text>
          <TouchableOpacity style={S.shopBtn} onPress={() => navigation.goBack()}>
            <Text style={S.shopBtnText}>Mua sắm ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={S.screen}>
      {/* ── Header ── */}
      <View style={S.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={S.headerBack}>
          <Ionicons name="close" size={22} color="#333" />
        </TouchableOpacity>
        <Text style={S.headerTitle}>Giỏ hàng</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* ── Freeship banner ── */}
      <View style={S.freeshipBanner}>
        <Text style={S.freeshipBannerText}>
          Freeship đơn từ {fmt(FREESHIP_MIN)}, giảm nhiều hơn cùng{' '}
          <Text style={S.freeshipBannerBold}>FREESHIP XTRA</Text>
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* ── Select all row ── */}
        <View style={S.selectAllRow}>
          <TouchableOpacity
            style={[S.checkbox, allSelected && S.checkboxActive]}
            onPress={toggleAll}
          >
            {allSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
          </TouchableOpacity>
          <Text style={S.selectAllText}>
            Tất cả ({cart.length} sản phẩm)
          </Text>
          <TouchableOpacity onPress={handleDeleteSelected}>
            <Ionicons name="trash-outline" size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* ── Shop group ── */}
        <View style={S.shopGroup}>
          <View style={S.shopGroupHeader}>
            <TouchableOpacity
              style={[S.checkbox, allSelected && S.checkboxActive]}
              onPress={toggleAll}
            >
              {allSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
            </TouchableOpacity>
            <Ionicons name="storefront-outline" size={15} color="#333" style={{ marginLeft: 8, marginRight: 4 }} />
            <Text style={S.shopName}>Velvy Trading</Text>
            <Ionicons name="chevron-forward" size={14} color="#aaa" style={{ marginLeft: 2 }} />
          </View>

          {/* Items */}
          {cart.map(item => (
            <View key={item.productId}>
              {renderItem({ item })}
            </View>
          ))}
        </View>

        {/* ── Price summary ── */}
        {renderSummary()}

        {/* ── Promo strip ── */}
        {renderPromoStrip()}
      </ScrollView>

      {/* ── Bottom bar ── */}
      <View style={S.bottomBar}>
        <View style={S.bottomLeft}>
          <Text style={S.bottomTotal}>{fmt(total)}</Text>
          <Text style={S.bottomSavings}>Tiết kiệm {fmt(savings)}</Text>
        </View>
        <TouchableOpacity style={S.buyBtn} onPress={handleCheckout}>
          <Text style={S.buyBtnText}>Mua Hàng ({selectedItems.length})</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingBottom: 12,
    backgroundColor: '#fff',
    elevation: 2,
  },
  headerBack: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },

  // Freeship banner
  freeshipBanner: {
    backgroundColor: '#E6F7F0',
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  freeshipBannerText: { fontSize: 12, color: '#333' },
  freeshipBannerBold: { fontWeight: '800', color: GREEN, fontStyle: 'italic' },

  // Select all row
  selectAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginTop: 8,
    gap: 10,
  },
  selectAllText: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500' },

  // Checkbox
  checkbox: {
    width: 22, height: 22,
    borderWidth: 2, borderColor: '#C8C8C8',
    borderRadius: 5,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },

  // Shop group
  shopGroup: {
    backgroundColor: '#fff',
    marginTop: 8,
  },
  shopGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  shopName: { fontSize: 14, fontWeight: '600', color: '#1a1a1a' },

  // Item
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
    gap: 10,
  },
  itemImg: {
    width: 80, height: 80,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, color: '#1a1a1a', lineHeight: 18, marginBottom: 5 },
  itemPriceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  itemPrice: { fontSize: 15, fontWeight: '700', color: RED },
  itemOldPrice: {
    fontSize: 12, color: '#aaa',
    textDecorationLine: 'line-through',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  qtyBtn: {
    width: 28, height: 28,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FAFAFA',
  },
  qtyText: {
    fontSize: 14, fontWeight: '500', color: '#1a1a1a',
    paddingHorizontal: 10,
  },
  deleteText: { fontSize: 13, color: '#888', fontWeight: '500' },

  // Summary card
  summaryCard: {
    backgroundColor: '#fff',
    marginTop: 8,
    paddingVertical: 4,
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  couponText: { flex: 1, fontSize: 13, color: '#333' },

  freeshipNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
    flexWrap: 'wrap',
  },
  freeshipBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1A94FF',
    fontStyle: 'italic',
  },
  freeshipText: { fontSize: 11, color: '#555', flex: 1 },

  divider: { height: 1, backgroundColor: '#F0F0F0', marginHorizontal: 14 },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  summaryLabel: { fontSize: 13, color: '#555' },
  summaryLabelBold: { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  summaryValue: { fontSize: 13, color: '#1a1a1a', fontWeight: '500' },
  summaryTotal: { fontSize: 16, fontWeight: '800', color: '#1a1a1a' },

  // Promo strip
  promoStrip: {
    backgroundColor: '#fff',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  promoStripText: { fontSize: 11, color: '#555', flex: 1 },
  promoFreeship: { fontWeight: '700', color: '#1a1a1a', fontStyle: 'italic' },
  promoTag: {
    fontWeight: '700',
    color: BLUE,
    borderWidth: 1,
    borderColor: BLUE,
    paddingHorizontal: 4,
    borderRadius: 3,
    fontSize: 10,
  },

  // Empty
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#999', marginTop: 16, marginBottom: 24 },
  shopBtn: {
    backgroundColor: BLUE,
    paddingHorizontal: 32, paddingVertical: 12,
    borderRadius: 10,
  },
  shopBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  // Bottom bar
  bottomBar: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    elevation: 12,
    gap: 14,
  },
  bottomLeft: { flex: 1 },
  bottomTotal: { fontSize: 18, fontWeight: '800', color: RED },
  bottomSavings: { fontSize: 11, color: GREEN, marginTop: 2 },
  buyBtn: {
    backgroundColor: '#FF6633',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 10,
  },
  buyBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});

export default CartScreen;
