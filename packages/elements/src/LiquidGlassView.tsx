import {
  type LiquidGlassContainerViewProps,
  type LiquidGlassViewProps,
  UNSTABLE_isLiquidGlassSupported as isLiquidGlassSupported,
  UNSTABLE_LiquidGlassContainerView as LiquidGlassContainerView,
  UNSTABLE_LiquidGlassView as LiquidGlassView,
} from '@react-navigation/native';
import { Animated, type View } from 'react-native';

export const AnimatedLiquidGlassView: Animated.AnimatedComponent<
  LiquidGlassViewProps,
  React.ComponentRef<typeof View>
> = isLiquidGlassSupported
  ? Animated.createAnimatedComponent(LiquidGlassView)
  : Animated.View;

export const AnimatedLiquidGlassContainerView: Animated.AnimatedComponent<
  LiquidGlassContainerViewProps,
  React.ComponentRef<typeof View>
> = isLiquidGlassSupported
  ? Animated.createAnimatedComponent(LiquidGlassContainerView)
  : Animated.View;

export { isLiquidGlassSupported };
