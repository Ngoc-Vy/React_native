// Address Screen — nhập địa chỉ giao hàng (Tiki-style)
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const BLUE = '#1A94FF';
const BG   = '#F4F6F8';

// ── Dữ liệu tỉnh / quận / phường mẫu ────────────────────────────────────
const PROVINCE_DATA: Record<string, Record<string, string[]>> = {
  'Hà Nội': {
    'Quận Ba Đình':   ['Phường Cống Vị', 'Phường Điện Biên', 'Phường Đội Cấn', 'Phường Giảng Võ', 'Phường Kim Mã'],
    'Quận Hoàn Kiếm': ['Phường Hàng Bạc', 'Phường Hàng Buồm', 'Phường Hàng Gai', 'Phường Lý Thái Tổ'],
    'Quận Cầu Giấy':  ['Phường Dịch Vọng', 'Phường Nghĩa Đô', 'Phường Quan Hoa', 'Phường Trung Hòa'],
  },
  'TP. Hồ Chí Minh': {
    'Quận 1':   ['Phường Bến Nghé', 'Phường Bến Thành', 'Phường Cầu Kho', 'Phường Đa Kao'],
    'Quận 3':   ['Phường 1', 'Phường 2', 'Phường 4', 'Phường Võ Thị Sáu'],
    'Quận Bình Thạnh': ['Phường 1', 'Phường 3', 'Phường 11', 'Phường 17'],
    'Quận Gò Vấp': ['Phường 1', 'Phường 3', 'Phường 5', 'Phường 12'],
  },
  'Đà Nẵng': {
    'Quận Hải Châu': ['Phường Hải Châu 1', 'Phường Hải Châu 2', 'Phường Nam Dương', 'Phường Phước Ninh'],
    'Quận Thanh Khê': ['Phường An Khê', 'Phường Chính Gián', 'Phường Tam Thuận'],
    'Quận Sơn Trà': ['Phường An Hải Bắc', 'Phường Mân Thái', 'Phường Thọ Quang'],
  },
  'Quảng Nam': {
    'Thành phố Tam Kỳ': ['Phường An Mỹ', 'Phường An Sơn', 'Phường An Xuân', 'Phường Hòa Hương', 'Phường Tân Thạnh', 'Phường Trường Xuân'],
    'Thành phố Hội An': ['Phường Cẩm Châu', 'Phường Cẩm Nam', 'Phường Cẩm Phô', 'Phường Minh An'],
    'Huyện Điện Bàn': ['Phường Điện An', 'Phường Điện Ngọc', 'Phường Vĩnh Điện'],
  },
  'Bình Dương': {
    'Thành phố Thủ Dầu Một': ['Phường Chánh Nghĩa', 'Phường Hiệp Thành', 'Phường Phú Cường'],
    'Thành phố Dĩ An': ['Phường An Bình', 'Phường Bình An', 'Phường Đông Hòa'],
  },
  'Cần Thơ': {
    'Quận Ninh Kiều': ['Phường An Bình', 'Phường An Cư', 'Phường An Hội', 'Phường An Nghiệp'],
    'Quận Bình Thủy': ['Phường An Thới', 'Phường Bình Thủy', 'Phường Long Hòa'],
  },
};

const PROVINCES = Object.keys(PROVINCE_DATA);

type AddressType = 'home' | 'office';

type DropdownType = 'province' | 'district' | 'ward' | null;

export type SavedAddress = {
  name: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detail: string;
  type: AddressType;
  isDefault: boolean;
};

