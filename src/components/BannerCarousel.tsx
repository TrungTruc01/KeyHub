import React, { useState, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { Banner } from '../types';

interface BannerCarouselProps {
  banners: Banner[];
}

const { width } = Dimensions.get('window');

const BannerCarousel: React.FC<BannerCarouselProps> = ({ banners }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    setCurrentIndex(Math.round(index));
  };

  const goToSlide = (index: number) => {
    scrollViewRef.current?.scrollTo({
      x: index * width,
      animated: true,
    });
  };

  return (
    <View className="relative">
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        className="h-48"
      >
        {banners.map((banner, index) => (
          <TouchableOpacity key={banner.id} className="w-full">
            <Image
              source={{ uri: banner.image || 'https://via.placeholder.com/400x200/CCCCCC/666666?text=No+Banner' }}
              className="w-full h-full"
              resizeMode="cover"
              onError={(error) => {
                console.log('❌ BannerCarousel image load error:', error.nativeEvent.error);
              }}
            />
            <View className="absolute inset-0 bg-black/30 justify-end p-4">
              <Text className="text-white text-xl font-bold mb-1">
                {banner.title}
              </Text>
              {banner.description && (
                <Text className="text-white/90 text-sm">
                  {banner.description}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      {/* Pagination dots */}
      <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
        {banners.map((_, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full mx-1 ${
              index === currentIndex ? 'bg-neon-500' : 'bg-white/50'
            }`}
          />
        ))}
      </View>
    </View>
  );
};

export default BannerCarousel;
