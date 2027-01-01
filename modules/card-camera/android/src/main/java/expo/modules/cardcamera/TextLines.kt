package expo.modules.cardcamera

import android.graphics.Rect
import com.google.mlkit.vision.text.Text

internal val Text.lines get() = textBlocks.flatMap { it.lines }

internal fun Text.linesWithLayout() = lines.map { line ->
  mapOf(
    "text" to line.text,
    "bounds" to line.boundingBox?.coordinates(),
    "elements" to line.elements.map { element ->
      mapOf("text" to element.text, "bounds" to element.boundingBox?.coordinates())
    }
  )
}

private fun Rect.coordinates() = mapOf(
  "x" to centerX(), "y" to centerY(), "width" to width(), "height" to height()
)
