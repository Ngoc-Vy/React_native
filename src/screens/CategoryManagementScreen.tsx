// Category Management Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  TextInput,
  Modal,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Category, fetchCategories, addCategory, updateCategory, deleteCategory, addProduct } from '../components/database';

const CategoryManagementScreen = () => {
  const navigation = useNavigation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryImage, setCategoryImage] = useState('');

  // Add Product to Category states
  const [addProdModalVisible, setAddProdModalVisible] = useState(false);
  const [selectedCategoryForProduct, setSelectedCategoryForProduct] = useState<Category | null>(null);
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductImage, setNewProductImage] = useState('');
  const [newProductDescription, setNewProductDescription] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const fetchedCategories = await fetchCategories();
    setCategories(fetchedCategories);
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCategoryName(category.name);
      setCategoryImage(category.img || '');
    } else {
      setEditingCategory(null);
      setCategoryName('');
      setCategoryImage('');
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên danh mục');
      return;
    }

    let success;
    if (editingCategory) {
      success = await updateCategory(editingCategory.id, categoryName, categoryImage);
    } else {
      success = await addCategory(categoryName, categoryImage);
    }

    if (success) {
      Alert.alert('Thành công', editingCategory ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục');
      setModalVisible(false);
      loadCategories();
    }
  };

  const handleDeleteCategory = (category: Category) => {
    Alert.alert(
      'Xác nhận',
      `Bạn có chắc muốn xóa danh mục ${category.name}?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteCategory(category.id);
            if (result.success) {
              Alert.alert('Thành công', 'Đã xóa danh mục');
              loadCategories();
            } else {
              Alert.alert('Lỗi', result.message);
            }
          },
        },
      ]
    );
  };

  const handleOpenAddProductModal = (category: Category) => {
    setSelectedCategoryForProduct(category);
    setNewProductName('');
    setNewProductPrice('');
    setNewProductImage('');
    setNewProductDescription('');
    setAddProdModalVisible(true);
  };

  const handleSaveProduct = async () => {
    if (!selectedCategoryForProduct) return;
    if (!newProductName.trim() || !newProductPrice.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên và giá sản phẩm');
      return;
    }

    const price = parseFloat(newProductPrice);
    if (isNaN(price) || price <= 0) {
      Alert.alert('Lỗi', 'Giá sản phẩm không hợp lệ');
      return;
    }

    const success = await addProduct({
      name: newProductName,
      price,
      img: newProductImage.trim() || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
      categoryId: selectedCategoryForProduct.id,
      description: newProductDescription,
    });

    if (success) {
      Alert.alert('Thành công', `Đã thêm sản phẩm vào loại "${selectedCategoryForProduct.name}"`);
      setAddProdModalVisible(false);
    } else {
      Alert.alert('Lỗi', 'Thêm sản phẩm thất bại');
    }
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <View style={styles.categoryCard}>
      <View style={styles.categoryImageContainer}>
        {item.img ? (
          <Ionicons name="image-outline" size={32} color="#0D5CB6" />
        ) : (
          <Ionicons name="folder-outline" size={32} color="#0D5CB6" />
        )}
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
      <View style={styles.categoryActions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.addProdBtn]}
          onPress={() => handleOpenAddProductModal(item)}
        >
          <Ionicons name="add-circle-outline" size={18} color="#22C55E" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleOpenModal(item)}
        >
          <Ionicons name="create-outline" size={18} color="#0D5CB6" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => handleDeleteCategory(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A94FF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quản lý danh mục</Text>
        <TouchableOpacity onPress={() => handleOpenModal()} style={styles.addBtn}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.categoryList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-outline" size={80} color="#ddd" />
            <Text style={styles.emptyText}>Chưa có danh mục nào</Text>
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
              <Text style={styles.modalTitle}>{editingCategory ? 'Sửa danh mục' : 'Thêm danh mục'}</Text>
              <TouchableOpacity onPress={handleSave}>
                <Ionicons name="checkmark" size={24} color="#0D5CB6" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Tên danh mục</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên danh mục"
                  value={categoryName}
                  onChangeText={setCategoryName}
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>URL hình ảnh (tùy chọn)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập URL hình ảnh"
                  value={categoryImage}
                  onChangeText={setCategoryImage}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Thêm sản phẩm cho loại tương ứng */}
      <Modal visible={addProdModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setAddProdModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Thêm sản phẩm: {selectedCategoryForProduct?.name}</Text>
              <TouchableOpacity onPress={handleSaveProduct}>
                <Ionicons name="checkmark" size={24} color="#22C55E" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Tên sản phẩm</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập tên sản phẩm"
                  value={newProductName}
                  onChangeText={setNewProductName}
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Giá sản phẩm</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập giá sản phẩm"
                  value={newProductPrice}
                  onChangeText={setNewProductPrice}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>URL hình ảnh</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập URL hình ảnh sản phẩm"
                  value={newProductImage}
                  onChangeText={setNewProductImage}
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Mô tả sản phẩm</Text>
                <TextInput
                  style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                  placeholder="Nhập mô tả sản phẩm"
                  value={newProductDescription}
                  onChangeText={setNewProductDescription}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>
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
  addBtn: {
    padding: 4,
  },
  categoryList: {
    padding: 16,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  categoryImageContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#F5F5FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    backgroundColor: '#FF3B30' + '15',
  },
  addProdBtn: {
    backgroundColor: '#22C55E' + '15',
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

export default CategoryManagementScreen;
