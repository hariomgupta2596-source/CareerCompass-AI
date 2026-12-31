package com.careercompass.ai

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

object CareerApi {
    suspend fun post(base: String, path: String, body: JSONObject, method: String = "POST"): JSONObject = withContext(Dispatchers.IO) {
        val url = URL(base.trim().trimEnd('/') + "/api/v1/" + path)
        require(url.protocol == "https") { "Enter an HTTPS backend URL." }
        val connection = url.openConnection() as HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = 15000
            connection.readTimeout = 55000
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json")
            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            require(status in 200..299) { "Backend returned HTTP " + status }
            JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
        } finally {
            connection.disconnect()
        }
    }
}