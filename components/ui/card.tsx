import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

const AnimatedView = Animated.createAnimatedComponent(View);

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'outlined';
  onPress?: () => void;
  animated?: boolean;
  delay?: number;
}

export function Card({
  children,
  style,
  variant = 'default',
  animated = true,
  delay = 0,
  onPress,
}: CardProps) {
  const scale = useSharedValue(animated ? 0.9 : 1);
  const opacity = useSharedValue(animated ? 0 : 1);

  React.useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 100 });
        opacity.value = withSpring(1, { damping: 12, stiffness: 100 });
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [animated, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const getVariantStyles = () => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: '#FFFFFF',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 8,
          borderWidth: 0,
        };
      case 'outlined':
        return {
          backgroundColor: '#FFFFFF',
          borderWidth: 2,
          borderColor: '#E9ECEF',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 4,
        };
      default:
        return {
          backgroundColor: '#FFFFFF',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 6,
          borderWidth: 0,
        };
    }
  };

  const variantStyles = getVariantStyles();

  const Component = animated ? AnimatedView : View;

  return (
    <Component
      style={[
        styles.card,
        variantStyles,
        animated ? animatedStyle : undefined,
        style,
      ]}
      onTouchEnd={onPress}
    >
      {children}
    </Component>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
  },
});

