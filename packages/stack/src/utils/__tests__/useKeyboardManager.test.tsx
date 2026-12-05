import { afterEach, expect, jest, test } from '@jest/globals';
import { act, render, renderHook } from '@testing-library/react-native';
import { Activity, createRef, type RefObject } from 'react';
import {
  type HostInstance,
  Keyboard,
  type KeyboardEvent,
  type KeyboardEventName,
  Platform,
  TextInput,
} from 'react-native';

import { useKeyboardManager } from '../useKeyboardManager';

jest.useFakeTimers();

afterEach(() => {
  jest.restoreAllMocks();
});

type Props = {
  enabled: boolean;
  focused: boolean;
  contentRef: RefObject<HostInstance | null>;
};

test('focuses input again when confirming an opening transition', () => {
  const contentRef = createRef<HostInstance>();

  const { result } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  const focusMock = jest.fn();
  const input = { blur: jest.fn(), focus: focusMock } as any;

  jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(input);

  act(() => result.current.onPageChangeStart());
  act(() =>
    result.current.onPageChangeConfirm({
      gesture: false,
      active: true,
      closing: false,
    })
  );

  act(() => jest.runAllTimers());

  expect(focusMock).toHaveBeenCalledTimes(1);
});

test('dismisses keyboard when closing without gesture', () => {
  const contentRef = createRef<HostInstance>();

  const dismissSpy = jest.spyOn(Keyboard, 'dismiss');

  const { result } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  act(() =>
    result.current.onPageChangeConfirm({
      gesture: false,
      active: false,
      closing: true,
    })
  );

  expect(dismissSpy).toHaveBeenCalled();
});

test('blurs previously focused input when closing with gesture and active', () => {
  const contentRef = createRef<HostInstance>();

  const { result } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  const blurMock = jest.fn();
  const input = { blur: blurMock } as any;

  jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(input);

  act(() => result.current.onPageChangeStart());

  blurMock.mockClear();

  act(() =>
    result.current.onPageChangeConfirm({
      gesture: true,
      active: true,
      closing: true,
    })
  );

  expect(blurMock).toHaveBeenCalledTimes(1);
});

test('dismisses keyboard when screen loses focus even if handling is disabled in the same render', () => {
  const contentRef = createRef<HostInstance>();

  const dismissSpy = jest.spyOn(Keyboard, 'dismiss');

  const { rerender } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  dismissSpy.mockClear();

  rerender({
    enabled: false,
    focused: false,
    contentRef,
  });

  expect(dismissSpy).toHaveBeenCalled();
});

test('does not dismiss keyboard when an unfocused screen rerenders with handling disabled', () => {
  const contentRef = createRef<HostInstance>();

  const dismissSpy = jest.spyOn(Keyboard, 'dismiss');

  const { rerender } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: false,
      focused: false,
      contentRef,
    },
  });

  dismissSpy.mockClear();

  rerender({
    enabled: false,
    focused: false,
    contentRef,
  });

  expect(dismissSpy).not.toHaveBeenCalled();
});

test('does not dismiss keyboard when handling is disabled on a focused screen', () => {
  const contentRef = createRef<HostInstance>();

  const dismissSpy = jest.spyOn(Keyboard, 'dismiss');

  const { rerender } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  dismissSpy.mockClear();

  rerender({
    enabled: false,
    focused: true,
    contentRef,
  });

  expect(dismissSpy).not.toHaveBeenCalled();
});

test('does not dismiss keyboard when losing focus while disabled', () => {
  const contentRef = createRef<HostInstance>();

  const dismissSpy = jest.spyOn(Keyboard, 'dismiss');

  const { rerender } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: false,
      focused: true,
      contentRef,
    },
  });

  dismissSpy.mockClear();

  rerender({
    enabled: false,
    focused: false,
    contentRef,
  });

  expect(dismissSpy).not.toHaveBeenCalled();
});

test('blurs focused input in an unfocused screen when keyboard is shown', () => {
  const listeners: Partial<
    Record<
      KeyboardEventName,
      Parameters<typeof Keyboard.addListener>[1][] | undefined
    >
  > = {};

  jest.spyOn(Keyboard, 'addListener').mockImplementation((name, callback) => {
    listeners[name] = [...(listeners[name] ?? []), callback];

    return {
      remove: () => {
        listeners[name] = listeners[name]?.filter(
          (listener) => listener !== callback
        );
      },
    };
  });

  const blurMock = jest.fn();
  const input = { blur: blurMock } as unknown as HostInstance;
  const contentRef = {
    current: {
      contains: (node: HostInstance) => node === input,
    } as HostInstance,
  } satisfies RefObject<HostInstance | null>;

  jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(input);

  renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: false,
      contentRef,
    },
  });

  act(() => {
    listeners.keyboardDidShow?.forEach((listener) =>
      listener({} as KeyboardEvent)
    );
  });

  expect(blurMock).toHaveBeenCalledTimes(1);
});

test('focuses input again when removal is prevented after a closing gesture', () => {
  const contentRef = createRef<HostInstance>();

  const focusMock = jest.fn();
  const input = {
    blur: jest.fn(),
    focus: focusMock,
  } as unknown as HostInstance;

  const focusedInputSpy = jest
    .spyOn(TextInput.State, 'currentlyFocusedInput')
    .mockReturnValue(input);

  const { result } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  act(() => result.current.onPageChangeStart());

  focusedInputSpy.mockReturnValue(undefined);

  act(() =>
    result.current.onPageChangeConfirm({
      gesture: true,
      active: true,
      closing: true,
    })
  );

  act(() =>
    result.current.onPageChangeConfirm({
      gesture: false,
      active: true,
      closing: false,
    })
  );

  act(() => jest.runAllTimers());

  expect(focusMock).toHaveBeenCalledTimes(1);
});

test('does not blur input when closing an Android screen with a gesture while the keyboard is hidden', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(Keyboard, 'isVisible').mockReturnValue(false);

  const contentRef = createRef<HostInstance>();

  const blurMock = jest.fn();
  const input = { blur: blurMock } as unknown as HostInstance;

  jest.spyOn(TextInput.State, 'currentlyFocusedInput').mockReturnValue(input);

  const { result } = renderHook((props: Props) => useKeyboardManager(props), {
    initialProps: {
      enabled: true,
      focused: true,
      contentRef,
    },
  });

  act(() => result.current.onPageChangeStart());
  act(() =>
    result.current.onPageChangeConfirm({
      gesture: true,
      active: true,
      closing: true,
    })
  );

  expect(blurMock).not.toHaveBeenCalled();
});

test('does not dismiss keyboard when Activity shows an unfocused screen again', () => {
  const contentRef = createRef<HostInstance>();

  const dismissSpy = jest.spyOn(Keyboard, 'dismiss');

  const Test = ({ focused }: { focused: boolean }) => {
    useKeyboardManager({
      enabled: true,
      focused,
      contentRef,
    });

    return null;
  };

  const { rerender } = render(
    <Activity mode="visible">
      <Test focused />
    </Activity>
  );

  rerender(
    <Activity mode="visible">
      <Test focused={false} />
    </Activity>
  );

  dismissSpy.mockClear();

  rerender(
    <Activity mode="hidden">
      <Test focused={false} />
    </Activity>
  );

  rerender(
    <Activity mode="visible">
      <Test focused={false} />
    </Activity>
  );

  expect(dismissSpy).not.toHaveBeenCalled();
});
