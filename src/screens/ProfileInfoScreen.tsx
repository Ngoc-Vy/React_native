// Profile Info Screen — Tiki-style
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { updateUser } from '../components/database';
import { useAppContext } from '../context/AppContext';

const BLUE   = '#1A94FF';
const RED    = '#FF3B30';
const BG     = '#F4F6F8';

type InfoRowProps = {
  icon: any;
  label: string;
  value?: string;
  placeholder?: string;
  onPress?: () => void;
};

const InfoRow = ({ icon, label, value, placeholder, onPress }: InfoRowProps) => (
  <TouchableOpacity style={S.infoRow} onPress={onPress} activeOpacity={0.7}>
    <View style={S.infoLeft}>
      <Ionicons name={icon} size={20} color="#555" style={S.infoIcon} />
      <View style={S.infoTexts}>
        <Text style={S.infoLabel}>{label}</Text>
        {value ? (
          <Text style={S.infoValue}>{value}</Text>
        ) : (
          <Text style={S.infoPlaceholder}>{placeholder}</Text>
        )}
      </View>
    </View>
    <Ionicons name="chevron-forward" size={18} color="#C8C8C8" />
  </TouchableOpacity>
);

export default function ProfileInfoScreen() {
  const navigation = useNavigation<any>();
  const { user, setUser } = useAppContext();

  // Editable states
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue]       = useState('');

  // Extra profile fields (local only — extend DB if needed)
  const [nickname,  setNickname]  = useState('');
  const [birthday,  setBirthday]  = useState('');
  const [gender,    setGender]    = useState('');
  const [nationality, setNationality] = useState('');

  if (!user) {
    return (
      <View style={[S.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <Ionicons name="person-circle-outline" size={80} color="#ddd" />
        <Text style={{ fontSize: 15, color: '#aaa', marginTop: 12 }}>
          Vui lòng đăng nhập để xem thông tin
        </Text>
        <TouchableOpacity
          style={{ marginTop: 20, backgroundColor: BLUE, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 10 }}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const initials = user.name.slice(0, 2).toUpperCase();

  const openEdit = (field: string, current: string) => {
    setEditingField(field);
    setEditValue(current);
  };

  const saveEdit = async () => {
    if (!editingField || !user) return;

    if (editingField === 'name') {
      if (!editValue.trim()) { Alert.alert('Lỗi', 'Tên không được để trống'); return; }
      const updated = { ...user, name: editValue.trim() };
      const ok = await updateUser(updated);
      if (ok) { setUser(updated); Alert.alert('Thành công', 'Đã cập nhật họ & tên'); }
      else Alert.alert('Lỗi', 'Cập nhật thất bại');
    } else if (editingField === 'email') {
      if (!editValue.trim()) { Alert.alert('Lỗi', 'Email không được để trống'); return; }
      const updated = { ...user, email: editValue.trim() };
      const ok = await updateUser(updated);
      if (ok) { setUser(updated); Alert.alert('Thành công', 'Đã cập nhật email'); }
      else Alert.alert('Lỗi', 'Email đã tồn tại hoặc cập nhật thất bại');
    } else if (editingField === 'nickname')    { setNickname(editValue); Alert.alert('Thành công', 'Đã cập nhật nickname'); }
    else if (editingField === 'birthday')      { setBirthday(editValue); Alert.alert('Thành công', 'Đã cập nhật ngày sinh'); }
    else if (editingField === 'gender')        { setGender(editValue);   Alert.alert('Thành công', 'Đã cập nhật giới tính'); }
    else if (editingField === 'nationality')   { setNationality(editValue); Alert.alert('Thành công', 'Đã cập nhật quốc tịch'); }

    setEditingField(null);
  };

  return (
    <View style={S.screen}>
      {/* Header */}
      <View style={S.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={S.headerTitle}>Thông tin tài khoản</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar block */}
        <View style={S.avatarBlock}>
          <View style={S.avatarWrap}>
            <View style={S.avatarCircle}>
              <Ionicons name="person" size={64} color={BLUE} />
            </View>
            <TouchableOpacity style={S.editAvatarBtn}>
              <Ionicons name="pencil" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Info fields */}
        <View style={S.card}>
          <InfoRow
            icon="person-outline"
            label="Họ & Tên"
            value={user.name}
            onPress={() => openEdit('name', user.name)}
          />
          <View style={S.rowDivider} />
          <InfoRow
            icon="person-add-outline"
            label="Nickname"
            value={nickname}
            placeholder="Thêm nickname"
            onPress={() => openEdit('nickname', nickname)}
          />
          <View style={S.rowDivider} />
          <InfoRow
            icon="calendar-outline"
            label="Ngày sinh"
            value={birthday}
            placeholder="Thêm ngày, tháng, năm sinh"
            onPress={() => openEdit('birthday', birthday)}
          />
          <View style={S.rowDivider} />
          <InfoRow
            icon="male-female-outline"
            label="Giới tính"
            value={gender}
            placeholder="Thêm thông tin giới tính"
            onPress={() => openEdit('gender', gender)}
          />
          <View style={S.rowDivider} />
          <InfoRow
            icon="globe-outline"
            label="Quốc tịch"
            value={nationality}
            placeholder="Thêm thông tin quốc tịch"
            onPress={() => openEdit('nationality', nationality)}
          />
        </View>

        <View style={S.card}>
          <InfoRow
            icon="call-outline"
            label="Số điện thoại"
            value={undefined}
            placeholder="Thêm số điện thoại"
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang phát triển')}
          />
          <View style={S.rowDivider} />
          <InfoRow
            icon="mail-outline"
            label="Địa chỉ email"
            value={user.email}
            onPress={() => openEdit('email', user.email)}
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Inline edit panel */}
      {editingField && (
        <View style={S.editOverlay}>
          <View style={S.editPanel}>
            <View style={S.editPanelHeader}>
              <TouchableOpacity onPress={() => setEditingField(null)}>
                <Ionicons name="close" size={22} color="#333" />
              </TouchableOpacity>
              <Text style={S.editPanelTitle}>
                {editingField === 'name'        ? 'Chỉnh sửa Họ & Tên'    :
                 editingField === 'email'       ? 'Chỉnh sửa Email'        :
                 editingField === 'nickname'    ? 'Chỉnh sửa Nickname'     :
                 editingField === 'birthday'    ? 'Ngày sinh'              :
                 editingField === 'gender'      ? 'Giới tính'              :
                 'Quốc tịch'}
              </Text>
              <TouchableOpacity onPress={saveEdit}>
                <Text style={S.editSaveText}>Lưu</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={S.editInput}
              value={editValue}
              onChangeText={setEditValue}
              autoFocus
              placeholder={
                editingField === 'birthday' ? 'dd/mm/yyyy' :
                editingField === 'gender'   ? 'Nam / Nữ / Khác' :
                'Nhập thông tin...'
              }
              placeholderTextColor="#aaa"
              keyboardType={editingField === 'email' ? 'email-address' : 'default'}
              autoCapitalize={editingField === 'email' ? 'none' : 'words'}
            />
          </View>
        </View>
      )}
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
    backgroundColor: BLUE,
    paddingTop: Platform.OS === 'ios' ? 54 : 40,
    paddingBottom: 14,
    paddingHorizontal: 10,
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },

  // Avatar
  avatarBlock: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 24,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  avatarWrap: { position: 'relative' },
  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#E8F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D0E8FF',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#555',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },

  // Card
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 0,
    marginBottom: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
  },
  rowDivider: { height: 1, backgroundColor: '#F5F5F5', marginLeft: 52 },

  // Info row
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 56,
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  infoIcon: { marginRight: 16 },
  infoTexts: { flex: 1 },
  infoLabel: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginBottom: 2 },
  infoValue: { fontSize: 14, color: '#555' },
  infoPlaceholder: { fontSize: 14, color: '#BBBBBB' },

  // Edit panel (bottom sheet style)
  editOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  editPanel: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
  },
  editPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  editPanelTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  editSaveText: { fontSize: 15, fontWeight: '700', color: BLUE },
  editInput: {
    marginHorizontal: 18,
    marginTop: 20,
    borderBottomWidth: 2,
    borderBottomColor: BLUE,
    fontSize: 16,
    color: '#1a1a1a',
    paddingBottom: 8,
  },
});
