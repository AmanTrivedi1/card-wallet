package expo.modules.googleaccess

import android.accounts.Account
import android.content.Context
import com.google.android.gms.auth.api.identity.AuthorizationClient
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.ClearTokenRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.auth.api.identity.RevokeAccessRequest
import com.google.android.gms.common.api.Scope
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class GoogleAccessModule : Module() {
  private var pending: Promise? = null

  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val client: AuthorizationClient
    get() = Identity.getAuthorizationClient(context)

  override fun definition() = ModuleDefinition {
    Name("GoogleAccess")

    AsyncFunction("requestAccess") { promise: Promise ->
      val activity = appContext.throwingActivity
      val request = AuthorizationRequest.builder()
        .setRequestedScopes(SCOPES)
        .setPrompt(AuthorizationRequest.Prompt.SELECT_ACCOUNT)
        .build()

      pending?.resolve(null)
      pending = promise
      Identity.getAuthorizationClient(activity).authorize(request)
        .addOnSuccessListener { result ->
          val page = result.pendingIntent
          if (page == null) {
            val token: String? = result.accessToken
            settle { it.resolve(token) }
          } else {
            try {
              activity.startIntentSenderForResult(page.intentSender, REQUEST_CODE, null, 0, 0, 0)
            } catch (error: Exception) {
              settle { it.reject(ERROR_CODE, error.message, error) }
            }
          }
        }
        .addOnFailureListener { error -> settle { it.reject(ERROR_CODE, error.message, error) } }
    }

    OnActivityResult { _, payload ->
      if (payload.requestCode == REQUEST_CODE) {
        val token = try {
          payload.data?.let { client.getAuthorizationResultFromIntent(it).accessToken }
        } catch (_: Exception) {
          null
        }
        settle { it.resolve(token) }
      }
    }

    // Never shows anything, so it also works in the background. Null means the person must connect again.
    AsyncFunction("getToken") { email: String, promise: Promise ->
      val request = AuthorizationRequest.builder()
        .setRequestedScopes(SCOPES)
        .setAccount(googleAccount(email))
        .build()

      client.authorize(request)
        .addOnSuccessListener { result ->
          promise.resolve(if (result.hasResolution()) null else result.accessToken)
        }
        .addOnFailureListener { error -> promise.reject(ERROR_CODE, error.message, error) }
    }

    // Google keeps tokens in its own cache, so a refused one must be cleared before asking again.
    AsyncFunction("clearToken") { token: String, promise: Promise ->
      client.clearToken(ClearTokenRequest.builder().setToken(token).build())
        .addOnSuccessListener { promise.resolve(null) }
        .addOnFailureListener { error -> promise.reject(ERROR_CODE, error.message, error) }
    }

    AsyncFunction("revokeAccess") { email: String, promise: Promise ->
      val request = RevokeAccessRequest.builder()
        .setAccount(googleAccount(email))
        .setScopes(SCOPES)
        .build()

      client.revokeAccess(request)
        .addOnSuccessListener { promise.resolve(null) }
        .addOnFailureListener { error -> promise.reject(ERROR_CODE, error.message, error) }
    }
  }

  private fun settle(finish: (Promise) -> Unit) {
    val promise = pending ?: return
    pending = null
    finish(promise)
  }

  private fun googleAccount(email: String) = Account(email, "com.google")

  private companion object {
    const val REQUEST_CODE = 7204
    const val ERROR_CODE = "ERR_GOOGLE_ACCESS"
    val SCOPES = listOf(Scope("https://www.googleapis.com/auth/gmail.readonly"))
  }
}
