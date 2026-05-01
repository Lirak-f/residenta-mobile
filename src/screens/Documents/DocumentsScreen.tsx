import React from "react";
import { View, Text } from "react-native";

const DocumentsScreen = () => {
  return (
    <View className="flex-1 bg-background justify-center items-center px-6">
      <Text className="text-2xl font-bold text-text-primary mb-2">
        📄 Documents
      </Text>
      <Text className="text-text-secondary text-center">
        Document management coming in Phase 2
      </Text>
    </View>
  );
};

export default DocumentsScreen;
