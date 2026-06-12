// Admin Dashboard Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { fetchAdminStats, AdminStats } from '../components/database';

const AdminDashboardScreen = () => {
  const navigation = useNavigation();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalCategories: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const adminStats = await fetchAdminStats();
    setStats(adminStats);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const StatCard = ({ icon, title, value, color }: { icon: string; title: string; value: string | number; color: string }) => (
    <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  const MenuButton = ({ icon, title, color, onPress }: { icon: string; title: string; color: string; onPress: () => void }) => (
    <TouchableOpacity style={styles.menuButton} onPress={onPress}>
      <View style={[styles.menuIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon as any} size={28} color={color} />
      </View>
      <Text style={styles.menuTitle}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A94FF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trang quản trị</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard icon="people-outline" title="Người dùng" value={stats.totalUsers} color="#007AFF" />
          <StatCard icon="folder-outline" title="Danh mục" value={stats.totalCategories} color="#FF9500" />
          <StatCard icon="cube-outline" title="Sản phẩm" value={stats.totalProducts} color="#34C759" />
          <StatCard icon="receipt-outline" title="Đơn hàng" value={stats.totalOrders} color="#5856D6" />
        </View>

        {/* Revenue Card */}
        <View style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <Text style={styles.revenueTitle}>Tổng doanh thu</Text>
            <Ionicons name="trending-up-outline" size={24} color="#34C759" />
          </View>
          <Text style={styles.revenueValue}>{formatPrice(stats.totalRevenue)}</Text>
        </View>

        {/* Management Menu */}
        <Text style={styles.sectionTitle}>Quản lý</Text>
        <View style={styles.menuGrid}>
          <MenuButton
            icon="people-outline"
            title="Người dùng"
            color="#007AFF"
            onPress={() => navigation.navigate('UserManagement' as never)}
          />
          <MenuButton
            icon="folder-outline"
            title="Danh mục"
            color="#FF9500"
            onPress={() => navigation.navigate('CategoryManagement' as never)}
          />
          <MenuButton
            icon="cube-outline"
            title="Sản phẩm"
            color="#34C759"
            onPress={() => navigation.navigate('ProductManagement' as never)}
          />
          <MenuButton
            icon="receipt-outline"
            title="Đơn hàng"
            color="#5856D6"
            onPress={() => navigation.navigate('OrderManagement' as never)}
          />
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    width: '48%',
    margin: '1%',
    elevation: 2,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
  },
  revenueCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    marginBottom: 20,
    elevation: 2,
  },
  revenueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  revenueTitle: {
    fontSize: 14,
    color: '#666',
  },
  revenueValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#34C759',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  menuButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    margin: '1%',
    alignItems: 'center',
    elevation: 2,
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});

export default AdminDashboardScreen;
