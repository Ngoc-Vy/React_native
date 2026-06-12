// Account Screen — Tiki-style (guest + logged-in)
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    Dimensions,
    Image,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { fetchProducts, Product, updateUser } from '../components/database';
import { useAppContext } from '../context/AppContext';

const { width: W } = Dimensions.get('window');
const BLUE   = '#1A94FF';
const RED    = '#FF3B30';
const ORANGE = '#FF6B35';
const GREEN  = '#22C55E';
const BG     = '#F4F6F8';

// Order status icons
const ORDER_STATUS = [
  { id: 'pending',  label: 'Chờ thanh\ntoán',   icon: 'wallet-outline' as const,          color: ORANGE },
  { id: 'process',  label: 'Đang\nxử lý',        icon: 'time-outline' as const,            color: BLUE },
  { id: 'ship',     label: 'Đang vận\nchuyển',   icon: 'car-outline' as const,             color: '#8B5CF6' },
  { id: 'done',     label: 'Đã giao',             icon: 'checkmark-circle-outline' as const,color: GREEN },
  { id: 'return',   label: 'Đổi trả',             icon: 'refresh-outline' as const,        color: RED },
];

// Logged-in menu items
const MENU_ITEMS = [
  { icon: 'heart-outline' as const,           label: 'Sản phẩm yêu thích',     color: RED },
  { icon: 'location-outline' as const,        label: 'Địa chỉ giao hàng',      color: BLUE },
  { icon: 'card-outline' as const,            label: 'Phương thức thanh toán',  color: GREEN },
  { icon: 'shield-checkmark-outline' as const,label: 'Bảo mật tài khoản',      color: '#8B5CF6' },
  { icon: 'help-circle-outline' as const,     label: 'Trung tâm hỗ trợ',       color: ORANGE },
  { icon: 'settings-outline' as const,        label: 'Cài đặt',                 color: '#555' },
];

const fmt = (p: number) => new Intl.NumberFormat('vi-VN').format(p) + 'đ';

