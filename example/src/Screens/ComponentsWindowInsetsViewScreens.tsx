import { Text } from '@react-navigation/elements';
import type { StaticScreenProps } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

export function ComponentsWindowInsetsViewScreens(_: StaticScreenProps<{}>) {
  return (
    <View style={styles.centered}>
      <Text>WindowInsetsView is only available on Android</Text>
    </View>
  );
}

ComponentsWindowInsetsViewScreens.title =
  'Components - Window Insets View with Screens';
ComponentsWindowInsetsViewScreens.linking = {};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
