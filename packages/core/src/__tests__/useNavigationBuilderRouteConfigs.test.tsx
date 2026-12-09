import { afterEach, expect, jest, test } from '@jest/globals';
import {
  type ParamListBase,
  type RouterConfigOptions,
  StackRouter,
  type StackRouterOptions,
} from '@react-navigation/routers';
import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { BaseNavigationContainer } from '../BaseNavigationContainer';
import { createNavigationContainerRef } from '../createNavigationContainerRef';
import { Screen } from '../Screen';
import { useNavigationBuilder } from '../useNavigationBuilder';
import { useRoute } from '../useRoute';

jest.useFakeTimers();

afterEach(() => {
  jest.restoreAllMocks();
});

const TestNavigator = ({
  router = StackRouter,
  ...props
}: {
  router?: typeof StackRouter;
  [key: string]: any;
}) => {
  const { state, descriptors, render } = useNavigationBuilder<
    any,
    StackRouterOptions,
    {},
    {},
    any
  >(router, props as any);

  const route = state.routes[state.index];

  return render(route == null ? null : descriptors[route.key]?.render());
};

const Home = () => <Text>home</Text>;
const Gated = () => <Text>gated</Text>;
const Details = () => {
  const route = useRoute();
  const params = route.params as { id?: string } | undefined;

  return <Text>{`details ${params?.id}`}</Text>;
};

const App = ({
  navigation,
  gated,
  initialId,
}: {
  navigation: ReturnType<typeof createNavigationContainerRef<ParamListBase>>;
  gated: boolean;
  initialId: string;
}) => (
  <BaseNavigationContainer ref={navigation}>
    <TestNavigator>
      <Screen name="Home" component={Home} />
      {gated ? <Screen name="Gated" component={Gated} /> : null}
      <Screen
        name="Details"
        component={Details}
        initialParams={{ id: initialId }}
      />
    </TestNavigator>
  </BaseNavigationContainer>
);

test('picks up a screen added after the navigator mounted', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  const view = await render(
    <App navigation={navigation} gated={false} initialId="a" />
  );

  expect(navigation.getRootState()?.routeNames).toEqual(['Home', 'Details']);

  await view.rerender(<App navigation={navigation} gated initialId="a" />);

  expect(navigation.getRootState()?.routeNames).toEqual([
    'Home',
    'Gated',
    'Details',
  ]);

  await act(() => navigation.navigate('Gated'));

  expect(screen.getByText('gated')).toBeTruthy();
});

test('uses the current initial params after the screens change', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  const view = await render(
    <App navigation={navigation} gated={false} initialId="a" />
  );

  await view.rerender(
    <App navigation={navigation} gated={false} initialId="b" />
  );

  await act(() => navigation.navigate('Details'));

  expect(screen.getByText('details b')).toBeTruthy();
});

test("doesn't derive the route configs again when only the navigation state changes", async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  // Record the route config options the router receives for each action
  const received: RouterConfigOptions[] = [];

  const RecordingRouter = (options: StackRouterOptions) => {
    const router = StackRouter(options);

    return {
      ...router,
      getStateForAction(
        ...args: Parameters<typeof router.getStateForAction>
      ): ReturnType<typeof router.getStateForAction> {
        received.push(args[2]);

        return router.getStateForAction(...args);
      },
    };
  };

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator router={RecordingRouter}>
        <Screen name="Home" component={Home} />
        <Screen name="Gated" component={Gated} />
        <Screen
          name="Details"
          component={Details}
          initialParams={{ id: 'a' }}
        />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => navigation.navigate('Gated'));
  await act(() => navigation.goBack());
  await act(() => navigation.navigate('Details', { id: 'c' }));

  expect(screen.getByText('details c')).toBeTruthy();
  expect(received.length).toBeGreaterThanOrEqual(3);

  // The navigator re-rendered between actions with the same screens,
  // so the router should keep getting the same derived objects
  const [first] = received;

  for (const options of received) {
    expect(options.routeNames).toBe(first!.routeNames);
    expect(options.routeParamList).toBe(first!.routeParamList);
    expect(options.routeGetIdList).toBe(first!.routeGetIdList);
  }
});
