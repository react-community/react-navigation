import LiquidGlassContainerViewNativeComponent from './LiquidGlassContainerViewNativeComponent';
import LiquidGlassViewNativeComponent from './LiquidGlassViewNativeComponent';
import NativeReactNavigationLiquidGlassModule from './NativeReactNavigationLiquidGlassModule';
import type {
  LiquidGlassContainerViewProps,
  LiquidGlassViewProps,
} from './types';

export function LiquidGlassView({
  interactive,
  colorScheme,
  ref,
  style,
  children,
}: LiquidGlassViewProps) {
  return (
    <LiquidGlassViewNativeComponent
      interactive={interactive}
      colorScheme={colorScheme}
      style={style}
      // @ts-expect-error: the ref type covers the div on Web too, but union produces type error
      ref={ref}
    >
      {children}
    </LiquidGlassViewNativeComponent>
  );
}

export function LiquidGlassContainerView({
  spacing,
  'aria-hidden': ariaHidden,
  ref,
  style,
  children,
}: LiquidGlassContainerViewProps) {
  return (
    <LiquidGlassContainerViewNativeComponent
      spacing={spacing}
      accessibilityElementsHidden={ariaHidden}
      style={[{ pointerEvents: 'box-none' }, style]}
      // @ts-expect-error: the ref type covers the div on Web too, but union produces type error
      ref={ref}
    >
      {children}
    </LiquidGlassContainerViewNativeComponent>
  );
}

export const isLiquidGlassSupported: boolean =
  NativeReactNavigationLiquidGlassModule?.isSupported() ?? false;
