// Checkout Screen — "Xác Nhận Đơn Hàng" (Tiki-style)
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { CartItem, createOrder, OrderItem } from '../components/database';
import { useAppContext } from '../context/AppContext';
import { SavedAddress } from './AddressScreen';

const BLUE   = '#1A94FF';
const RED    = '#FF3B30';
const GREEN  = '#22C55E';
const ORANGE = '#FF6B35';
const YELLOW = '#F59E0B';
const BG     = '#F4F6F8';

const DISCOUNT_RATE = 0.15;
const COUPON_RATE   = 0.05;

const fmt = (p: number) => new Intl.NumberFormat('vi-VN').format(p) + 'đ';

// Shipping methods
type ShippingMethod = {
  id: string;
  label: string;
  fee: number;
  eta: string;
};
const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'economy',  label: 'Giao tiết kiệm',   fee: 38000,  eta: 'Giao thứ 2, 15/06' },
  { id: 'standard', label: 'Giao hàng nhanh',  fee: 55000,  eta: 'Giao thứ 7, 14/06' },
  { id: 'express',  label: 'Giao siêu tốc',    fee: 85000,  eta: 'Hôm nay, trước 22:00' },
];

// Payment methods
type PaymentMethod = {
  id: string;
  icon: any;
  label: string;
  sub?: string;
  color: string;
};
const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'cod',    icon: 'cash-outline',         label: 'Thanh toán khi nhận hàng',  sub: 'Trả tiền mặt khi nhận', color: '#22C55E' },
  { id: 'vnpay',  icon: 'card-outline',          label: 'VNPay',                     sub: 'Thẻ ATM / Internet Banking', color: BLUE },
  { id: 'momo',   icon: 'phone-portrait-outline',label: 'Ví MoMo',                   sub: 'Thanh toán qua ví MoMo',     color: '#AE2070' },
  { id: 'zalopay',icon: 'wallet-outline',        label: 'ZaloPay',                   sub: 'Thanh toán qua ZaloPay',     color: '#0068FF' },
  { id: 'visa',   icon: 'card',                  label: 'Thẻ Visa / Mastercard',    sub: 'Thanh toán thẻ quốc tế',    color: '#1A56DB' },
];