export default function AccountScreen() {
  const navigation = useNavigation<any>();
  const { user, setUser, cartCount } = useAppContext();
  const [suggestProds, setSuggestProds] = useState<Product[]>([]);

  // Update Profile states
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');

  useFocusEffect(useCallback(() => {
    fetchProducts().then(p => setSuggestProds(p.slice(0, 8))).catch(() => {});
  }, []));

  const handleOpenUpdateModal = () => {
    if (user) {
      setEditName(user.name);
      setEditEmail(user.email);
      setEditPassword(user.password);
      setUpdateModalVisible(true);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (!editName.trim() || !editEmail.trim() || !editPassword.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    const updatedUser = {
      ...user,
      name: editName.trim(),
      email: editEmail.trim(),
      password: editPassword.trim(),
    };

    const success = await updateUser(updatedUser);
    if (success) {
      setUser(updatedUser);
      Alert.alert('Thành công', 'Đã cập nhật thông tin cá nhân');
      setUpdateModalVisible(false);
    } else {
      Alert.alert('Lỗi', 'Email đã tồn tại hoặc cập nhật thất bại');
    }
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đồng ý', style: 'destructive', onPress: () => setUser(null) },
    ]);
  };

  // ── Shared: suggest product card ──────────────────────────────────────
  const CONTENT_W = W - 14 * 2 - 14 * 2; // screen - marginHorizontal - section padding
  const CARD_W = Math.floor(CONTENT_W / 3);
  const renderSuggestCard = (item: Product) => {
    const oldPrice = Math.round(item.price * 1.25 / 1000) * 1000;
    const discount = Math.round((1 - item.price / oldPrice) * 100);
    return (
      <TouchableOpacity
        key={item.id}
        style={[S.suggestCard, { width: CARD_W }]}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        activeOpacity={0.88}
      >
        <View style={S.suggestImgWrap}>
          <Image source={{ uri: item.img }} style={S.suggestImg} />
          <View style={S.suggestLabels}>
            <View style={S.labelChip}><Text style={S.labelChipText}>FREESHIP</Text></View>
            <View style={S.labelChip}><Text style={S.labelChipText}>XTRA</Text></View>
          </View>
          <View style={S.suggestAuthRow}>
            <Ionicons name="checkmark-circle" size={9} color={BLUE} />
            <Text style={S.suggestAuthText}>CHÍNH HÃNG</Text>
          </View>
        </View>
        <View style={S.suggestBody}>
          <View style={S.starRow}>
            {[1,2,3,4,5].map(i => (
              <Ionicons key={i} name="star" size={9} color={i <= 4 ? '#FFA500' : '#ddd'} />
            ))}
          </View>
          <Text style={S.suggestName} numberOfLines={2}>{item.name}</Text>
          <Text style={S.suggestPrice}>{fmt(item.price)}</Text>
          <View style={S.suggestPriceRow}>
            <Text style={S.suggestDiscount}>-{discount}%</Text>
            <Text style={S.suggestOld}>{fmt(oldPrice)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ── Points row (shared) ────────────────────────────────────────────────
  const renderPointsRow = () => (
    <View style={S.pointsRow}>
      <View style={S.pointItem}>
        <View style={S.pointIconRow}>
          <View style={S.vipBadge}><Text style={S.vipText}>VIP</Text></View>
          <Text style={S.pointLabel}>Điểm VIP</Text>
        </View>
        <Text style={S.pointAction}>Tìm thêm</Text>
      </View>
      <View style={S.pointDivider} />
      <View style={S.pointItem}>
        <View style={S.pointIconRow}>
          <Text style={S.xuIcon}>🪙</Text>
          <Text style={S.pointLabel}>Tiki Xu</Text>
        </View>
        <Text style={S.pointAction}>Tìm thêm</Text>
      </View>
      <View style={S.pointDivider} />
      <View style={S.pointItem}>
        <View style={S.pointIconRow}>
          <Text style={S.couponIcon}>🏷</Text>
          <Text style={S.pointLabel}>Mã giảm giá</Text>
        </View>
        <Text style={S.pointAction}>Tìm thêm</Text>
      </View>
    </View>
  );

  // ── Order section (shared) ─────────────────────────────────────────────
  const renderOrderSection = () => (
    <View style={S.orderSection}>
      <TouchableOpacity
        style={S.orderHeader}
        onPress={() => navigation.navigate('OrderHistory')}
      >
        <Text style={S.sectionTitle}>Đơn hàng của tôi</Text>
        <Ionicons name="chevron-forward" size={16} color="#aaa" />
      </TouchableOpacity>
      <View style={S.orderStatusRow}>
        {ORDER_STATUS.map(s => (
          <TouchableOpacity
            key={s.id}
            style={S.orderStatusItem}
            onPress={() => navigation.navigate('OrderHistory')}
            activeOpacity={0.8}
          >
            <View style={[S.orderStatusIcon, { backgroundColor: s.color + '18' }]}>
              <Ionicons name={s.icon} size={22} color={s.color} />
            </View>
            <Text style={S.orderStatusLabel}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // GUEST VIEW
  // ─────────────────────────────────────────────────────────────────────────
  if (!user) {
    return (
      <View style={S.screen}>
        <StatusBar barStyle="light-content" backgroundColor={BLUE} />
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* Blue header */}
          <View style={S.guestHeader}>
            <View style={S.headerTopRow}>
              <Text style={S.headerTitle}>Tài khoản</Text>
              <View style={S.headerIcons}>
                <TouchableOpacity style={S.headerIconBtn} onPress={() => navigation.navigate('Cart')}>
                  <Ionicons name="cart-outline" size={22} color="#fff" />
                  {cartCount > 0 && (
                    <View style={S.headerBadge}>
                      <Text style={S.headerBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={S.headerIconBtn}>
                  <Ionicons name="notifications-outline" size={22} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={S.headerIconBtn}>
                  <Ionicons name="settings-outline" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Guest profile row */}
            <View style={S.guestProfileRow}>
              <View style={S.guestAvatar}>
                <Ionicons name="happy-outline" size={38} color="#fff" />
              </View>
              <View style={S.guestInfo}>
                <Text style={S.guestWelcome}>Chào mừng bạn đến với Velvy!</Text>
                <TouchableOpacity
                  style={S.loginBtn}
                  onPress={() => navigation.navigate('Login')}
                  activeOpacity={0.88}
                >
                  <Text style={S.loginBtnText}>Đăng nhập/tạo tài khoản</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Wave decoration */}
          <View style={S.waveDeco} />

          {/* Points row */}
          {renderPointsRow()}

          {/* Order section */}
          {renderOrderSection()}

          {/* Review section */}
          <TouchableOpacity style={S.reviewSection}>
            <Text style={S.sectionTitle}>Đánh giá sản phẩm</Text>
            <Ionicons name="chevron-forward" size={16} color="#aaa" />
          </TouchableOpacity>

          {/* Suggest products */}
          {suggestProds.length > 0 && (
            <View style={S.suggestSection}>
              <Text style={S.sectionTitle}>Bạn có thể thích</Text>
              <View style={S.suggestGrid}>
                {suggestProds.map(p => renderSuggestCard(p))}
              </View>
            </View>
          )}

          <View style={{ height: 80 }} />
        </ScrollView>
      </View>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // LOGGED-IN VIEW
  // ─────────────────────────────────────────────────────────────────────────
  const initials = user.name.slice(0, 2).toUpperCase();

  return (
    <View style={S.screen}>
      <StatusBar barStyle="light-content" backgroundColor={BLUE} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Blue header */}
        <View style={S.loggedHeader}>
          <View style={S.headerTopRow}>
            <Text style={S.headerTitle}>Tài khoản</Text>
            <View style={S.headerIcons}>
              <TouchableOpacity style={S.headerIconBtn} onPress={() => navigation.navigate('Cart')}>
                <Ionicons name="cart-outline" size={22} color="#fff" />
                {cartCount > 0 && (
                  <View style={S.headerBadge}>
                    <Text style={S.headerBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={S.headerIconBtn}>
                <Ionicons name="notifications-outline" size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={S.headerIconBtn}>
                <Ionicons name="settings-outline" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* User info */}
          <View style={S.loggedProfileRow}>
            <View style={S.loggedAvatar}>
              <Text style={S.loggedAvatarText}>{initials}</Text>
            </View>
            <View style={S.loggedInfo}>
              <View style={S.loggedNameRow}>
                <Text style={S.loggedName}>{user.name}</Text>
                <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.8)" />
              </View>
              <Text style={S.loggedEmail}>{user.email}</Text>
              <View style={S.memberBadge}>
                <Text style={S.memberBadgeText}>
                  {user.role === 'admin' ? '👑 Quản trị viên' : '✦ Thành viên'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Wave decoration */}
        <View style={S.waveDeco} />

        {/* VIP upgrade banner */}
        <TouchableOpacity style={S.vipBanner} activeOpacity={0.88}>
          <Ionicons name="diamond-outline" size={18} color="#8B5CF6" />
          <Text style={S.vipBannerText}>Nâng hạng & tận hưởng ưu đãi VIP</Text>
          <Ionicons name="chevron-forward" size={16} color="#aaa" />
        </TouchableOpacity>

        {/* Points row */}
        {renderPointsRow()}

        {/* Order section */}
        {renderOrderSection()}

        {/* Admin panel */}
        {user.role === 'admin' && (
          <TouchableOpacity
            style={S.adminBtn}
            onPress={() => navigation.navigate('AdminDashboard')}
            activeOpacity={0.88}
          >
            <Ionicons name="shield-half-outline" size={18} color="#fff" />
            <Text style={S.adminBtnText}>Bảng điều khiển Admin</Text>
            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        )}

        {/* Review */}
        <TouchableOpacity style={S.reviewSection}>
          <Text style={S.sectionTitle}>Đánh giá sản phẩm</Text>
          <Ionicons name="chevron-forward" size={16} color="#aaa" />
        </TouchableOpacity>

        {/* Menu items */}
        <View style={S.menuCard}>
          <TouchableOpacity
            style={[S.menuRow, S.menuRowBorder]}
            onPress={() => navigation.navigate('ProfileInfo')}
            activeOpacity={0.75}
          >
            <View style={[S.menuIconWrap, { backgroundColor: BLUE + '18' }]}>
              <Ionicons name="person-outline" size={18} color={BLUE} />
            </View>
            <Text style={S.menuText}>Thông tin tài khoản</Text>
            <Ionicons name="chevron-forward" size={15} color="#ddd" />
          </TouchableOpacity>

          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[S.menuRow, i < MENU_ITEMS.length - 1 && S.menuRowBorder]}
              activeOpacity={0.75}
            >
              <View style={[S.menuIconWrap, { backgroundColor: item.color + '18' }]}>
                <Ionicons name={item.icon} size={18} color={item.color} />
              </View>
              <Text style={S.menuText}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={15} color="#ddd" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Suggest products */}
        {suggestProds.length > 0 && (
          <View style={S.suggestSection}>
            <Text style={S.sectionTitle}>Bạn có thể thích</Text>
            <View style={S.suggestGrid}>
              {suggestProds.map(p => renderSuggestCard(p))}
            </View>
          </View>
        )}

        {/* Logout */}
        <TouchableOpacity style={S.logoutBtn} onPress={handleLogout} activeOpacity={0.88}>
          <Ionicons name="log-out-outline" size={18} color={RED} style={{ marginRight: 8 }} />
          <Text style={S.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Modal Cập nhật thông tin cá nhân */}
      <Modal visible={updateModalVisible} animationType="slide" transparent={true}>
        <View style={S.modalOverlay}>
          <View style={S.modalContent}>
            <View style={S.modalHeader}>
              <TouchableOpacity onPress={() => setUpdateModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={S.modalTitle}>Cập nhật thông tin</Text>
              <TouchableOpacity onPress={handleSaveProfile}>
                <Ionicons name="checkmark" size={24} color={BLUE} />
              </TouchableOpacity>
            </View>
            <View style={S.modalBody}>
              <View style={S.inputContainer}>
                <Text style={S.inputLabel}>Họ và tên</Text>
                <TextInput
                  style={S.input}
                  placeholder="Nhập họ tên"
                  value={editName}
                  onChangeText={setEditName}
                />
              </View>
              <View style={S.inputContainer}>
                <Text style={S.inputLabel}>Email</Text>
                <TextInput
                  style={S.input}
                  placeholder="Nhập email"
                  value={editEmail}
                  onChangeText={setEditEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <View style={S.inputContainer}>
                <Text style={S.inputLabel}>Mật khẩu mới</Text>
                <TextInput
                  style={S.input}
                  placeholder="Nhập mật khẩu mới"
                  value={editPassword}
                  onChangeText={setEditPassword}
                  secureTextEntry
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },

  // ── Guest header ──────────────────────────────────────────────────────────
  guestHeader: {
    backgroundColor: BLUE,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },

  // ── Logged-in header ─────────────────────────────────────────────────────
  loggedHeader: {
    backgroundColor: BLUE,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingHorizontal: 16,
    paddingBottom: 28,
  },

  // Shared header top row
  headerTopRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  headerIcons: { flexDirection: 'row', gap: 4 },
  headerIconBtn: { padding: 8, position: 'relative' },
  headerBadge: {
    position: 'absolute', top: 4, right: 4,
    minWidth: 14, height: 14, borderRadius: 7,
    backgroundColor: RED, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2,
  },
  headerBadgeText: { fontSize: 8, fontWeight: '800', color: '#fff' },

  // Guest profile
  guestProfileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  guestAvatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  guestInfo: { flex: 1 },
  guestWelcome: { fontSize: 15, fontWeight: '600', color: '#fff', marginBottom: 10 },
  loginBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1.5, borderColor: '#fff',
    borderRadius: 20, paddingHorizontal: 18, paddingVertical: 7,
  },
  loginBtnText: { fontSize: 13, fontWeight: '600', color: '#fff' },

  // Logged profile
  loggedProfileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  loggedAvatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center', alignItems: 'center',
  },
  loggedAvatarText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  loggedInfo: { flex: 1 },
  loggedNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  loggedName: { fontSize: 17, fontWeight: '700', color: '#fff' },
  loggedEmail: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 6 },
  memberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99,
  },
  memberBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600' },

  // Wave decoration (curve effect)
  waveDeco: {
    height: 16, backgroundColor: BLUE,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    marginBottom: 8,
  },

  // VIP banner
  vipBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 14,
    borderRadius: 10, padding: 12, gap: 8, marginBottom: 8,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,
  },
  vipBannerText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#1a1a1a' },

  // Points row
  pointsRow: {
    flexDirection: 'row',
    backgroundColor: '#fff', marginHorizontal: 14, borderRadius: 10,
    marginBottom: 8, paddingVertical: 12,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,
  },
  pointItem: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  pointIconRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  vipBadge: {
    backgroundColor: '#8B5CF6', borderRadius: 4,
    paddingHorizontal: 5, paddingVertical: 1,
  },
  vipText: { fontSize: 9, fontWeight: '800', color: '#fff' },
  xuIcon: { fontSize: 14 },
  couponIcon: { fontSize: 14 },
  pointLabel: { fontSize: 12, color: '#555', fontWeight: '500' },
  pointAction: { fontSize: 12, color: BLUE, fontWeight: '600' },
  pointDivider: { width: 1, backgroundColor: '#F0F0F0', marginVertical: 4 },

  // Order section
  orderSection: {
    backgroundColor: '#fff', marginHorizontal: 14, borderRadius: 10,
    marginBottom: 8, paddingBottom: 12,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,
  },
  orderHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#F8F8F8',
  },
  orderStatusRow: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 4 },
  orderStatusItem: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  orderStatusIcon: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center', marginBottom: 5,
  },
  orderStatusLabel: { fontSize: 10, color: '#555', textAlign: 'center', lineHeight: 14 },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },

  // Review section
  reviewSection: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 14, borderRadius: 10,
    padding: 14, marginBottom: 8,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,
  },

  // Admin button
  adminBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#8B5CF6', marginHorizontal: 14,
    borderRadius: 10, padding: 12, marginBottom: 8,
  },
  adminBtnText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#fff' },

  // Menu card
  menuCard: {
    backgroundColor: '#fff', marginHorizontal: 14, borderRadius: 10,
    marginBottom: 8, overflow: 'hidden',
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 13,
  },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F8F8F8' },
  menuIconWrap: {
    width: 36, height: 36, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  menuText: { flex: 1, fontSize: 14, color: '#1a1a1a', fontWeight: '500' },

  // Suggest products
  suggestSection: {
    backgroundColor: '#fff', marginHorizontal: 14, borderRadius: 10,
    padding: 14, marginBottom: 8,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,
  },
  suggestGrid: {
    flexDirection: 'row', flexWrap: 'wrap', marginTop: 12,
  },
  suggestCard: { marginBottom: 8, paddingHorizontal: 2 },
  suggestImgWrap: { position: 'relative', borderRadius: 8, overflow: 'hidden' },
  suggestImg: {
    width: '100%', aspectRatio: 1,
    resizeMode: 'cover', backgroundColor: '#F8F8F8', borderRadius: 8,
  },
  suggestLabels: {
    position: 'absolute', top: 4, left: 4,
    flexDirection: 'row', gap: 2,
  },
  labelChip: {
    backgroundColor: '#E8F4FF', paddingHorizontal: 3, paddingVertical: 1, borderRadius: 3,
  },
  labelChipText: { fontSize: 7, fontWeight: '700', color: BLUE },
  suggestAuthRow: {
    position: 'absolute', bottom: 4, left: 4,
    flexDirection: 'row', alignItems: 'center', gap: 2,
    backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 3, paddingVertical: 1, borderRadius: 3,
  },
  suggestAuthText: { fontSize: 7, fontWeight: '700', color: BLUE },
  suggestBody: { paddingTop: 5 },
  starRow: { flexDirection: 'row', marginBottom: 2 },
  suggestName: { fontSize: 11, color: '#1a1a1a', lineHeight: 15, marginBottom: 3, minHeight: 30 },
  suggestPrice: { fontSize: 13, fontWeight: '700', color: RED },
  suggestPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  suggestDiscount: { fontSize: 9, fontWeight: '700', color: ORANGE },
  suggestOld: { fontSize: 10, color: '#aaa', textDecorationLine: 'line-through' },

  // Logout
  logoutBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 14, borderRadius: 10,
    padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: RED + '30',
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: RED },

  // Modal styles for profile update
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  modalBody: {
    padding: 20,
    paddingBottom: 40,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#F5F5FA',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
  },
});
