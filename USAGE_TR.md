# 🎯 Dinamik ScrollToIndex - Kullanım Kılavuzu

## 📋 Proje Özeti

Bu proje, React Native'de FlatList'in **viewPosition** parametresini dinamik olarak kullanarak:
- ✅ Tab bar ile content senkronizasyonu
- ✅ Left/Center/Right scroll pozisyonları
- ✅ Manuel ve otomatik scroll yönetimi
- ✅ Smooth animations

sağlar.

---

## 🚀 Kurulum ve Çalıştırma

### 1. Terminal'i Açın
\`\`\`bash
cd /Users/tuna/Desktop/dynamic-scrolltoIndex
\`\`\`

### 2. Bağımlılıkları Yükleyin
\`\`\`bash
npm install
# veya
yarn install
\`\`\`

### 3. Uygulamayı Başlatın
\`\`\`bash
npx expo start
\`\`\`

### 4. Platform Seçin
- **iOS**: \`i\` tuşuna basın (Mac + Xcode gerekli)
- **Android**: \`a\` tuşuna basın (Android Studio + Emulator gerekli)
- **Web**: \`w\` tuşuna basın (tarayıcıda açılır)

---

## 🎨 Nasıl Çalışır?

### 1️⃣ **View Position Sistemi**

\`\`\`javascript
const [scrollPosition, setScrollPosition] = useState(0.5);

useEffect(() => {
  contentListRef.current?.scrollToIndex({
    index,
    animated: true,
    viewPosition: scrollPosition, // 👈 DİNAMİK!
  });
}, [index, scrollPosition]);
\`\`\`

**Değerler:**
- \`0\` → Aktif item **SOL KENARDA**
- \`0.5\` → Aktif item **ORTADA**
- \`1\` → Aktif item **SAĞ KENARDA**

---

### 2️⃣ **Tab Bar Senkronizasyonu**

Content scroll olduğunda, tab bar da otomatik güncellenir:

\`\`\`javascript
const renderTabItem = ({ item, index: tabIndex }) => {
  const isActive = tabIndex === index; // 👈 Aktif tab

  return (
    <TouchableOpacity onPress={() => setIndex(tabIndex)}>
      <View style={[
        styles.tabItem,
        isActive && styles.tabItemActive, // 👈 Highlight
      ]}>
        <Text>{item.title}</Text>
      </View>
    </TouchableOpacity>
  );
};
\`\`\`

---

### 3️⃣ **Manuel Scroll Yönetimi**

Kullanıcı parmakla kaydırdığında index otomatik güncellenir:

\`\`\`javascript
const onScrollEnd = (event) => {
  const contentOffsetX = event.nativeEvent.contentOffset.x;
  const newIndex = Math.round(contentOffsetX / (ITEM_WIDTH + SPACING));

  if (newIndex !== index) {
    setIndex(newIndex); // 👈 Otomatik güncelleme
  }
};

<FlatList
  onMomentumScrollEnd={onScrollEnd} // 👈 Scroll bittiğinde
  snapToInterval={ITEM_WIDTH + SPACING} // 👈 Snap behavior
/>
\`\`\`

---

### 4️⃣ **Navigation Butonları**

\`\`\`javascript
const handlePrev = () => {
  if (index > 0) {
    setIndex(index - 1); // 👈 useEffect tetiklenir → scroll
  }
};

const handleNext = () => {
  if (index < data.length - 1) {
    setIndex(index + 1); // 👈 useEffect tetiklenir → scroll
  }
};
\`\`\`

---

## 🔧 Özelleştirme

### Item Boyutunu Değiştir

\`\`\`javascript
// App.js - satır 11
const ITEM_WIDTH = SCREEN_WIDTH * 0.7; // %70 → %80, %60 vb.
\`\`\`

### Data Ekle/Çıkar

\`\`\`javascript
// App.js - satır 15
const data = [
  { key: '1', title: 'Burger King', color: '#FFC700' },
  { key: '2', title: "McDonald's", color: '#FF6B35' },
  // Yeni item ekleyin:
  { key: '6', title: 'Starbucks', color: '#00704A' },
];
\`\`\`

### Varsayılan Position Değiştir

\`\`\`javascript
// App.js - satır 27
const [scrollPosition, setScrollPosition] = useState(0); // LEFT
// veya
const [scrollPosition, setScrollPosition] = useState(1); // RIGHT
\`\`\`

### Renk Temasını Değiştir

\`\`\`javascript
// App.js - styles
container: {
  backgroundColor: '#1a1a2e', // Dark theme
  // → '#ffffff' (light theme)
},
\`\`\`

---

## 🎯 Kullanım Senaryoları

### Senaryo 1: E-Ticaret Kategorileri
\`\`\`javascript
const data = [
  { key: '1', title: 'Elektronik', image: '...' },
  { key: '2', title: 'Moda', image: '...' },
  { key: '3', title: 'Ev & Yaşam', image: '...' },
];
\`\`\`

### Senaryo 2: Onboarding Slider
\`\`\`javascript
const [scrollPosition] = useState(0.5); // Hep ortada
const data = [
  { key: '1', title: 'Hoş Geldiniz', description: '...' },
  { key: '2', title: 'Özellikler', description: '...' },
  { key: '3', title: 'Başlayın', description: '...' },
];
\`\`\`

### Senaryo 3: Netflix Benzeri Carousel
\`\`\`javascript
const ITEM_WIDTH = SCREEN_WIDTH * 0.4; // Küçük kartlar
const [scrollPosition] = useState(0); // Sol kenarda başla
\`\`\`

---

## 🐛 Sık Karşılaşılan Sorunlar

### ❌ "scrollToIndex out of range"
**Çözüm:** Index kontrolü ekleyin:
\`\`\`javascript
if (index >= 0 && index < data.length) {
  contentListRef.current?.scrollToIndex({ ... });
}
\`\`\`

### ❌ "getItemLayout not implemented"
**Çözüm:** Zaten eklendi (satır 175-179):
\`\`\`javascript
getItemLayout={(data, index) => ({
  length: ITEM_WIDTH + SPACING,
  offset: (ITEM_WIDTH + SPACING) * index,
  index,
})}
\`\`\`

### ❌ Scroll animasyonu çalışmıyor
**Çözüm:** \`animated: true\` ve \`useNativeDriver\` kullanın:
\`\`\`javascript
scrollToIndex({ index, animated: true });
\`\`\`

---

## 📊 Performans İpuçları

1. **Item sayısı 50+**: \`removeClippedSubviews={true}\` ekleyin
2. **Ağır render**: \`React.memo()\` kullanın
3. **Büyük images**: \`react-native-fast-image\` kullanın

---

## 🎓 Öğrenme Kaynakları

- [FlatList API Docs](https://reactnative.dev/docs/flatlist)
- [scrollToIndex Method](https://reactnative.dev/docs/flatlist#scrolltoindex)
- [Animated API](https://reactnative.dev/docs/animated)

---

## 💡 Sonraki Adımlar

1. ✅ **Tab Bar Scroll**: Tab bar'ı da scroll ettirebilirsiniz
2. ✅ **Gerçek API**: Mock data yerine API entegrasyonu
3. ✅ **Animations**: Reanimated 2 ile gelişmiş animasyonlar
4. ✅ **Gestures**: Pinch-to-zoom, swipe gibi gesture'lar

---

## 🤝 Destek

Sorularınız için:
- GitHub Issues açın
- README.md'yi okuyun
- Kodu inceleyin (her satır yorum içeriyor)

**İyi kodlamalar! 🚀**
