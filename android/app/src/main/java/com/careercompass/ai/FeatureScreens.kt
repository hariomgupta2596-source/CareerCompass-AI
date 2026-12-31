package com.careercompass.ai

import android.content.Context
import kotlinx.coroutines.launch
import org.json.JSONObject
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

private val muted = Color(0xFFB8BED3)
private val accent = Color(0xFFA99BFF)
private val skills = listOf("Python", "SQL", "Statistics", "Machine Learning", "Data Visualization")

@Composable
fun AssessmentScreen() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("career_progress", Context.MODE_PRIVATE) }
    val levels = remember { mutableStateListOf<Float>().apply {
        addAll(skills.map { prefs.getInt("skill_" + it, 1).toFloat() })
    } }
    val scope = rememberCoroutineScope()
    var resultText by remember { mutableStateOf("") }
    val careers = listOf("Data Analyst", "Data Scientist", "AI/ML Engineer", "Data Engineer")
    var target by rememberSaveable { mutableStateOf("Data Analyst") }
    var saved by rememberSaveable { mutableStateOf(false) }
    Text("Rate your current confidence from 1 to 5.", color = muted)
    Spacer(Modifier.height(16.dp))
    skills.forEachIndexed { index, skill ->
        Text(skill + " · " + levels[index].toInt() + "/5", color = Color.White, fontWeight = FontWeight.Bold)
        Slider(value = levels[index], onValueChange = { levels[index] = it; saved = false },
            valueRange = 1f..5f, steps = 3)
    }
    Button(onClick = {
        val editor = prefs.edit()
        skills.forEachIndexed { index, skill -> editor.putInt("skill_" + skill, kotlin.math.round(levels[index]).toInt()) }
        editor.apply()
        saved = true
    }) { Text("Save assessment") }
    if (saved) Text("Assessment saved on this device.", color = accent)
    Button(onClick = {
        scope.launch {
            try {
                val ratings = JSONObject()
                skills.forEachIndexed { index, skill -> ratings.put(skill, levels[index].toInt()) }
                val base = prefs.getString("backend_url", "") ?: ""
                val response = CareerApi.post(base, "careers/recommend", JSONObject().put("skills", ratings))
                val rows = response.getJSONArray("recommendations")
                resultText = (0 until rows.length()).joinToString("\n") {
                    val row = rows.getJSONObject(it)
                    row.getString("career") + " · " + row.getInt("match_score") + "%"
                }
            } catch (e: Exception) { resultText = e.message ?: "Could not reach backend." }
        }
    }) { Text("Get backend recommendations") }
    if (resultText.isNotEmpty()) Text(resultText, color = Color.White)
    Spacer(Modifier.height(16.dp))
    Text("Backend profile target", color = Color.White)
    careers.forEach { career ->
        TextButton(onClick = { target = career }) { Text((if (target == career) "✓ " else "") + career, color = accent) }
    }
    Button(onClick = {
        scope.launch {
            try {
                val ratings = JSONObject()
                skills.forEachIndexed { index, skill -> ratings.put(skill, levels[index].toInt()) }
                CareerApi.post(prefs.getString("backend_url", "") ?: "", "profile",
                    JSONObject().put("skills", ratings).put("career", target), "PUT")
                resultText = "Profile saved to backend."
            } catch (e: Exception) { resultText = e.message ?: "Could not save profile." }
        }
    }) { Text("Save backend profile") }
}

@Composable
fun RoadmapScreen() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("career_progress", Context.MODE_PRIVATE) }
    val topics = remember {
        skills.sortedBy { prefs.getInt("skill_" + it, 1) }
    }
    val completed = remember { mutableStateListOf<Boolean>().apply {
        addAll(topics.map { prefs.getBoolean("done_" + it, false) })
    } }
    Text("Suggested learning topics, ordered by your self-rated confidence.", color = muted)
    Spacer(Modifier.height(16.dp))
    Text(completed.count { it }.toString() + " of " + topics.size + " completed", color = accent)
    LinearProgressIndicator(progress = completed.count { it }.toFloat() / topics.size,
        modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp))
    topics.forEachIndexed { index, topic ->
        Row(Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
            Checkbox(checked = completed[index], onCheckedChange = {
                completed[index] = it
                prefs.edit().putBoolean("done_" + topic, it).apply()
            })
            Text(topic, color = Color.White, modifier = Modifier.padding(start = 12.dp, top = 12.dp))
        }
    }
}

@Composable
@OptIn(ExperimentalMaterial3Api::class)
fun CareerGuideScreen() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("career_progress", Context.MODE_PRIVATE) }
    val scope = rememberCoroutineScope()
    var base by rememberSaveable { mutableStateOf(prefs.getString("backend_url", "") ?: "") }
    var question by rememberSaveable { mutableStateOf("") }
    var useAi by rememberSaveable { mutableStateOf(false) }
    var answer by rememberSaveable { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    Text("Connect your backend to ask career questions.", color = muted)
    Spacer(Modifier.height(12.dp))
    OutlinedTextField(value = base, onValueChange = { base = it },
        label = { Text("HTTPS backend URL") }, singleLine = true, modifier = Modifier.fillMaxWidth())
    Button(onClick = { prefs.edit().putString("backend_url", base.trim()).apply() }) { Text("Save URL") }
    Spacer(Modifier.height(16.dp))
    OutlinedTextField(value = question, onValueChange = { if (it.length <= 1000) question = it },
        label = { Text("Career question") }, modifier = Modifier.fillMaxWidth())
    Row(Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
        Checkbox(checked = useAi, onCheckedChange = { useAi = it })
        Text("Send question to OpenAI via backend", color = muted, modifier = Modifier.padding(start = 8.dp, top = 10.dp))
    }
    Button(enabled = !busy && question.isNotBlank() && base.isNotBlank(), onClick = {
        busy = true
        scope.launch {
            try {
                val result = CareerApi.post(base, "assistant/chat",
                    JSONObject().put("question", question).put("use_ai", useAi))
                answer = result.getString("answer") + "\n\nSource: " + result.getString("source")
            } catch (e: Exception) {
                answer = e.message ?: "Could not reach backend."
            } finally { busy = false }
        }
    }) { Text(if (busy) "Thinking..." else "Ask guide") }
    if (answer.isNotEmpty()) {
        Spacer(Modifier.height(16.dp))
        Text(answer, color = Color.White)
    }
}