export default function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const { cart, user, clearCart, removeMultipleFromCart } = useAppContext();

  const selectedItems: CartItem[] = route.params?.selectedItems || cart;
  const savedAddress: SavedAddress | undefined = route.params?.savedAddress;

  const [shipping,    setShipping]    = useState<string>('economy');
  const [payment,     setPayment]     = useState<string>('cod');
  const [vipDiscount, setVipDiscount] = useState(false);
  const [asaDiscount, setAsaDiscount] = useState(false);
  const [loading,     setLoading]     = useState(false);

  // Price calculations
  const subtotal     = selectedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const originalSum  = Math.round(subtotal / (1 - DISCOUNT_RATE) / 1000) * 1000;
  const directDisc   = originalSum - subtotal;
  const couponDisc   = Math.round(subtotal * COUPON_RATE / 1000) * 1000;
  const shippingFee  = SHIPPING_METHODS.find(m => m.id === shipping)?.fee ?? 38000;
  const total        = subtotal - couponDisc + shippingFee;
  const savings      = originalSum - subtotal + couponDisc;

  const selectedShipping = SHIPPING_METHODS.find(m => m.id === shipping)!;
  const selectedPayment  = PAYMENT_METHODS.find(m => m.id === payment)!;

  const handleEditAddress = () => {
    navigation.navigate('Address', {
      existing:      savedAddress,
      selectedItems,
    });
  };

  const handlePlaceOrder = async () => {
    if (!savedAddress) {
      Alert.alert('Thông báo', 'Vui lòng nhập địa chỉ giao hàng', [
        { text: 'Nhập địa chỉ', onPress: handleEditAddress },
      ]);
      return;
    }
    if (!user) {
      Alert.alert('Thông báo', 'Vui lòng đăng nhập để đặt hàng', [
        { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }
    if (user.role === 'admin') {
      Alert.alert('Thông báo', 'Tài khoản Admin không được phép mua hàng!');
      return;
    }

    setLoading(true);
    try {
      const orderItems: Omit<OrderItem, 'id' | 'orderId'>[] = selectedItems.map(item => ({
        productId: item.productId,
        quantity:  item.quantity,
        price:     item.price,
      }));

      const fullAddress = savedAddress
        ? `${savedAddress.detail}, ${savedAddress.ward}, ${savedAddress.district}, ${savedAddress.province}`
        : '';

      const orderId = await createOrder(
        {
          userId:       user.id,
          customerName: savedAddress?.name || user.name,
          phone:        savedAddress?.phone || '',
          address:      fullAddress,
          totalAmount:  total,
          orderDate:    new Date().toISOString(),
          status:       'Pending',
        },
        orderItems
      );

      if (orderId) {
        const params = route.params?.selectedItems;
        if (params) {
          removeMultipleFromCart(selectedItems.map(i => i.productId));
        } else {
          clearCart();
        }
        Alert.alert(
          '🎉 Đặt hàng thành công',
          `Mã đơn hàng: #${orderId}\nPhương thức: ${selectedPayment.label}\nDự kiến: ${selectedShipping.eta}`,
          [{ text: 'OK', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Main' }] }) }]
        );
      } else {
        Alert.alert('Lỗi', 'Đặt hàng thất bại, vui lòng thử lại');
      }
    } catch {
      Alert.alert('Lỗi', 'Đặt hàng thất bại, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={S.screen}>
      {/* ── Header ── */}
      <View style={S.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={S.headerBtn}>
          <Ionicons name="close" size={22} color="#333" />
        </TouchableOpacity>
        <Text style={S.headerTitle}>Xác Nhận Đơn Hàng</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>

        {/* ── Địa chỉ giao hàng ── */}
        <TouchableOpacity style={S.addressCard} onPress={handleEditAddress} activeOpacity={0.85}>
          <View style={S.addressLeft}>
            <Ionicons name="location" size={18} color={BLUE} style={{ marginTop: 1 }} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              {savedAddress ? (
                <>
                  <View style={S.addrNameRow}>
                    <Text style={S.addrName}>{savedAddress.name}</Text>
                    <Text style={S.addrPhone}>{savedAddress.phone}</Text>
                  </View>
                  <View style={S.addrTypeTag}>
                    <Ionicons
                      name={savedAddress.type === 'home' ? 'home-outline' : 'business-outline'}
                      size={10}
                      color={BLUE}
                    />
                    <Text style={S.addrTypeText}>
                      {savedAddress.type === 'home' ? 'Nhà' : 'Văn phòng'}
                    </Text>
                  </View>
                  <Text style={S.addrDetail} numberOfLines={2}>
                    {savedAddress.detail}, {savedAddress.ward},{'\n'}
                    {savedAddress.district}, {savedAddress.province}
                  </Text>
                </>
              ) : (
                <Text style={S.addrEmpty}>Thêm địa chỉ giao hàng</Text>
              )}
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#aaa" />
        </TouchableOpacity>

        {/* Warning note */}
        <View style={S.warningNote}>
          <Ionicons name="warning-outline" size={14} color={YELLOW} />
          <Text style={S.warningText}>Lưu ý: Sử dụng địa chỉ nhận hàng trước sáp nhập</Text>
        </View>

        {/* ── Chọn hình thức giao hàng ── */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>Chọn Hình Thức Giao Hàng</Text>
          {SHIPPING_METHODS.map(m => (
            <TouchableOpacity
              key={m.id}
              style={[S.shippingOption, shipping === m.id && S.shippingOptionActive]}
              onPress={() => setShipping(m.id)}
            >
              <View style={[S.radioOuter, shipping === m.id && S.radioOuterActive]}>
                {shipping === m.id && <View style={S.radioInner} />}
              </View>
              <Text style={[S.shippingLabel, shipping === m.id && S.shippingLabelActive]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Sản phẩm + thông tin giao ── */}
        <View style={S.section}>
          {/* Delivery date header */}
          <View style={S.deliveryHeader}>
            <View style={S.deliveryIconWrap}>
              <Ionicons name="calendar-outline" size={14} color="#fff" />
            </View>
            <Text style={S.deliveryDate}>{selectedShipping.eta}</Text>
          </View>

          {/* Shipping type + fee */}
          <View style={S.shippingFeeRow}>
            <Text style={S.shippingFeeLabel}>
              {selectedShipping.label.toUpperCase()}
            </Text>
            <Text style={S.shippingFeeValue}>{fmt(selectedShipping.fee)}</Text>
          </View>

          {/* Items */}
          {selectedItems.map(item => {
            const oldPrice = Math.round(item.price / (1 - DISCOUNT_RATE) / 1000) * 1000;
            return (
              <View key={item.productId} style={S.itemRow}>
                <Image source={{ uri: item.img }} style={S.itemImg} resizeMode="contain" />
                <View style={S.itemInfo}>
                  <Text style={S.itemName} numberOfLines={2}>{item.name}</Text>
                  <Text style={S.itemQty}>SL: x {item.quantity}</Text>
                  <View style={S.itemPriceRow}>
                    <Text style={S.itemOldPrice}>{fmt(oldPrice)}</Text>
                    <Text style={S.itemPrice}>{fmt(item.price)}</Text>
                    <Ionicons name="pricetag-outline" size={13} color={ORANGE} style={{ marginLeft: 4 }} />
                  </View>
                </View>
              </View>
            );
          })}

          {/* Shipping provider */}
          <Text style={S.shippingProvider}>
            Được giao bởi Velvy Smart Logistics (giao từ TP. Hồ Chí Minh)
          </Text>
        </View>

        {/* ── Mã khuyến mãi ── */}
        <TouchableOpacity style={S.couponRow}>
          <Ionicons name="pricetag-outline" size={16} color={BLUE} />
          <Text style={S.couponText}>Thêm mã khuyến mãi của Shop</Text>
          <Ionicons name="chevron-forward" size={16} color="#aaa" />
        </TouchableOpacity>

        {/* ── VIP / ASA / Velvy KM ── */}
        <View style={S.section}>
          {/* VIP */}
          <View style={S.discountToggleRow}>
            <View style={S.discountToggleLeft}>
              <View style={[S.discountBadge, { backgroundColor: '#FFD700' }]}>
                <Text style={S.discountBadgeText}>VIP</Text>
              </View>
              <View style={{ marginLeft: 10 }}>
                <Text style={S.discountToggleLabel}>Chưa áp dụng giảm giá</Text>
                <Text style={S.discountToggleSub}>Vì chưa sở hữu điểm VIP</Text>
              </View>
            </View>
            <Switch
              value={vipDiscount}
              onValueChange={setVipDiscount}
              trackColor={{ false: '#E0E0E0', true: BLUE + '88' }}
              thumbColor={vipDiscount ? BLUE : '#f4f3f4'}
            />
          </View>

          <View style={S.divider} />

          {/* ASA */}
          <View style={S.discountToggleRow}>
            <View style={S.discountToggleLeft}>
              <View style={[S.discountBadge, { backgroundColor: '#EF4444' }]}>
                <Text style={S.discountBadgeText}>A</Text>
              </View>
              <View style={{ marginLeft: 10 }}>
                <Text style={S.discountToggleLabel}>
                  Chưa áp dụng giảm giá{' '}
                  <Ionicons name="information-circle-outline" size={13} color="#aaa" />
                </Text>
                <Text style={S.discountToggleSub}>Vì chưa đạt đủ số lượng ASA</Text>
              </View>
            </View>
            <Switch
              value={asaDiscount}
              onValueChange={setAsaDiscount}
              trackColor={{ false: '#E0E0E0', true: BLUE + '88' }}
              thumbColor={asaDiscount ? BLUE : '#f4f3f4'}
            />
          </View>

          <View style={S.divider} />

          {/* Velvy KM */}
          <TouchableOpacity style={S.velvyKmRow}>
            <Ionicons name="pricetag-outline" size={15} color={BLUE} />
            <Text style={S.velvyKmText}>Velvy khuyến mãi</Text>
            <View style={S.kmTagWrap}>
              <View style={S.kmTag}><Text style={S.kmTagText}>FREESHIP</Text></View>
              <View style={S.kmTag}><Text style={S.kmTagText}>{fmt(couponDisc)}</Text></View>
            </View>
            <Ionicons name="chevron-forward" size={15} color="#aaa" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        {/* ── Phương thức thanh toán ── */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>Phương Thức Thanh Toán</Text>
          {PAYMENT_METHODS.map(m => (
            <TouchableOpacity
              key={m.id}
              style={[S.paymentOption, payment === m.id && S.paymentOptionActive]}
              onPress={() => setPayment(m.id)}
            >
              <View style={[S.paymentIconWrap, { backgroundColor: m.color + '18' }]}>
                <Ionicons name={m.icon} size={20} color={m.color} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[S.paymentLabel, payment === m.id && S.paymentLabelActive]}>
                  {m.label}
                </Text>
                {m.sub && <Text style={S.paymentSub}>{m.sub}</Text>}
              </View>
              <View style={[S.radioOuter, payment === m.id && S.radioOuterActive]}>
                {payment === m.id && <View style={S.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Tóm tắt giá ── */}
        <View style={S.summaryCard}>
          <View style={S.summaryRow}>
            <Text style={S.summaryLabel}>Tổng tiền hàng</Text>
            <Text style={S.summaryValue}>{fmt(originalSum)}</Text>
          </View>
          <View style={S.summaryRow}>
            <Text style={S.summaryLabel}>Giảm giá trực tiếp</Text>
            <Text style={[S.summaryValue, { color: GREEN }]}>-{fmt(directDisc)}</Text>
          </View>
          <View style={S.summaryRow}>
            <Text style={S.summaryLabel}>Giảm giá từ Velvy</Text>
            <Text style={[S.summaryValue, { color: GREEN }]}>-{fmt(couponDisc)}</Text>
          </View>
          <View style={S.summaryRow}>
            <Text style={S.summaryLabel}>Phí vận chuyển</Text>
            <Text style={S.summaryValue}>{fmt(shippingFee)}</Text>
          </View>
          <View style={[S.divider, { marginHorizontal: 0, marginVertical: 8 }]} />
          <View style={S.summaryRow}>
            <Text style={S.summaryLabelBold}>Tổng thanh toán</Text>
            <Text style={S.summaryTotal}>{fmt(total)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* ── Bottom bar ── */}
      <View style={S.bottomBar}>
        <View style={S.bottomLeft}>
          <Text style={S.bottomTotal}>{fmt(total)}</Text>
          <Text style={S.bottomSavings}>Tiết kiệm {fmt(savings)}</Text>
        </View>
        <TouchableOpacity
          style={[S.orderBtn, loading && S.orderBtnDisabled]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          <Text style={S.orderBtnText}>{loading ? 'Đang xử lý...' : 'Đặt Hàng'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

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
  headerBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },

  // Address card
  addressCard: {
    backgroundColor: '#fff',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  addressLeft: { flex: 1, flexDirection: 'row', alignItems: 'flex-start' },
  addrNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  addrName: { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  addrPhone: { fontSize: 13, color: '#555' },
  addrTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#EBF5FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    marginBottom: 5,
  },
  addrTypeText: { fontSize: 10, color: BLUE, fontWeight: '600' },
  addrDetail: { fontSize: 12, color: '#555', lineHeight: 17 },
  addrEmpty: { fontSize: 14, color: BLUE, fontWeight: '600' },

  // Warning
  warningNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FDE68A',
  },
  warningText: { fontSize: 12, color: '#92400E', flex: 1 },

  // Sections
  section: {
    backgroundColor: '#fff',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 12 },

  divider: { height: 1, backgroundColor: '#F0F0F0', marginHorizontal: 0, marginVertical: 6 },

  // Shipping selection
  shippingOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
    gap: 12,
    backgroundColor: '#FAFAFA',
  },
  shippingOptionActive: {
    borderColor: BLUE,
    backgroundColor: '#EBF5FF',
  },
  shippingLabel: { fontSize: 14, color: '#333' },
  shippingLabelActive: { fontWeight: '700', color: BLUE },

  // Radio button
  radioOuter: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: '#CCC',
    justifyContent: 'center', alignItems: 'center',
  },
  radioOuterActive: { borderColor: BLUE },
  radioInner: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: BLUE,
  },

  // Delivery
  deliveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  deliveryIconWrap: {
    width: 22, height: 22, borderRadius: 4,
    backgroundColor: GREEN,
    justifyContent: 'center', alignItems: 'center',
  },
  deliveryDate: { fontSize: 13, fontWeight: '700', color: GREEN },

  shippingFeeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  shippingFeeLabel: { fontSize: 13, fontWeight: '700', color: '#1a1a1a' },
  shippingFeeValue: { fontSize: 13, fontWeight: '700', color: '#1a1a1a' },

  // Items
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  itemImg: {
    width: 64, height: 64,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, color: '#1a1a1a', lineHeight: 18, marginBottom: 3 },
  itemQty: { fontSize: 12, color: '#888', marginBottom: 4 },
  itemPriceRow: { flexDirection: 'row', alignItems: 'center' },
  itemOldPrice: { fontSize: 12, color: '#aaa', textDecorationLine: 'line-through', marginRight: 6 },
  itemPrice: { fontSize: 14, fontWeight: '700', color: RED },

  shippingProvider: {
    fontSize: 11,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 4,
    lineHeight: 16,
  },

  // Coupon row
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  couponText: { flex: 1, fontSize: 13, color: '#333' },

  // VIP / ASA / KM toggles
  discountToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  discountToggleLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  discountBadge: {
    width: 28, height: 28, borderRadius: 6,
    justifyContent: 'center', alignItems: 'center',
  },
  discountBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  discountToggleLabel: { fontSize: 13, color: '#1a1a1a', fontWeight: '500' },
  discountToggleSub: { fontSize: 11, color: '#888', marginTop: 1 },

  velvyKmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  velvyKmText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#1a1a1a' },
  kmTagWrap: { flexDirection: 'row', gap: 6 },
  kmTag: {
    borderWidth: 1.5,
    borderColor: BLUE,
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  kmTagText: { fontSize: 11, fontWeight: '700', color: BLUE },

  // Payment methods
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#FAFAFA',
  },
  paymentOptionActive: {
    borderColor: BLUE,
    backgroundColor: '#EBF5FF',
  },
  paymentIconWrap: {
    width: 40, height: 40, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  paymentLabel: { fontSize: 14, color: '#333', fontWeight: '500' },
  paymentLabelActive: { color: BLUE, fontWeight: '700' },
  paymentSub: { fontSize: 11, color: '#888', marginTop: 2 },

  // Summary card
  summaryCard: {
    backgroundColor: '#fff',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  summaryLabel: { fontSize: 13, color: '#555' },
  summaryLabelBold: { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  summaryValue: { fontSize: 13, color: '#1a1a1a' },
  summaryTotal: { fontSize: 16, fontWeight: '800', color: '#1a1a1a' },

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
  orderBtn: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 10,
  },
  orderBtnDisabled: { backgroundColor: '#FFAB9C' },
  orderBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
