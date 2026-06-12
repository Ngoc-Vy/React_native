// Assistant Screen — Tiki AI Assistant style
import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

// ── Constants ─────────────────────────────────────────────────────────────
const BLUE      = '#1A94FF';
const BLUE_DARK = '#0D6ECC';
const GREEN     = '#22C55E';
const BG        = '#F4F6F8';

type AssistantType = 'ai' | 'personal';

interface Message {
  id: string;
  from: 'user' | 'ai';
  text: string;
  time: string;
}

// ── Suggested questions ────────────────────────────────────────────────────
const SUGGESTIONS = [
  'Ổ cứng di động loại nào tốt?',
  'Làm sao để cải thiện chất lượng không khí trong nhà?',
  'Nên mua giày chạy bộ nào phù hợp cho người mới bắt đầu?',
  'Thực phẩm chức năng nào hỗ trợ giảm cân tốt mà không ảnh hưởng sức khoẻ',
];

// ── Auto reply ─────────────────────────────────────────────────────────────
const autoReply = (msg: string): string => {
  const m = msg.toLowerCase();
  if (m.includes('ổ cứng') || m.includes('ssd'))
    return 'Các dòng ổ cứng di động SSD được đánh giá cao hiện nay là Samsung T7, WD My Passport và Seagate One Touch. Bạn cần dung lượng bao nhiêu để mình tư vấn chính xác hơn nhé! 😊';
  if (m.includes('không khí') || m.includes('lọc'))
    return 'Để cải thiện không khí trong nhà bạn có thể dùng máy lọc không khí (Xiaomi, Philips, Dyson), trồng cây lưỡi hổ, vạn niên thanh, và mở cửa thông gió thường xuyên.';
  if (m.includes('giày') || m.includes('chạy bộ'))
    return 'Với người mới chạy bộ, mình gợi ý Nike Revolution, Adidas Runfalcon hoặc Asics Gel-Contend — đây là những dòng có đệm tốt, giá hợp lý. Bạn muốn xem thêm không?';
  if (m.includes('giảm cân') || m.includes('thực phẩm'))
    return 'Thông tin mang tính tham khảo nhé! Các thực phẩm phổ biến hỗ trợ giảm cân: CLA, L-Carnitine, Whey Protein. Cần kết hợp chế độ ăn lành mạnh và tập luyện. Tham khảo ý kiến bác sĩ trước khi dùng!';
  if (m.includes('xin chào') || m.includes('hello') || m.includes('hi'))
    return 'Xin chào! Mình là Trợ lý AI của Velvy 👋 Mình có thể giúp bạn tìm kiếm sản phẩm, so sánh giá và tư vấn mua sắm. Hôm nay bạn cần gì nào?';
  return `Cảm ơn bạn đã hỏi về "${msg}"! Mình đang tìm hiểu thêm. Bạn có thể mô tả chi tiết hơn để mình tư vấn chính xác hơn không?`;
};

const getTime = () => {
  const d = new Date();
  return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
};

const WELCOME: Message = {
  id: 'welcome',
  from: 'ai',
  time: getTime(),
  text:
    'Xin chào! Mình là trợ lý AI của bạn tại Velvy.\n' +
    'Mình đang phát triển nên không phải lúc nào cũng đúng. Bạn có thể phản hồi để giúp mình cải thiện tốt hơn.\n\n' +
    'Mình sẵn sàng giúp bạn với câu hỏi về chính sách và tìm kiếm sản phẩm. Hôm nay bạn cần mình hỗ trợ gì hông? ^^',
};

