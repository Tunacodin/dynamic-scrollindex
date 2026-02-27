# 🎯 Dynamic ScrollToIndex - React Native FlatList Scroll Position Control

> **TL;DR:** React Native'de FlatList'in `scrollToIndex` metodunun `viewPosition` parametresini dinamik olarak kontrol ederek, aktif item'ın ekranın **solunda**, **ortasında** veya **sağında** konumlanmasını sağlayan interaktif bir tab bar + content scroll sistemi.

---

## 📹 Demo

https://github.com/user-attachments/assets/b5d14676-425e-4766-9800-36caf2263ebe



*İzlediğiniz videoda: LEFT/CENTER/RIGHT butonlarıyla viewPosition değiştirme, tab bar ile content senkronizasyonu, ve smooth scroll animasyonları.*

---

## 🤔 Ne Problemi Çözüyor?

React Native'de **FlatList** kullanırken, belirli bir item'a scroll etmek için `scrollToIndex` metodu kullanılır. Ama çoğu zaman bu item **ekranın neresinde** konumlanacak konusunda kontrol istiyoruz:

- 📱 **E-ticaret uygulamaları:** Aktif kategori hep ortada görünsün
- 📊 **Onboarding slider'ları:** İlk item sol kenarda, son item sağ kenarda
- 🎵 **Playlist'ler:** Çalan şarkı hep merkezde kalsın

Bu proje, **viewPosition** parametresini dinamik yaparak bu kontrolü sağlar.

---

## 🎨 Mimari & Konsept

### **Core Idea: viewPosition Nedir?**

`scrollToIndex` metodunun az bilinen ama çok güçlü bir parametresi:

\`\`\`javascript
flatListRef.current.scrollToIndex({
  index: 3,                // Hangi item'e gidilecek
  animated: true,          // Animasyonlu mu?
  viewPosition: 0.5,       // 👈 İŞTE SIR BURADA!
});
\`\`\`

**viewPosition değerleri:**
- \`0\` → Item viewport'un **en soluna** yerleşir (0%)
- \`0.5\` → Item viewport'un **ortasına** yerleşir (50%)
- \`1\` → Item viewport'un **en sağına** yerleşir (100%)

Yani \`viewPosition\`, item'ın viewport içindeki **hedef pozisyonunu** belirler (viewport'un solundan başlayarak yüzdelik dilim).

---

## 🏗️ Proje Yapısı

### **1. Ana State Yönetimi**

\`\`\`javascript
const [index, setIndex] = useState(0);              // Aktif item index
const [scrollPosition, setScrollPosition] = useState(0.5); // viewPosition (0, 0.5, 1)
\`\`\`

İki ana state var:
- **\`index\`**: Hangi item aktif (0-4 arası)
- **\`scrollPosition\`**: Aktif item ekranın neresinde olacak (LEFT/CENTER/RIGHT)

---

### **2. useEffect ile Otomatik Scroll**

\`\`\`javascript
useEffect(() => {
  // Content FlatList scroll
  contentListRef.current?.scrollToIndex({
    index,
    animated: true,
    viewPosition: scrollPosition, // 👈 Dinamik!
  });

  // Tab Bar scroll (viewPosition sınırlı)
  const tabViewPosition = Math.min(scrollPosition, 0.6);
  tabBarRef.current?.scrollToIndex({
    index,
    animated: true,
    viewPosition: tabViewPosition, // 👈 Max 0.6 (yoksa tab ekran dışı kalır)
  });
}, [index, scrollPosition]);
\`\`\`

**Ne oluyor?**
1. **\`index\`** veya **\`scrollPosition\`** değişince → useEffect tetikleniyor
2. **Content FlatList:** Aktif item, \`scrollPosition\`'a göre konumlanıyor
3. **Tab Bar FlatList:** Aktif tab, **sınırlı viewPosition** ile scroll ediyor (0.6 max, çünkü 1 olursa tab ekranın dışına taşar)

**Neden Tab Bar için viewPosition sınırlı?**
- Content için RIGHT (1) seçildiğinde, item ekranın sağına yerleşir → OK ✅
- Ama tab bar için 1 kullanılırsa, aktif tab **ekranın tamamen sağına** gider → görünmez ❌
- Çözüm: Tab bar için **max 0.6** kullanarak tab'ın her zaman görünür kalmasını sağlıyoruz

---

### **3. Manuel Scroll Yönetimi**

\`\`\`javascript
const onScrollEnd = (event) => {
  const contentOffsetX = event.nativeEvent.contentOffset.x;
  const newIndex = Math.round(contentOffsetX / (ITEM_WIDTH + SPACING));

  if (newIndex !== index && newIndex >= 0 && newIndex < data.length) {
    setIndex(newIndex); // Index güncelle → useEffect tetiklenir → scroll
  }
};
\`\`\`

**Akış:**
1. Kullanıcı **parmakla** FlatList'i kaydırıyor
2. Scroll bitince **\`onMomentumScrollEnd\`** tetikleniyor
3. **contentOffsetX** ile hangi item'de durduğu hesaplanıyor
4. **\`setIndex\`** çağrılıyor
5. **useEffect** tetikleniyor → Item doğru \`viewPosition\`'a scroll ediyor

**Kritik Nokta:**
- Eski versiyonda \`onScrollEnd\` içinde **manuel scrollToIndex** çağrısı vardı → **çift scroll** (2 kez konumlanma)
- Şimdi sadece **\`setIndex\`** yapılıyor → useEffect zaten scroll ediyor → **tek scroll** ✅

---

### **4. Navigation Butonları**

\`\`\`javascript
const handlePrev = () => {
  if (index > 0) {
    setIndex(index - 1); // useEffect tetiklenir → scroll
  }
};

const handleNext = () => {
  if (index < data.length - 1) {
    setIndex(index + 1); // useEffect tetiklenir → scroll
  }
};
\`\`\`

Basit ama etkili:
- PREV/NEXT butonuna bas → **\`index\`** değişir → **useEffect** scroll eder
- Tüm scroll mantığı **tek yerde** (useEffect) → Tutarlılık ✅

---

### **5. Tab Bar Senkronizasyonu**

#### **Tab Item Render**

\`\`\`javascript
const renderTabItem = ({ item, index: tabIndex }) => {
  const isActive = tabIndex === index; // 👈 Aktif mi?

  return (
    <TouchableOpacity onPress={() => setIndex(tabIndex)}>
      <View style={[
        styles.tabItem,
        isActive && styles.tabItemActive, // 👈 Aktif tab highlight
      ]}>
        <View style={[
          styles.tabDot,
          isActive && styles.tabDotActive, // 👈 Aktif dot
        ]} />
        <Text>{item.title}</Text>
      </View>
    </TouchableOpacity>
  );
};
\`\`\`

**Mantık:**
- **\`isActive = tabIndex === index\`**: Her render'da kontrol ediliyor
- Aktif tab **mavi background** + **beyaz dot** alıyor
- Tab'a dokunulunca → **\`setIndex(tabIndex)\`** → useEffect scroll ediyor

#### **Tab Bar Scroll**

\`\`\`javascript
<FlatList
  ref={tabBarRef}
  horizontal
  getItemLayout={(data, index) => ({
    length: TAB_ITEM_WIDTH,
    offset: TAB_ITEM_WIDTH * index,
    index,
  })}
/>
\`\`\`

**getItemLayout neden kritik?**
- **scrollToIndex** çalışmak için item boyutlarını bilmeli
- \`getItemLayout\` → FlatList'e "Her item 152px, N. item'in offset'i N*152" diyor
- Bu sayede **instant scroll** (gecikmesiz) oluyor

---

### **6. Position Selector Butonları**

\`\`\`javascript
const handlePositionChange = (position) => {
  setScrollPosition(position); // useEffect tetiklenir → scroll
};

// Butonlar
<TouchableOpacity onPress={() => handlePositionChange(0)}>
  <Text>LEFT (0)</Text>
</TouchableOpacity>

<TouchableOpacity onPress={() => handlePositionChange(0.5)}>
  <Text>CENTER (0.5)</Text>
</TouchableOpacity>

<TouchableOpacity onPress={() => handlePositionChange(1)}>
  <Text>RIGHT (1)</Text>
</TouchableOpacity>
\`\`\`

**Akış:**
1. Kullanıcı **CENTER** butonuna basıyor
2. **\`setScrollPosition(0.5)\`** çağrılıyor
3. **useEffect** tetikleniyor (\`scrollPosition\` dependency)
4. Aktif item **ortaya** kayıyor ✅

---

## 🎭 Sorun Çözme Hikayesi

### **Sorun 1: Tab Bar Scroll Olmuyor**
**Belirti:** Content scroll oluyor ama tab bar sabit kalıyor, aktif tab görünmüyor.

**Çözüm:**
\`\`\`javascript
// useEffect içinde tab bar'ı da scroll et
tabBarRef.current?.scrollToIndex({
  index,
  animated: true,
  viewPosition: scrollPosition,
});
\`\`\`

---

### **Sorun 2: viewPosition LEFT Seçili Ama Tab Ortada**
**Belirti:** Content LEFT'te ama tab bar CENTER'da görünüyor.

**Çözüm:**
\`\`\`javascript
// ÖNCE (Yanlış):
viewPosition: 0.5, // Hep ortada - SABİT ❌

// SONRA (Doğru):
viewPosition: scrollPosition, // DİNAMİK ✅
\`\`\`

---

### **Sorun 3: RIGHT Seçilince Aktif Tab Görünmüyor**
**Belirti:** viewPosition: 1 olunca tab ekranın sağına taşıyor, görünmüyor.

**Çözüm:**
\`\`\`javascript
// Tab bar için viewPosition sınırla
const tabViewPosition = Math.min(scrollPosition, 0.6); // Max 0.6
\`\`\`

**Neden 0.6?**
- 1.0 → Tab ekranın en sağına gider → görünmez ❌
- 0.6 → Tab ekranın %60'ında → görünür ✅

---

### **Sorun 4: Son Tab Sağdan Kesik**
**Belirti:** Pizza Hut (son tab) sağ tarafı ekran dışında kalıyor.

**Çözüm:**
\`\`\`javascript
tabBarContent: {
  paddingLeft: 20,
  paddingRight: 10, // 👈 Sağdan minimal boşluk
}
\`\`\`

---

### **Sorun 5: İki Kez Konumlanma (Double Scroll)**
**Belirti:** Manuel scroll bitince item bir yere gidiyor, sonra tekrar başka yere kayıyor.

**Sebep:**
\`\`\`javascript
// onScrollEnd içinde:
setIndex(newIndex);
setTimeout(() => {
  scrollToIndex(...); // ❌ 1. scroll
}, 50);
// useEffect de scroll ediyor → ❌ 2. scroll
\`\`\`

**Çözüm:**
\`\`\`javascript
// onScrollEnd'de sadece index güncelle
setIndex(newIndex);
// useEffect otomatik scroll edecek → ✅ Tek scroll
\`\`\`

---

## 📊 Teknik Detaylar

### **Sabitler**

\`\`\`javascript
const SCREEN_WIDTH = Dimensions.get('window').width;
const ITEM_WIDTH = SCREEN_WIDTH * 0.7; // Content item: ekranın %70'i
const SPACING = 20;                     // Item'ler arası boşluk
const TAB_ITEM_WIDTH = 152;            // Tab item: 140px + 12px margin
\`\`\`

---

### **Ref Kullanımı**

\`\`\`javascript
const contentListRef = useRef(null); // Content FlatList ref
const tabBarRef = useRef(null);      // Tab Bar FlatList ref
\`\`\`

**Neden ref?**
- **setState** ile FlatList'i scroll edemezsiniz
- **ref.current.scrollToIndex()** ile imperative API kullanmalısınız

---

### **Snap Davranışı**

\`\`\`javascript
<FlatList
  snapToInterval={ITEM_WIDTH + SPACING}  // Her item'de snap
  decelerationRate="fast"                // Hızlı deceleration
  onMomentumScrollEnd={onScrollEnd}      // Scroll bitince tetikle
/>
\`\`\`

**Ne yapıyor?**
- **snapToInterval:** Kullanıcı kaydırınca item sınırlarında snap (yapışma) yapıyor
- **decelerationRate:** Kaydırma hızını kontrol ediyor
- **onMomentumScrollEnd:** Momentum bitince (parmak kalktıktan sonra) tetikleniyor

---

## 🎯 Kullanım Senaryoları

### **1. E-Ticaret Kategorileri**
\`\`\`javascript
const data = [
  { key: '1', title: 'Elektronik' },
  { key: '2', title: 'Moda' },
  { key: '3', title: 'Ev & Yaşam' },
];

const [scrollPosition] = useState(0); // Hep LEFT'te başla
\`\`\`

---

### **2. Onboarding Slider**
\`\`\`javascript
const data = [
  { key: '1', title: 'Hoş Geldiniz', description: '...' },
  { key: '2', title: 'Özellikler', description: '...' },
  { key: '3', title: 'Başlayın', description: '...' },
];

const [scrollPosition] = useState(0.5); // Hep ortada
\`\`\`

---

### **3. Netflix-style Carousel**
\`\`\`javascript
const ITEM_WIDTH = SCREEN_WIDTH * 0.4; // Küçük kartlar
const [scrollPosition] = useState(0);   // Sol kenarda başla
\`\`\`

---

## 🚀 Kurulum

\`\`\`bash
# Clone
git clone https://github.com/YOUR_USERNAME/dynamic-scrolltoindex.git
cd dynamic-scrolltoindex

# Install
npm install

# Run
npx expo start

# iOS
npx expo start --ios

# Android
npx expo start --android
\`\`\`

---

## 🎨 Özelleştirme

### **Item Boyutunu Değiştir**
\`\`\`javascript
const ITEM_WIDTH = SCREEN_WIDTH * 0.8; // %70 → %80
\`\`\`

### **Varsayılan Position Değiştir**
\`\`\`javascript
const [scrollPosition, setScrollPosition] = useState(0); // LEFT
\`\`\`

### **Data Ekle**
\`\`\`javascript
const data = [
  { key: '1', title: 'Item 1', color: '#FF6B35' },
  { key: '2', title: 'Item 2', color: '#4CC9F0' },
  // Yeni item ekle:
  { key: '6', title: 'Item 6', color: '#06FFA5' },
];
\`\`\`

---

## 📚 Öğrenilen Dersler

### **1. useEffect Dependency Array Önemli**
\`\`\`javascript
useEffect(() => {
  // scroll logic
}, [index, scrollPosition]); // 👈 Her ikisi de dependency!
\`\`\`

**Neden?**
- Sadece \`[index]\` olsaydı → Position değişince scroll olmazdı
- İkisi de olunca → Hem index hem position değişince scroll oluyor

---

### **2. Çift Scroll'dan Kaçın**
- **onScrollEnd** içinde scrollToIndex çağırmayın
- **Sadece state güncelleyin** → useEffect scroll etsin

---

### **3. getItemLayout Performans İçin Kritik**
- scrollToIndex, item boyutlarını bilmeden çalışamaz
- getItemLayout → Instant scroll, flicker yok

---

### **4. viewPosition Sınırlama Gerekebilir**
- Content için 0-1 arası her değer OK
- Tab bar için 1 → ekran dışı kalır → max 0.6-0.7 kullanın

---

## 🐛 Bilinen Sınırlamalar

1. **İlk item LEFT (0) seçildiğinde:** Ekranın solunda tam olarak durur
2. **Son item RIGHT (1) seçildiğinde:** Ekranın sağında durur ama biraz boşluk kalır (padding: 10)
3. **Tab bar viewPosition max 0.6:** RIGHT seçildiğinde tab bar 0.6 kullanır (aksi halde tab görünmez)

---

## 🤝 Katkıda Bulunma

Pull request'ler memnuniyetle karşılanır!

1. Fork yapın
2. Feature branch oluşturun (\`git checkout -b feature/amazing-feature\`)
3. Commit edin (\`git commit -m 'Add amazing feature'\`)
4. Push edin (\`git push origin feature/amazing-feature\`)
5. Pull Request açın

---

## 📄 Lisans

MIT License - Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

## 🙏 Teşekkürler

- React Native ekibine **scrollToIndex** metodunu sağladıkları için
- Expo ekibine harika developer experience için
- Sen, bu README'yi okuduğun için! 🎉

---

## 📞 İletişim

Sorularınız için:
- GitHub Issues açın
- Twitter: [@yourhandle](https://twitter.com/yourhandle)
- Email: your.email@example.com

---

**Happy Coding! 🚀**

*Made with ❤️ using React Native & Expo*