export default function AddressScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();

  // Prefill nếu được truyền từ CheckoutScreen
  const existing: SavedAddress | undefined = route.params?.existing;

  const [name,      setName]     = useState(existing?.name     || '');
  const [phone,     setPhone]    = useState(existing?.phone    || '');
  const [province,  setProvince] = useState(existing?.province || '');
  const [district,  setDistrict] = useState(existing?.district || '');
  const [ward,      setWard]     = useState(existing?.ward     || '');
  const [detail,    setDetail]   = useState(existing?.detail   || '');
  const [addrType,  setAddrType] = useState<AddressType>(existing?.type || 'home');
  const [isDefault, setDefault]  = useState(existing?.isDefault ?? true);
  const [dropdown,  setDropdown] = useState<DropdownType>(null);

  // Computed lists
  const districts = province ? Object.keys(PROVINCE_DATA[province] || {}) : [];
  const wards     = (province && district) ? (PROVINCE_DATA[province]?.[district] || []) : [];

  const selectProvince = (v: string) => {
    setProvince(v);
    setDistrict('');
    setWard('');
    setDropdown(null);
  };
  const selectDistrict = (v: string) => {
    setDistrict(v);
    setWard('');
    setDropdown(null);
  };
  const selectWard = (v: string) => {
    setWard(v);
    setDropdown(null);
  };

  const handleConfirm = () => {
    if (!name.trim())     { Alert.alert('Lỗi', 'Vui lòng nhập tên người nhận'); return; }
    if (!phone.trim())    { Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại'); return; }
    if (!province)        { Alert.alert('Lỗi', 'Vui lòng chọn Tỉnh/Thành phố'); return; }
    if (!district)        { Alert.alert('Lỗi', 'Vui lòng chọn Quận/Huyện'); return; }
    if (!ward)            { Alert.alert('Lỗi', 'Vui lòng chọn Phường/Xã'); return; }
    if (!detail.trim())   { Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ nhận hàng'); return; }

    const saved: SavedAddress = {
      name: name.trim(),
      phone: phone.trim(),
      province,
      district,
      ward,
      detail: detail.trim(),
      type: addrType,
      isDefault,
    };

    // Trả về màn hình trước (Checkout) qua goBack + params
    navigation.navigate('Checkout', { savedAddress: saved, selectedItems: route.params?.selectedItems });
  };

  // ── Dropdown modal ───────────────────────────────────────────────────
  const dropdownItems =
    dropdown === 'province' ? PROVINCES :
    dropdown === 'district' ? districts :
    dropdown === 'ward'     ? wards     : [];

  const dropdownTitle =
    dropdown === 'province' ? 'Chọn Tỉnh/Thành phố' :
    dropdown === 'district' ? 'Chọn Quận/Huyện' : 'Chọn Phường/Xã';

  const dropdownSelected =
    dropdown === 'province' ? province :
    dropdown === 'district' ? district : ward;

  const handleDropdownSelect = (v: string) => {
    if (dropdown === 'province') selectProvince(v);
    else if (dropdown === 'district') selectDistrict(v);
    else if (dropdown === 'ward') selectWard(v);
  };

  return (
    <View style={S.screen}>
      {/* ── Header ── */}
      <View style={S.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={S.headerBtn}>
          <Ionicons name="close" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={S.headerTitle}>Địa chỉ giao hàng</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={S.formCard}>
          <Text style={S.formSectionTitle}>Nhập địa chỉ mới</Text>

          {/* Tên người nhận */}
          <View style={S.fieldWrap}>
            <View style={S.labelRow}>
              <Text style={S.label}>Tên người nhận</Text>
              <Text style={S.charCount}>{name.length}/50</Text>
            </View>
            <TextInput
              style={S.input}
              placeholder="Nhập Họ tên"
              placeholderTextColor="#bbb"
              value={name}
              onChangeText={t => setName(t.slice(0, 50))}
            />
          </View>

          {/* Số điện thoại */}
          <View style={S.fieldWrap}>
            <Text style={S.label}>Số điện thoại</Text>
            <TextInput
              style={S.input}
              placeholder="Nhập Số điện thoại"
              placeholderTextColor="#bbb"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          {/* Tỉnh / Thành phố */}
          <View style={S.fieldWrap}>
            <Text style={S.label}>Tỉnh/ Thành phố</Text>
            <TouchableOpacity
              style={S.picker}
              onPress={() => setDropdown('province')}
            >
              <Text style={[S.pickerText, !province && S.pickerPlaceholder]}>
                {province || 'Chọn Tỉnh/Thành phố'}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#888" />
            </TouchableOpacity>
          </View>

          {/* Quận / Huyện */}
          <View style={S.fieldWrap}>
            <Text style={S.label}>Quận/ Huyện</Text>
            <TouchableOpacity
              style={[S.picker, !province && S.pickerDisabled]}
              onPress={() => province && setDropdown('district')}
            >
              <Text style={[S.pickerText, !district && S.pickerPlaceholder]}>
                {district || 'Chọn Quận/Huyện'}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#888" />
            </TouchableOpacity>
          </View>

          {/* Phường / Xã */}
          <View style={S.fieldWrap}>
            <Text style={S.label}>Phường/ Xã</Text>
            <TouchableOpacity
              style={[S.picker, !district && S.pickerDisabled]}
              onPress={() => district && setDropdown('ward')}
            >
              <Text style={[S.pickerText, !ward && S.pickerPlaceholder]}>
                {ward || 'Chọn Phường/Xã'}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#888" />
            </TouchableOpacity>
          </View>

          {/* Địa chỉ nhận hàng */}
          <View style={S.fieldWrap}>
            <Text style={S.label}>Địa chỉ nhận hàng</Text>
            <TextInput
              style={S.input}
              placeholder="Toà nhà, số nhà, tên đường"
              placeholderTextColor="#bbb"
              value={detail}
              onChangeText={setDetail}
            />
          </View>

          {/* Chọn loại địa chỉ */}
          <View style={[S.fieldWrap, { marginTop: 4 }]}>
            <Text style={S.label}>Chọn loại địa chỉ</Text>
            <View style={S.typeRow}>
              <TouchableOpacity
                style={[S.typeBtn, addrType === 'home' && S.typeBtnActive]}
                onPress={() => setAddrType('home')}
              >
                <Ionicons
                  name="home-outline"
                  size={16}
                  color={addrType === 'home' ? BLUE : '#555'}
                />
                <Text style={[S.typeBtnText, addrType === 'home' && S.typeBtnTextActive]}>
                  Nhà...
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[S.typeBtn, addrType === 'office' && S.typeBtnActive]}
                onPress={() => setAddrType('office')}
              >
                <Ionicons
                  name="business-outline"
                  size={16}
                  color={addrType === 'office' ? BLUE : '#555'}
                />
                <Text style={[S.typeBtnText, addrType === 'office' && S.typeBtnTextActive]}>
                  Văn...phòng
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mặc định */}
          <TouchableOpacity style={S.defaultRow} onPress={() => setDefault(v => !v)}>
            <View style={[S.checkBox, isDefault && S.checkBoxActive]}>
              {isDefault && <Ionicons name="checkmark" size={13} color="#fff" />}
            </View>
            <Text style={S.defaultText}>Sử dụng làm địa chỉ mặc định</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Confirm button ── */}
      <View style={S.footer}>
        <TouchableOpacity style={S.confirmBtn} onPress={handleConfirm}>
          <Text style={S.confirmBtnText}>Xác Nhận</Text>
        </TouchableOpacity>
      </View>

      {/* ── Dropdown modal ── */}
      <Modal
        visible={dropdown !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setDropdown(null)}
      >
        <View style={S.modalOverlay}>
          <TouchableOpacity style={S.modalBg} onPress={() => setDropdown(null)} />
          <View style={S.modalSheet}>
            {/* Modal header */}
            <View style={S.modalHeader}>
              <Text style={S.modalTitle}>{dropdownTitle}</Text>
              <TouchableOpacity onPress={() => setDropdown(null)}>
                <Ionicons name="close" size={22} color="#333" />
              </TouchableOpacity>
            </View>
            {/* List */}
            <FlatList
              data={dropdownItems}
              keyExtractor={(item, i) => `${item}-${i}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    S.dropdownItem,
                    item === dropdownSelected && S.dropdownItemSelected,
                  ]}
                  onPress={() => handleDropdownSelect(item)}
                >
                  <Text style={[
                    S.dropdownItemText,
                    item === dropdownSelected && S.dropdownItemTextSelected,
                  ]}>
                    {item}
                  </Text>
                  {item === dropdownSelected && (
                    <Ionicons name="checkmark" size={18} color={BLUE} />
                  )}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={S.dropdownSep} />}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },

  // Header
  header: {
    backgroundColor: BLUE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingBottom: 14,
  },
  headerBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },

  // Form
  formCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 1,
  },
  formSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 14,
  },
  fieldWrap: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  label: { fontSize: 13, color: '#333', fontWeight: '500', marginBottom: 7 },
  charCount: { fontSize: 11, color: '#aaa' },

  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1a1a1a',
    backgroundColor: '#FAFAFA',
  },

  picker: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
  },
  pickerDisabled: { opacity: 0.5 },
  pickerText: { fontSize: 14, color: '#1a1a1a' },
  pickerPlaceholder: { color: '#bbb' },

  // Address type
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#D0D0D0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: '#fff',
  },
  typeBtnActive: { borderColor: BLUE, backgroundColor: '#EBF5FF' },
  typeBtnText: { fontSize: 13, color: '#555' },
  typeBtnTextActive: { color: BLUE, fontWeight: '600' },

  // Default checkbox
  defaultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  checkBox: {
    width: 22, height: 22,
    borderWidth: 2, borderColor: '#C8C8C8',
    borderRadius: 5,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkBoxActive: { backgroundColor: BLUE, borderColor: BLUE },
  defaultText: { fontSize: 13, color: '#333' },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    elevation: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  confirmBtn: {
    backgroundColor: BLUE,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  confirmBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },

  // Dropdown modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBg: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '65%',
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a' },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  dropdownItemSelected: { backgroundColor: '#EBF5FF' },
  dropdownItemText: { fontSize: 14, color: '#333' },
  dropdownItemTextSelected: { color: BLUE, fontWeight: '600' },
  dropdownSep: { height: 1, backgroundColor: '#F5F5F5' },
});
