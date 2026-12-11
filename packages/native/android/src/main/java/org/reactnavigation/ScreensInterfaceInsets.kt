package org.reactnavigation

import android.view.View
import java.lang.reflect.Method

private class ScreensSafeAreaProvider(val type: Class<*>) {
  val getInterfaceInsets: Method = type.getMethod("getInterfaceInsets")
  val getTop: Method = getInterfaceInsets.returnType.getMethod("getTop")
  val getBottom: Method = getInterfaceInsets.returnType.getMethod("getBottom")
  val getLeft: Method = getInterfaceInsets.returnType.getMethod("getLeft")
  val getRight: Method = getInterfaceInsets.returnType.getMethod("getRight")
}

private val screensSafeAreaProvider = runCatching {
  ScreensSafeAreaProvider(Class.forName("com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider"))
}.getOrNull()

internal fun screensInterfaceInsets(view: View): WindowInsetsPixels? {
  val provider = screensSafeAreaProvider ?: return null

  if (!provider.type.isInstance(view)) {
    return null
  }

  val insets = provider.getInterfaceInsets.invoke(view)

  return WindowInsetsPixels(
    top = provider.getTop.invoke(insets) as Float,
    bottom = provider.getBottom.invoke(insets) as Float,
    left = provider.getLeft.invoke(insets) as Float,
    right = provider.getRight.invoke(insets) as Float
  )
}
