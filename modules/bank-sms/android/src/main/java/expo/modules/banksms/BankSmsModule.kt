package expo.modules.banksms

import android.Manifest
import android.content.pm.PackageManager
import android.provider.Telephony.Sms
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class BankSmsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("BankSms")

    AsyncFunction("readSince") { sinceMs: Double -> readSince(sinceMs.toLong()) }
  }

  // Companies send from a name such as VM-HDFCBK. Messages from phone numbers never leave here.
  private fun readSince(sinceMs: Long): List<Map<String, Any?>> {
    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    if (context.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) {
      throw Exceptions.MissingPermissions(Manifest.permission.READ_SMS)
    }

    val cursor = context.contentResolver.query(
      Sms.Inbox.CONTENT_URI,
      arrayOf(Sms._ID, Sms.ADDRESS, Sms.BODY, Sms.DATE),
      "${Sms.DATE} > ? AND ${Sms.ADDRESS} GLOB ?",
      arrayOf(sinceMs.toString(), "*[A-Za-z]*"),
      "${Sms.DATE} ASC"
    ) ?: return emptyList()

    return cursor.use {
      buildList {
        while (size < MAX_MESSAGES && it.moveToNext()) {
          add(
            mapOf(
              "id" to it.getString(0),
              "sender" to it.getString(1),
              "body" to it.getString(2),
              "receivedAtMs" to it.getLong(3).toDouble()
            )
          )
        }
      }
    }
  }

  private companion object {
    const val MAX_MESSAGES = 500
  }
}
