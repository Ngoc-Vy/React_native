// Order History Screen — Tiki-style
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { fetchOrderItems, fetchOrdersByUser, Order, OrderItem as OrderItemType } from '../components/database';
import { useAppContext } from '../context/AppContext';

const BLUE   = '#1A94FF';
const RED    = '#FF3B30';
const GREEN  = '#22C55E';
const ORANGE = '#FF6B35';
const BG     = '#F4F6F8';

const STATUS_TABS = [
  { key: 'All',        label: 'Tất cả' },
  { key: 'Pending',    label: 'Chờ thanh toán' },
  { key: 'Processing', label: 'Đang xử lý' },
  { key: 'Shipping',   label: 'Đang vận chuyển' },
  { key: 'Completed',  label: 'Hoàn thành' },
  { key: 'Cancelled',  label: 'Đã hủy' },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending':    return ORANGE;
    case 'Processing': return BLUE;
    case 'Shipping':   return '#8B5CF6';
    case 'Completed':  return GREEN;
    case 'Cancelled':  return RED;
    default:           return '#888';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'Pending':    return 'Chờ thanh toán';
    case 'Processing': return 'Đang xử lý';
    case 'Shipping':   return 'Đang vận chuyển';
    case 'Completed':  return 'Hoàn thành';
    case 'Cancelled':  return 'Đã hủy';
    default:           return status;
  }
};

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN').format(p) + ' đ';

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  return `Giao ${days[d.getDay()]}, ${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}`;
};

type OrderWithItems = Order & { items: OrderItemType[] };

