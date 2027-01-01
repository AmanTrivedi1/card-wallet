package expo.modules.cardcamera

import android.content.pm.PackageManager
import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CardCameraModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CardCamera")

    Function("hasCamera") {
      appContext.reactContext?.packageManager?.hasSystemFeature(PackageManager.FEATURE_CAMERA) == true
    }

    AsyncFunction("readImage") { uri: Uri, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val image = InputImage.fromFilePath(context, uri)
      val reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
      reader.process(image)
        .addOnSuccessListener { text -> promise.resolve(text.linesWithLayout()) }
        .addOnFailureListener { promise.reject("ERR_READ_IMAGE", "Could not read the picture", null) }
        .addOnCompleteListener { reader.close() }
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
