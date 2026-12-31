package com.careercompass.ai

import android.content.Context
import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.ByteArrayOutputStream

@Composable
fun ResumeScreen() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("career_progress", Context.MODE_PRIVATE) }
    val scope = rememberCoroutineScope()
    var message by remember { mutableStateOf("") }
    var detected by remember { mutableStateOf(emptyList<String>()) }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            scope.launch {
                try {
                    val encoded = withContext(Dispatchers.IO) {
                        val output = ByteArrayOutputStream()
                        context.contentResolver.openInputStream(uri)?.use { input ->
                            val buffer = ByteArray(8192)
                            while (true) {
                                val count = input.read(buffer)
                                if (count < 0) break
                                require(output.size() + count <= 5_000_000) { "PDF exceeds 5 MB." }
                                output.write(buffer, 0, count)
                            }
                        } ?: error("Could not open PDF.")
                        Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP)
                    }
                    val base = prefs.getString("backend_url", "") ?: ""
                    val result = CareerApi.post(base, "resumes/analyze", JSONObject().put("pdf_base64", encoded))
                    val found = result.getJSONArray("skills")
                    val sections = result.getJSONArray("sections_not_found")
                    val names = (0 until found.length()).map { found.getString(it) }
                    message = "Detected skills: " + names.joinToString().ifEmpty { "None" } +
                        "\nSections not detected: " + (0 until sections.length()).joinToString { sections.getString(it) }
                    detected = names
                } catch (e: Exception) {
                    message = e.message ?: "Could not analyze PDF."
                    detected = emptyList()
                }
            }
        }
    }
    Text("Choose a text-based PDF under 5 MB. The PDF will be sent to your configured backend.", color = Color.White)
    Spacer(Modifier.height(12.dp))
    var consent by remember { mutableStateOf(false) }
    Row {
        Checkbox(checked = consent, onCheckedChange = { consent = it })
        Text("I agree to send this PDF for analysis", color = Color.White, modifier = Modifier.padding(top = 12.dp))
    }
    Button(enabled = consent, onClick = { picker.launch(arrayOf("application/pdf")) }) { Text("Choose PDF") }
    Spacer(Modifier.height(12.dp))
    Text(message, color = Color.White)
    detected.forEach { skill ->
        var confirmed by remember(skill) { mutableStateOf(false) }
        Row {
            Checkbox(checked = confirmed, onCheckedChange = {
                confirmed = it
                if (it) prefs.edit().putInt("skill_" + skill, maxOf(1, prefs.getInt("skill_" + skill, 1))).apply()
            })
            Text("Confirm " + skill + " (keep existing rating or start at 1)", color = Color.White, modifier = Modifier.padding(top = 12.dp))
        }
    }
}