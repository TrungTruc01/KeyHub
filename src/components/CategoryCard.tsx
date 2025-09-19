import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  onPress: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 items-center justify-center m-1"
      style={{ width: '48%' }}
    >
      <View className="w-12 h-12 bg-neon-500/10 rounded-full items-center justify-center mb-3">
        <Text className="text-2xl">{category.icon}</Text>
      </View>
      <Text className="text-gray-800 font-semibold text-sm text-center mb-1">
        {category.name}
      </Text>
      <Text className="text-gray-400 text-xs">
        {category.productCount} sản phẩm
      </Text>
    </TouchableOpacity>
  );
};

export default CategoryCard;
