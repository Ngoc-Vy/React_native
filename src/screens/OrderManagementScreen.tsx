// Order Management Screen
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Platform,
    StatusBar,
} from 'react-native';
import {
    Order,
    OrderItem,
    fetchAllOrders,
    fetchOrderItems,
    updateOrderStatus,
} from '../components/database';

const statuses = ['Pending', 'Processing', 'Shipping', 'Completed', 'Cancelled'];
const statusColors = {
  Pending: '#FF9500',
  Processing: '#007AFF',
  Shipping: '#5856D6',
  Completed: '#34C759',
  Cancelled: '#FF3B30',
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'Pending':
      return 'Chờ xử lý';
    case 'Processing':
      return 'Đang xử lý';
    case 'Shipping':
      return 'Đang giao';
    case 'Completed':
      return 'Hoàn thành';
    case 'Cancelled':
      return 'Đã hủy';
    default:
      return status;
  }
};

const OrderManagementScreen = () => {
  const navigation = useNavigation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const fetchedOrders = await fetchAllOrders();
    setOrders(fetchedOrders);
  };

  const handleViewOrder = async (order: Order) => {
    setSelectedOrder(order);
    const items = await fetchOrderItems(order.id);
    setOrderItems(items);
    setSelectedOrderId(order.id);
    setModalVisible(true);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedOrder) return;
    const success = await updateOrderStatus(selectedOrder.id, newStatus);
    if (success) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
      loadOrders();
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price).replace(/\s+/g, '');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <TouchableOpacity style={styles.orderCard} onPress={() => handleViewOrder(item)}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}># {item.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColors[item.status as keyof typeof statusColors] + '20' }]}>
          <Text style={[styles.statusText, { color: statusColors[item.status as keyof typeof statusColors] }]}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>
      <Text style={styles.customerName}>{item.customerName}</Text>
      <Text style={styles.orderDate}>{formatDate(item.orderDate)}</Text>
      <Text style={styles.orderTotal}>{formatPrice(item.totalAmount)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A94FF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quản lý đơn hàng</Text>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.orderList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={80} color="#ddd" />
            <Text style={styles.emptyText}>Chưa có đơn hàng nào</Text>
          </View>
        }
      />

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Chi tiết đơn hàng #{selectedOrder?.id}</Text>
              <View style={styles.placeholder} />
            </View>
            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedOrder && (
                <>
                  <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
                    <Text style={styles.infoLabel}>Họ tên: <Text style={styles.infoValue}>{selectedOrder.customerName}</Text></Text>
                    <Text style={styles.infoLabel}>SĐT: <Text style={styles.infoValue}>{selectedOrder.phone}</Text></Text>
                    <Text style={styles.infoLabel}>Địa chỉ: <Text style={styles.infoValue}>{selectedOrder.address}</Text></Text>
                  </View>

                  <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Trạng thái đơn hàng</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusPicker}>
                      {statuses.map((status) => (
                        <TouchableOpacity
                          key={status}
                          style={[
                            styles.statusChip,
                            selectedOrder.status === status && {
                              backgroundColor: statusColors[status as keyof typeof statusColors],
                            },
                          ]}
                          onPress={() => handleUpdateStatus(status)}
                        >
                          <Text
                            style={[
                              styles.statusChipText,
                              selectedOrder.status === status && { color: '#fff' },
                            ]}
                          >
                            {getStatusText(status)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>

                  <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Sản phẩm</Text>
                    {orderItems.map((item, index) => (
                      <View key={index} style={styles.orderItem}>
                        {item.productImg && (
                          <Image
                            source={{ uri: item.productImg }}
                            style={styles.itemImage}
                            resizeMode="cover"
                          />
                        )}
                        <View style={styles.itemInfo}>
                          <Text style={styles.itemName} numberOfLines={2}>
                            {item.productName || 'Sản phẩm'}
                          </Text>
                          <View style={styles.itemMeta}>
                            <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
                            <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.totalSection}>
                    <Text style={styles.totalLabel}>Tổng tiền</Text>
                    <Text style={styles.totalValue}>{formatPrice(selectedOrder.totalAmount)}</Text>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingBottom: 12,
    backgroundColor: '#1A94FF',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 32,
  },
  orderList: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  customerName: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  orderTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginTop: 4,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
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
  },
  infoSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  infoValue: {
    color: '#333',
    fontWeight: '500',
  },
  statusPicker: {
    flexDirection: 'row',
  },
  statusChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F5F5FA',
    borderRadius: 20,
    marginRight: 8,
  },
  statusChipText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  orderItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 6,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  itemQuantity: {
    fontSize: 13,
    color: '#666',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
});

export default OrderManagementScreen;