const OrderHistoryScreen = () => {
  const navigation = useNavigation<any>();
  const { user } = useAppContext();
  const [allOrders, setAllOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch]       = useState('');

  const loadOrders = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    try {
      const orders = await fetchOrdersByUser(user.id);
      const withItems = await Promise.all(
        orders.map(async o => ({
          ...o,
          items: await fetchOrderItems(o.id),
        }))
      );
      setAllOrders(withItems);
    } catch (_) {}
    setLoading(false);
  }, [user]);

  useFocusEffect(useCallback(() => { loadOrders(); }, [loadOrders]));

  const filtered = allOrders.filter(o => {
    const matchTab = activeTab === 'All' || o.status === activeTab;
    const q = search.toLowerCase();
    const matchSearch =
      q === '' ||
      String(o.id).includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.items.some(i => (i.productName ?? '').toLowerCase().includes(q));
    return matchTab && matchSearch;
  });

  const renderOrderCard = ({ item: order }: { item: OrderWithItems }) => {
    const statusColor = getStatusColor(order.status);
    const firstItem   = order.items[0];

    return (
      <View style={S.orderCard}>
        {/* Status header */}
        <View style={S.cardHeader}>
          <Ionicons name="storefront-outline" size={14} color="#555" />
          <Text style={S.shopName}>Velvy Trading</Text>
          <View style={[S.statusBadge, { backgroundColor: statusColor + '18' }]}>
            <Text style={[S.statusText, { color: statusColor }]}>
              {getStatusLabel(order.status)}
            </Text>
          </View>
        </View>

        {/* Delivery date */}
        <Text style={S.deliveryDate}>{formatDate(order.orderDate)}</Text>

        {/* Items */}
        {order.items.map((it, idx) => (
          <View key={it.id} style={[S.itemRow, idx > 0 && { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F5F5F5' }]}>
            <Image
              source={{ uri: it.productImg ?? 'https://via.placeholder.com/80' }}
              style={S.itemImg}
              resizeMode="cover"
            />
            <View style={S.itemInfo}>
              <Text style={S.itemName} numberOfLines={2}>{it.productName ?? 'Sản phẩm'}</Text>
              <Text style={S.itemMeta}>Số lượng: {it.quantity} | {fmt(it.price)}</Text>
              <View style={S.returnBadge}>
                <Ionicons name="refresh-circle-outline" size={12} color={GREEN} />
                <Text style={S.returnText}>30 NGÀY ĐỔI TRẢ</Text>
              </View>
            </View>
          </View>
        ))}

        <View style={S.divider} />

        {/* Total */}
        <View style={S.totalRow}>
          <Text style={S.totalLabel}>Thành tiền:</Text>
          <Text style={S.totalValue}>{fmt(order.totalAmount)}</Text>
        </View>

        {/* Action buttons */}
        <View style={S.actionRow}>
          <TouchableOpacity style={S.detailBtn}>
            <Text style={S.detailBtnText}>Xem Chi Tiết</Text>
          </TouchableOpacity>
          <TouchableOpacity style={S.trackBtn}>
            <Text style={S.trackBtnText}>Theo Dõi Đơn</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={S.screen}>
      {/* Header */}
      <View style={S.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={S.headerTitle}>Đơn Hàng Của Tôi</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search bar */}
      <View style={S.searchWrap}>
        <Ionicons name="search-outline" size={16} color="#aaa" style={{ marginRight: 8 }} />
        <TextInput
          style={S.searchInput}
          placeholder="Tìm Mã đơn hàng, Nhà bán, Tên sản ..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color="#ccc" />
          </TouchableOpacity>
        )}
      </View>

      {/* Status tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={S.tabsScroll}
        contentContainerStyle={S.tabsContainer}
      >
        {STATUS_TABS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[S.tab, activeTab === tab.key && S.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[S.tabText, activeTab === tab.key && S.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      {loading ? (
        <View style={S.center}>
          <ActivityIndicator size="large" color={BLUE} />
        </View>
      ) : !user ? (
        <View style={S.center}>
          <Ionicons name="person-outline" size={60} color="#ddd" />
          <Text style={S.emptyText}>Vui lòng đăng nhập để xem đơn hàng</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={S.center}>
          <Ionicons name="receipt-outline" size={70} color="#ddd" />
          <Text style={S.emptyText}>Chưa có đơn hàng nào</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderOrderCard}
          keyExtractor={o => o.id.toString()}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            <View style={S.footer}>
              <Text style={S.footerText}>Bạn đã xem hết danh sách</Text>
            </View>
          }
        />
      )}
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
    backgroundColor: BLUE,
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingBottom: 14,
    paddingHorizontal: 10,
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },

  // Search
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 12,
    marginBottom: 4,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    padding: 0,
  },

  // Tabs
  tabsScroll: { flexGrow: 0, backgroundColor: '#fff', marginTop: 8 },
  tabsContainer: { paddingHorizontal: 12, paddingVertical: 6, gap: 6 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  tabActive: {
    borderColor: BLUE,
    backgroundColor: BLUE + '10',
  },
  tabText: { fontSize: 13, color: '#666', fontWeight: '500' },
  tabTextActive: { color: BLUE, fontWeight: '700' },

  // List
  list: { padding: 12, paddingBottom: 24 },

  // Order card
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
    gap: 6,
  },
  shopName: { flex: 1, fontSize: 13, fontWeight: '700', color: '#1a1a1a' },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: '700' },

  deliveryDate: {
    fontSize: 13,
    fontWeight: '700',
    color: GREEN,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
  },

  // Item row
  itemRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'flex-start',
    gap: 12,
  },
  itemImg: {
    width: 76,
    height: 76,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, color: '#1a1a1a', lineHeight: 18, marginBottom: 4 },
  itemMeta: { fontSize: 12, color: '#888', marginBottom: 6 },
  returnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GREEN + '18',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 4,
  },
  returnText: { fontSize: 10, fontWeight: '700', color: GREEN },

  divider: { height: 1, backgroundColor: '#F5F5F5', marginHorizontal: 14, marginVertical: 8 },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 10,
    gap: 6,
  },
  totalLabel: { fontSize: 13, color: '#555' },
  totalValue: { fontSize: 15, fontWeight: '800', color: '#1a1a1a' },

  // Action buttons
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  detailBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: BLUE,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  detailBtnText: { fontSize: 13, fontWeight: '700', color: BLUE },
  trackBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: BLUE,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  trackBtnText: { fontSize: 13, fontWeight: '700', color: BLUE },

  // States
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 40 },
  emptyText: { fontSize: 15, color: '#bbb', marginTop: 12 },

  footer: { alignItems: 'center', paddingVertical: 16 },
  footerText: { fontSize: 13, color: '#aaa' },
});

export default OrderHistoryScreen;
