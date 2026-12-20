package expo.modules.cardcamera

import android.content.pm.PackageManager
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CardCameraModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CardCamera")

    Function("hasCamera") {
      appContext.reactContext?.packageManager?.hasSystemFeature(PackageManager.FEATURE_CAMERA) == true
    }

    View(CardCameraView::class) {
      Events("onReady", "onUnavailable")

      Prop("torch") { view: CardCameraView, enabled: Boolean ->
        view.setTorch(enabled)
      }

      AsyncFunction("read") { view: CardCameraView, promise: Promise ->
        view.read(promise)
      }

      AsyncFunction("readWithLayout") { view: CardCameraView, promise: Promise ->
        view.read(promise, includeLayout = true)
      }
    }
  }
}
