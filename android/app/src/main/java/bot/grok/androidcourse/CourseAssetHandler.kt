package bot.grok.androidcourse

import android.content.Context
import android.webkit.WebResourceResponse
import androidx.webkit.WebViewAssetLoader
import java.io.IOException

class CourseAssetHandler(
    private val context: Context,
) : WebViewAssetLoader.PathHandler {
    override fun handle(path: String): WebResourceResponse? {
        val relative = path.trimStart('/')
        for (candidate in candidates(relative)) {
            val response = openAsset(candidate)
            if (response != null) return response
        }
        return openAsset("www/404.html", statusCode = 404, reason = "Not Found")
    }

    private fun candidates(relative: String): List<String> {
        if (relative.isEmpty() || relative == "/") {
            return listOf("www/index.html")
        }

        val trimmed = relative.trimEnd('/')
        val names = mutableListOf(
            "www/$relative",
            "www/$trimmed",
            "www/$trimmed/index.html",
        )
        if (!trimmed.endsWith(".html") && !trimmed.contains('.')) {
            names.add("www/$trimmed.html")
        }
        return names.distinct()
    }

    private fun openAsset(
        assetPath: String,
        statusCode: Int = 200,
        reason: String = "OK",
    ): WebResourceResponse? {
        return try {
            val stream = context.assets.open(assetPath)
            val mime = mimeType(assetPath)
            val encoding = if (isText(mime)) "utf-8" else null
            WebResourceResponse(mime, encoding, statusCode, reason, emptyMap(), stream)
        } catch (_: IOException) {
            null
        }
    }

    private fun mimeType(path: String): String {
        val lower = path.lowercase()
        return when {
            lower.endsWith(".html") -> "text/html"
            lower.endsWith(".txt") -> "text/plain"
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "text/javascript"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".json") || lower.endsWith(".map") -> "application/json"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".png") -> "image/png"
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
            lower.endsWith(".webp") -> "image/webp"
            lower.endsWith(".ico") -> "image/x-icon"
            lower.endsWith(".woff2") -> "font/woff2"
            lower.endsWith(".woff") -> "font/woff"
            lower.endsWith(".ttf") -> "font/ttf"
            lower.endsWith(".wasm") -> "application/wasm"
            else -> "application/octet-stream"
        }
    }

    private fun isText(mime: String): Boolean {
        return mime.startsWith("text/") || mime == "application/json" || mime == "image/svg+xml"
    }
}
