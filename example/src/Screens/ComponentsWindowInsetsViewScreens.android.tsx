import {
  createBottomTabNavigator,
  createBottomTabScreen,
} from '@react-navigation/bottom-tabs';
import { Button, Text } from '@react-navigation/elements';
import {
  UNSTABLE_WindowInsetsView as WindowInsetsView,
  type WindowInsetsChangeEvent,
  type WindowInsetsType,
} from '@react-navigation/native';
import * as React from 'react';
import { type NativeSyntheticEvent, StyleSheet, View } from 'react-native';
import { Stack } from 'react-native-screens';

import iconListMusic from '../../assets/icons/list-music.png';
import iconNewspaper from '../../assets/icons/newspaper.png';

type Insets = WindowInsetsChangeEvent['insets'];

const WITH_CUSTOM: WindowInsetsType[] = [
  'systemBars',
  'displayCutout',
  'custom',
];

const SYSTEM_ONLY: WindowInsetsType[] = ['systemBars', 'displayCutout'];

const format = (insets: Insets | undefined) =>
  insets
    ? `top ${Math.round(insets.top)}, bottom ${Math.round(insets.bottom)}`
    : '…';

function Readers({ children }: { children?: React.ReactNode }) {
  const [custom, setCustom] = React.useState<Insets>();
  const [system, setSystem] = React.useState<Insets>();

  return (
    <View style={styles.screen}>
      <WindowInsetsView
        types={SYSTEM_ONLY}
        style={styles.fill}
        onInsetsChange={(e: NativeSyntheticEvent<WindowInsetsChangeEvent>) =>
          setSystem(e.nativeEvent.insets)
        }
      />
      <WindowInsetsView
        types={WITH_CUSTOM}
        edges={{ top: 'additive', bottom: 'additive' }}
        style={styles.fill}
        onInsetsChange={(e: NativeSyntheticEvent<WindowInsetsChangeEvent>) =>
          setCustom(e.nativeEvent.insets)
        }
      >
        <View style={styles.content}>
          <Text style={styles.title}>Padded by WindowInsetsView</Text>
          <Text>{`With custom: ${format(custom)}`}</Text>
          <Text>{`System only: ${format(system)}`}</Text>
          {children}
        </View>
      </WindowInsetsView>
    </View>
  );
}

function StackScreen() {
  const [headerHidden, setHeaderHidden] = React.useState(false);

  return (
    <Stack.Host>
      <Stack.Screen screenKey="stack" activityMode="attached">
        <Readers>
          <Button onPress={() => setHeaderHidden((hidden) => !hidden)}>
            {headerHidden ? 'Show header' : 'Hide header'}
          </Button>
        </Readers>
        <Stack.HeaderConfig
          title="Stack v5 header"
          hidden={headerHidden}
          android={{ layoutMode: 'overlay' }}
        />
      </Stack.Screen>
    </Stack.Host>
  );
}

function TabsOnlyScreen() {
  return <Readers />;
}

const WindowInsetsViewScreensNavigator = createBottomTabNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    Stack: createBottomTabScreen({
      screen: StackScreen,
      options: {
        title: 'Stack v5',
        tabBarIcon: {
          type: 'image',
          source: iconNewspaper,
        },
      },
    }),
    TabsOnly: createBottomTabScreen({
      screen: TabsOnlyScreen,
      options: {
        title: 'Tabs only',
        tabBarIcon: {
          type: 'image',
          source: iconListMusic,
        },
      },
    }),
  },
});

export const ComponentsWindowInsetsViewScreens = {
  screen: WindowInsetsViewScreensNavigator,
  title: 'Components - Window Insets View with Screens',
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#a5d6a7',
  },
  title: {
    fontWeight: 'bold',
  },
});
