package expo.modules.cardcamera

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Rect
import android.util.Size
import android.widget.LinearLayout.LayoutParams
import androidx.camera.core.ImageProxy
import androidx.camera.core.resolutionselector.ResolutionSelector
import androidx.camera.core.resolutionselector.ResolutionStrategy
import androidx.camera.view.CameraController
import androidx.camera.view.LifecycleCameraController
import androidx.camera.view.PreviewView
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.Observer
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.Promise
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicReference

class CardCameraView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override val shouldUseAndroidLayout = true
  private val onReady by EventDispatcher()
  private val onUnavailable by EventDispatcher()
  private val preview = PreviewView(context).apply {
    implementationMode = PreviewView.ImplementationMode.COMPATIBLE
  }
  @Volatile private var attached = false
  private data class Capture(val promise: Promise, val includeLayout: Boolean)

  private val pending = AtomicReference<Capture?>(null)
  private var controller: LifecycleCameraController? = null
  private val streamObserver = Observer<PreviewView.StreamState> { state ->
    if (state == PreviewView.StreamState.STREAMING) {
      onReady(mapOf("hasFlash" to (controller?.cameraInfo?.hasFlashUnit() == true)))
    }
  }

  init {
    addView(preview, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    attached = true
    try {
      val owner = appContext.currentActivity as? LifecycleOwner ?: error("No camera lifecycle")
      val camera = LifecycleCameraController(context)
      controller = camera
      camera.setEnabledUseCases(CameraController.IMAGE_ANALYSIS)
      val strategy = ResolutionStrategy(
        Size(1920, 1080),
        ResolutionStrategy.FALLBACK_RULE_CLOSEST_LOWER_THEN_HIGHER
      )
      camera.setImageAnalysisResolutionSelector(
        ResolutionSelector.Builder().setResolutionStrategy(strategy).build()
      )
      camera.setImageAnalysisAnalyzer(executor) { frame ->
        frame.use {
          val request = pending.getAndSet(null) ?: return@use
          recognize(frame, request)
        }
      }
      preview.previewStreamState.observe(owner, streamObserver)
      preview.controller = camera
      camera.bindToLifecycle(owner)
    } catch (_: Exception) {
      onUnavailable(emptyMap())
    }
  }

  fun setTorch(enabled: Boolean) {
    controller?.enableTorch(enabled)
  }

  fun read(promise: Promise, includeLayout: Boolean = false) {
    if (controller == null || !pending.compareAndSet(null, Capture(promise, includeLayout))) {
      promise.resolve(emptyList<String>())
    }
  }

  // Only the shutter-selected frame is converted. CameraX supplies the preview crop.
  private fun recognize(frame: ImageProxy, request: Capture) {
    val promise = request.promise
    try {
      val rect = frame.cropRect
      val source = frame.toBitmap()
      val card = Bitmap.createBitmap(source, rect.left, rect.top, rect.width(), rect.height())
      if (source !== card) source.recycle()
      val input = InputImage.fromBitmap(card, frame.imageInfo.rotationDegrees)
      val reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
      reader.process(input).addOnCompleteListener(executor) { task ->
        try {
          if (!attached || !task.isSuccessful) {
            promise.resolve(emptyList<String>())
            return@addOnCompleteListener
          }
          val lines = task.result.textBlocks.flatMap { it.lines }
          if (request.includeLayout) {
            promise.resolve(lines.map { line ->
              mapOf(
                "text" to line.text,
                "bounds" to line.boundingBox?.coordinates(),
                "elements" to line.elements.map { element ->
                  mapOf("text" to element.text, "bounds" to element.boundingBox?.coordinates())
                }
              )
            })
          } else {
            promise.resolve(lines.map { it.text })
          }
        } finally {
          reader.close()
          card.recycle()
        }
      }
    } catch (_: Exception) {
      promise.resolve(emptyList<String>())
    }
  }

  override fun onDetachedFromWindow() {
    attached = false
    preview.previewStreamState.removeObserver(streamObserver)
    controller?.clearImageAnalysisAnalyzer()
    preview.controller = null
    controller?.unbind()
    controller = null
    pending.getAndSet(null)?.promise?.resolve(emptyList<String>())
    super.onDetachedFromWindow()
  }

  private fun Rect.coordinates() = mapOf(
    "x" to centerX(), "y" to centerY(), "width" to width(), "height" to height()
  )

  private companion object {
    val executor = Executors.newSingleThreadExecutor()
  }
}
