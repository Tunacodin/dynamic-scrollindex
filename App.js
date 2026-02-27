import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = SCREEN_WIDTH * 0.7; // Her item ekranın %70'i
const SPACING = 20;
const TAB_ITEM_WIDTH = 152; // Tab item width (140 minWidth + 12 marginRight)

// Mock Data
const data = [
  { key: '1', title: 'Burger King', color: '#FFC700' },
  { key: '2', title: "McDonald's", color: '#FF6B35' },
  { key: '3', title: 'KFC', color: '#E63946' },
  { key: '4', title: 'Subway', color: '#06FFA5' },
  { key: '5', title: 'Pizza Hut', color: '#4CC9F0' },
];

export default function App() {
  const contentListRef = useRef(null);
  const tabBarRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [scrollPosition, setScrollPosition] = useState(0.5); // 0=left, 0.5=center, 1=right

  // Index değiştiğinde content ve tab bar scroll et
  useEffect(() => {
    // Content scroll
    contentListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: scrollPosition,
    });

    // Tab bar scroll - viewPosition'ı sınırla (max 0.6) ki tab görünür kalsın
    if (tabBarRef.current) {
      // RIGHT (1) olduğunda tab ekran dışına taşmasın diye max 0.6 kullan
      const tabViewPosition = Math.min(scrollPosition, 0.6);

      try {
        tabBarRef.current.scrollToIndex({
          index,
          animated: true,
          viewPosition: tabViewPosition, // 👈 SINIRLI!
        });
      } catch (error) {
        // scrollToIndex hatası varsa manuel scroll
        const offset = index * TAB_ITEM_WIDTH - (SCREEN_WIDTH * tabViewPosition);
        tabBarRef.current.scrollToOffset({
          offset: offset,
          animated: true,
        });
      }
    }
  }, [index, scrollPosition]);

  // Manuel scroll sırasında index güncelle
  const onScrollEnd = (event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / (ITEM_WIDTH + SPACING));

    if (newIndex !== index && newIndex >= 0 && newIndex < data.length) {
      setIndex(newIndex);
      // useEffect otomatik olarak doğru pozisyona scroll edecek
    }
  };

  // Navigation butonları
  const handlePrev = () => {
    if (index > 0) {
      setIndex(index - 1);
    }
  };

  const handleNext = () => {
    if (index < data.length - 1) {
      setIndex(index + 1);
    }
  };

  // Tab press
  const handleTabPress = (tabIndex) => {
    setIndex(tabIndex);
  };

  // Scroll position değiştir
  const handlePositionChange = (position) => {
    setScrollPosition(position);
  };

  // Content Item Render
  const renderContentItem = ({ item, index: itemIndex }) => {
    return (
      <View
        style={[
          styles.contentItem,
          {
            backgroundColor: item.color,
            marginLeft: itemIndex === 0 ? SPACING : 0,
          },
        ]}
      >
        <Text style={styles.contentTitle}>{item.title}</Text>
        <Text style={styles.contentSubtitle}>Item #{itemIndex + 1}</Text>
      </View>
    );
  };

  // Tab Item Render
  const renderTabItem = ({ item, index: tabIndex }) => {
    const isActive = tabIndex === index;

    return (
      <TouchableOpacity
        onPress={() => handleTabPress(tabIndex)}
        style={[
          styles.tabItem,
          isActive && styles.tabItemActive,
        ]}
      >
        <View style={[styles.tabDot, isActive && styles.tabDotActive]} />
        <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
          {item.title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dynamic Scroll Position</Text>
        <Text style={styles.headerSubtitle}>
          Active: {data[index].title} (Index: {index})
        </Text>
      </View>

      {/* Scroll Position Selector */}
      <View style={styles.positionSelector}>
        <Text style={styles.selectorLabel}>View Position:</Text>
        <View style={styles.positionButtons}>
          <TouchableOpacity
            onPress={() => handlePositionChange(0)}
            style={[
              styles.positionButton,
              scrollPosition === 0 && styles.positionButtonActive,
            ]}
          >
            <Text style={[
              styles.positionButtonText,
              scrollPosition === 0 && styles.positionButtonTextActive,
            ]}>
              LEFT (0)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handlePositionChange(0.5)}
            style={[
              styles.positionButton,
              scrollPosition === 0.5 && styles.positionButtonActive,
            ]}
          >
            <Text style={[
              styles.positionButtonText,
              scrollPosition === 0.5 && styles.positionButtonTextActive,
            ]}>
              CENTER (0.5)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handlePositionChange(1)}
            style={[
              styles.positionButton,
              scrollPosition === 1 && styles.positionButtonActive,
            ]}
          >
            <Text style={[
              styles.positionButtonText,
              scrollPosition === 1 && styles.positionButtonTextActive,
            ]}>
              RIGHT (1)
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBarContainer}>
        <FlatList
          ref={tabBarRef}
          data={data}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderTabItem}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.tabBarContent}
          getItemLayout={(data, index) => ({
            length: TAB_ITEM_WIDTH,
            offset: TAB_ITEM_WIDTH * index,
            index,
          })}
        />
      </View>

      {/* Content FlatList */}
      <FlatList
        ref={contentListRef}
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled={false}
        snapToInterval={ITEM_WIDTH + SPACING}
        decelerationRate="fast"
        initialScrollIndex={index}
        getItemLayout={(data, index) => ({
          length: ITEM_WIDTH + SPACING,
          offset: (ITEM_WIDTH + SPACING) * index,
          index,
        })}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={renderContentItem}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.contentContainer}
      />

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        <TouchableOpacity
          onPress={handlePrev}
          disabled={index === 0}
          style={[
            styles.navButton,
            styles.navButtonPrev,
            index === 0 && styles.navButtonDisabled,
          ]}
        >
          <Text style={styles.navButtonText}>← PREV</Text>
        </TouchableOpacity>

        <View style={styles.indexIndicator}>
          <Text style={styles.indexText}>
            {index + 1} / {data.length}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleNext}
          disabled={index === data.length - 1}
          style={[
            styles.navButton,
            styles.navButtonNext,
            index === data.length - 1 && styles.navButtonDisabled,
          ]}
        >
          <Text style={styles.navButtonText}>NEXT →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    paddingTop: 60,
  },

  // Header
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
  },

  // Position Selector
  positionSelector: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  selectorLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  positionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  positionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#2a2a3e',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3a3a4e',
    alignItems: 'center',
  },
  positionButtonActive: {
    backgroundColor: '#4a9eff',
    borderColor: '#4a9eff',
  },
  positionButtonText: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
  },
  positionButtonTextActive: {
    color: '#fff',
  },

  // Tab Bar
  tabBarContainer: {
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
    marginBottom: 20,
  },
  tabBarContent: {
    paddingLeft: 20,
    paddingRight: 10, // Minimal sağ boşluk
    alignItems: 'center',
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#2a2a3e',
    minWidth: 140, // Minimum genişlik
  },
  tabItemActive: {
    backgroundColor: '#4a9eff',
  },
  tabDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#555',
    marginRight: 8,
  },
  tabDotActive: {
    backgroundColor: '#fff',
  },
  tabText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: '700',
  },

  // Content FlatList
  contentContainer: {
    paddingRight: SPACING,
  },
  contentItem: {
    width: ITEM_WIDTH,
    height: 300,
    marginRight: SPACING,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  contentTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  contentSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
  },

  // Navigation
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  navButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#4a9eff',
  },
  navButtonPrev: {
    backgroundColor: '#e63946',
  },
  navButtonNext: {
    backgroundColor: '#06FFA5',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  indexIndicator: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#2a2a3e',
  },
  indexText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
