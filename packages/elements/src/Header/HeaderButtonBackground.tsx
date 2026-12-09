import { useTheme } from '@react-navigation/native';
import {
  Animated,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';

import { AnimatedLiquidGlassView } from '../LiquidGlassView';
import { BUTTON_SIZE } from './HeaderButton';

type Props = {
  plain?: boolean;
  style?: Animated.WithAnimatedValue<StyleProp<ViewStyle>>;
  children?: React.ReactNode;
};

export function HeaderButtonBackground({ plain, style, children }: Props) {
  const { dark } = useTheme();

  if (plain) {
    return (
      <Animated.View style={[styles.container, style]}>
        {children}
      </Animated.View>
    );
  }

  return (
    <AnimatedLiquidGlassView
      interactive
      colorScheme={dark ? 'dark' : 'light'}
      style={[styles.container, style]}
    >
      {children}
    </AnimatedLiquidGlassView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderCurve: 'continuous',
  },
});
