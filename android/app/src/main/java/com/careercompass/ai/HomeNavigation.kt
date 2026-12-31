package com.careercompass.ai

import android.content.Context
import androidx.compose.ui.platform.LocalContext
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
@OptIn(ExperimentalMaterial3Api::class)
fun HomeDashboard() {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("career_progress", Context.MODE_PRIVATE) }
    var favorites by remember { mutableStateOf(prefs.getStringSet("favorites", emptySet())!!.toSet()) }
    var onlySaved by rememberSaveable { mutableStateOf(false) }
    var screen by rememberSaveable { mutableStateOf("Home") }
    var selectedCareer by rememberSaveable { mutableStateOf("") }
    BackHandler(enabled = screen != "Home") {
        if (selectedCareer.isNotEmpty()) selectedCareer = "" else screen = "Home"
    }
    if (screen == "Home") {
        DashboardContent { screen = it }
        return
    }
    Column(
        Modifier.fillMaxSize().background(Color(0xFF10152B))
            .verticalScroll(rememberScrollState()).padding(24.dp)
    ) {
        Spacer(Modifier.height(24.dp))
        TextButton(onClick = {
            if (selectedCareer.isNotEmpty()) selectedCareer = "" else screen = "Home"
        }) { Text("← Back", color = Color(0xFFA99BFF)) }
        Spacer(Modifier.height(16.dp))
        Text(
            selectedCareer.ifEmpty { screen }, color = Color.White,
            fontSize = 30.sp, fontWeight = FontWeight.Bold
        )
        Spacer(Modifier.height(16.dp))
        when {
            selectedCareer.isNotEmpty() -> {
                val career = careerCatalog.first { it.name == selectedCareer }
                Text(career.description, color = Color(0xFFB8BED3), fontSize = 17.sp)
                Spacer(Modifier.height(20.dp))
                Text("Skills to explore", color = Color.White, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(8.dp))
                Text(career.skills, color = Color(0xFFB8BED3))
                Spacer(Modifier.height(16.dp))
                Button(onClick = {
                    favorites = if (career.name in favorites) favorites - career.name else favorites + career.name
                    prefs.edit().putStringSet("favorites", favorites.toSet()).apply()
                }) { Text(if (career.name in favorites) "Remove from saved" else "Save career") }
            }
            screen == "Career Explorer" -> {
                Text("Explore sample career profiles.", color = Color(0xFFB8BED3))
                Spacer(Modifier.height(20.dp))
                TextButton(onClick = { onlySaved = !onlySaved }) {
                    Text(if (onlySaved) "Show all careers" else "Show saved careers", color = Color(0xFFA99BFF))
                }
                val visible = careerCatalog.filter { !onlySaved || it.name in favorites }
                if (visible.isEmpty()) Text("No saved careers yet.", color = Color.White)
                visible.forEach { career ->
                    Card(
                        onClick = { selectedCareer = career.name },
                        modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                        shape = RoundedCornerShape(18.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF1C2440))
                    ) {
                        Column(Modifier.padding(20.dp)) {
                            Text(career.name, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
                            Spacer(Modifier.height(6.dp))
                            Text(career.skills, color = Color(0xFFB8BED3), fontSize = 14.sp)
                        }
                    }
                }
            }
            screen == "Skill Assessment" -> AssessmentScreen()
            screen == "My Roadmap" -> RoadmapScreen()
            screen == "AI Assistant" -> CareerGuideScreen()
            screen == "Resume Analyzer" -> ResumeScreen()
            screen == "Interview Practice" -> InterviewScreen()
            else -> Text("This feature is coming soon.", color = Color(0xFFB8BED3))
        }
    }
}

private data class Career(val name: String, val description: String, val skills: String)

private val careerCatalog = listOf(
    Career("Data Scientist", "Explores data and builds statistical models to answer questions.", "Python · Statistics · Machine Learning"),
    Career("Data Analyst", "Uses data to create reports and explain patterns.", "SQL · Spreadsheets · Data Visualization"),
    Career("AI/ML Engineer", "Builds and maintains machine learning applications.", "Python · Machine Learning · Model Evaluation"),
    Career("Data Engineer", "Builds pipelines that make data available for analysis.", "SQL · Python · Data Pipelines")
)