export default function AssistantScreen() {
  const [assistantType, setAssistantType] = useState<AssistantType>('ai');
  const [messages,      setMessages]      = useState<Message[]>([WELCOME]);
  const [inputText,     setInputText]     = useState('');
  const [showPicker,    setShowPicker]    = useState(false);
  const listRef = useRef<FlatList>(null);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      from: 'user',
      text: trimmed,
      time: getTime(),
    };
    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      from: 'ai',
      text:
        assistantType === 'ai'
          ? autoReply(trimmed)
          : 'Trợ lý cá nhân sẽ phản hồi bạn sớm nhất! 🙏',
      time: getTime(),
    };

    setMessages(prev => [...prev, userMsg, aiMsg]);
    setInputText('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  // ── Picker dropdown ───────────────────────────────────────────────────
  const renderPicker = () => (
    <View style={S.pickerSheet}>
      <Text style={S.pickerHint}>Chọn trợ lý bạn muốn trò chuyện</Text>
      <View style={S.pickerRow}>
        {/* AI */}
        <TouchableOpacity
          style={[S.pickerItem, assistantType === 'ai' && S.pickerItemActive]}
          onPress={() => { setAssistantType('ai'); setShowPicker(false); }}
          activeOpacity={0.8}
        >
          {/* Gradient-like avatar */}
          <View style={S.aiAvatarLg}>
            <View style={S.aiInnerCircle}>
              <Ionicons name="sparkles" size={22} color="#fff" />
            </View>
          </View>
          <Text style={[S.pickerLabel, assistantType === 'ai' && S.pickerLabelActive]}>
            Hỏi Trợ lý AI
          </Text>
          {assistantType === 'ai' && (
            <Ionicons name="checkmark-circle" size={14} color={BLUE} style={S.pickerCheck} />
          )}
        </TouchableOpacity>

        {/* Personal */}
        <TouchableOpacity
          style={[S.pickerItem, assistantType === 'personal' && S.pickerItemActive]}
          onPress={() => { setAssistantType('personal'); setShowPicker(false); }}
          activeOpacity={0.8}
        >
          <View style={S.personalAvatarLg}>
            <Ionicons name="person" size={26} color="#fff" />
          </View>
          <Text style={[S.pickerLabel, assistantType === 'personal' && S.pickerLabelActive]}>
            Hỏi Trợ lý cá nhân
          </Text>
          {assistantType === 'personal' && (
            <Ionicons name="checkmark-circle" size={14} color={BLUE} style={S.pickerCheck} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  // ── Message bubble ────────────────────────────────────────────────────
  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.from === 'user';
    return (
      <View style={[S.msgRow, isUser && S.msgRowUser]}>
        {!isUser && (
          <View style={S.aiAvatarSm}>
            <View style={S.aiInnerSm}>
              <Ionicons name="sparkles" size={10} color="#fff" />
            </View>
          </View>
        )}
        <View style={[S.bubble, isUser ? S.bubbleUser : S.bubbleAI]}>
          {!isUser && <Text style={S.bubbleSender}>Trợ lý AI</Text>}
          <Text style={[S.bubbleText, isUser && S.bubbleTextUser]}>{item.text}</Text>
        </View>
      </View>
    );
  };

  // ── Suggested questions ───────────────────────────────────────────────
  const renderSuggestions = () =>
    messages.length <= 1 ? (
      <View style={S.suggestWrap}>
        {SUGGESTIONS.map((s, i) => (
          <TouchableOpacity
            key={i}
            style={S.suggestBtn}
            onPress={() => sendMessage(s)}
            activeOpacity={0.8}
          >
            <Text style={S.suggestText}>{s}</Text>
            <Ionicons name="arrow-forward-circle" size={20} color={BLUE} />
          </TouchableOpacity>
        ))}
      </View>
    ) : null;

  return (
    <KeyboardAvoidingView
      style={S.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ── Header ── */}
      <View style={S.header}>
        <View style={S.headerLeft}>
          {/* Avatar with green ring like Tiki */}
          <View style={S.headerAvatarWrap}>
            <View style={S.headerAvatar}>
              <View style={S.aiInnerCircle}>
                <Ionicons name="sparkles" size={14} color="#fff" />
              </View>
            </View>
            <View style={S.onlineDot} />
          </View>

          {/* Title + chevron */}
          <TouchableOpacity
            style={S.headerTitleRow}
            onPress={() => setShowPicker(v => !v)}
            activeOpacity={0.8}
          >
            <Text style={S.headerTitle}>Trợ lý AI</Text>
            <Ionicons
              name={showPicker ? 'chevron-up' : 'chevron-down'}
              size={16}
              color="#333"
              style={{ marginLeft: 2 }}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={S.moreBtn}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {/* ── Picker dropdown ── */}
      {showPicker && renderPicker()}

      {/* ── Messages ── */}
      <FlatList
        ref={listRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        style={S.msgList}
        contentContainerStyle={S.msgListContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          messages.length > 1 && listRef.current?.scrollToEnd({ animated: false })
        }
        ListFooterComponent={renderSuggestions()}
      />

      {/* ── Disclaimer ── */}
      <Text style={S.disclaimer}>
        Tích hợp trí tuệ nhân tạo, thông tin mang tính tham khảo
      </Text>

      {/* ── Input bar ── */}
      <View style={S.inputBar}>
        <View style={S.inputWrap}>
          <TextInput
            style={S.input}
            placeholder="Nhập nội dung chat"
            placeholderTextColor="#aaa"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            onSubmitEditing={() => sendMessage(inputText)}
            returnKeyType="send"
          />
          <TouchableOpacity
            style={[S.sendBtn, !!inputText.trim() && S.sendBtnActive]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
          >
            <Ionicons
              name="send"
              size={16}
              color={inputText.trim() ? BLUE : '#ccc'}
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },

  // ── Header ───────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatarWrap: { position: 'relative' },
  headerAvatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#E8F4FF',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: GREEN,
  },
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: GREEN,
    borderWidth: 2, borderColor: '#fff',
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
  moreBtn: { padding: 6 },

  // ── Picker ───────────────────────────────────────────────────────────────
  pickerSheet: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  pickerHint: {
    fontSize: 13, color: '#888',
    textAlign: 'center', marginBottom: 16,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
  },
  pickerItem: {
    alignItems: 'center',
    padding: 8, borderRadius: 12,
    position: 'relative',
    minWidth: 100,
  },
  pickerItemActive: { backgroundColor: '#E8F4FF' },
  pickerLabel: {
    fontSize: 13, color: '#555',
    textAlign: 'center', marginTop: 6,
    fontWeight: '500',
  },
  pickerLabelActive: { color: BLUE, fontWeight: '600' },
  pickerCheck: { position: 'absolute', top: 4, right: 4 },

  // AI avatar variants
  aiAvatarLg: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#E8F4FF',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: GREEN,
  },
  aiInnerCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  personalAvatarLg: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center', alignItems: 'center',
  },
  aiAvatarSm: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#E8F4FF',
    justifyContent: 'center', alignItems: 'center',
    marginRight: 8,
    alignSelf: 'flex-end',
    flexShrink: 0,
    borderWidth: 1.5, borderColor: GREEN,
  },
  aiInnerSm: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },

  // ── Messages ─────────────────────────────────────────────────────────────
  msgList: { flex: 1 },
  msgListContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  msgRow: {
    flexDirection: 'row',
    marginBottom: 14,
    alignItems: 'flex-end',
  },
  msgRowUser: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    padding: 12,
  },
  bubbleAI: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  bubbleUser: {
    backgroundColor: BLUE,
    borderTopRightRadius: 4,
  },
  bubbleSender: {
    fontSize: 12, fontWeight: '700',
    color: BLUE, marginBottom: 5,
  },
  bubbleText: {
    fontSize: 14, color: '#1a1a1a',
    lineHeight: 20,
  },
  bubbleTextUser: { color: '#fff' },

  // ── Suggested questions ───────────────────────────────────────────────────
  suggestWrap: { gap: 8, marginTop: 4 },
  suggestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  suggestText: {
    flex: 1, fontSize: 14,
    color: '#1a1a1a', marginRight: 8,
    lineHeight: 19,
  },

  // ── Disclaimer ────────────────────────────────────────────────────────────
  disclaimer: {
    fontSize: 11, color: '#aaa',
    textAlign: 'center',
    paddingVertical: 6,
    backgroundColor: BG,
  },

  // ── Input bar ─────────────────────────────────────────────────────────────
  inputBar: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: BG,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    paddingVertical: 6,
    minHeight: 44,
  },
  input: {
    flex: 1,
    fontSize: 14, color: '#333',
    maxHeight: 100,
    paddingTop: Platform.OS === 'ios' ? 8 : 4,
    paddingBottom: Platform.OS === 'ios' ? 8 : 4,
    padding: 0,
  },
  sendBtn: {
    width: 32, height: 32,
    borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
    marginLeft: 6,
  },
  sendBtnActive: {
    backgroundColor: '#E8F4FF',
  },
});
