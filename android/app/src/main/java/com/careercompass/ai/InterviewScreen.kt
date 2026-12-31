package com.careercompass.ai

import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

@Composable
@OptIn(ExperimentalMaterial3Api::class)
fun InterviewScreen() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("career_progress", Context.MODE_PRIVATE) }
    val questions = listOf(
        "How would you handle missing values in a dataset?" to "Consider why values are missing, the amount missing and whether removal or imputation fits the task.",
        "How would you explain a SQL JOIN?" to "Describe matching rows between tables and how INNER and LEFT joins differ.",
        "How would you evaluate a prediction model?" to "Discuss a held-out dataset, a suitable metric and the risk of overfitting.",
        "Describe a project you worked on." to "Explain the situation, your task, actions and the result."
    )
    var index by rememberSaveable { mutableStateOf(0) }
    var answer by rememberSaveable { mutableStateOf("") }
    var revealed by rememberSaveable { mutableStateOf(false) }
    Text("Question " + (index + 1) + " of " + questions.size, color = Color(0xFFA99BFF))
    Spacer(Modifier.height(12.dp))
    Text(questions[index].first, color = Color.White)
    OutlinedTextField(value = answer, onValueChange = { if (it.length <= 2000) answer = it },
        label = { Text("Practice answer") }, modifier = Modifier.fillMaxWidth())
    Button(onClick = {
        revealed = true
        prefs.edit().putBoolean("interview_" + index, true).apply()
    }, enabled = answer.isNotBlank()) { Text("Show suggested points") }
    if (revealed) {
        Text(questions[index].second, color = Color(0xFFB8BED3))
        Text("Compare these points with your answer.", color = Color.White)
        Button(onClick = {
            index = (index + 1) % questions.size
            answer = ""
            revealed = false
        }) { Text("Next question") }
    }
    Text("Practiced " + questions.indices.count { prefs.getBoolean("interview_" + it, false) } +
        " of " + questions.size, color = Color(0xFFA99BFF))
}