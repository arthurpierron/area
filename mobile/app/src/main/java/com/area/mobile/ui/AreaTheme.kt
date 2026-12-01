package com.area.mobile.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Design tokens shared by every screen. */
object AreaTokens {
    val background = Color(0xFFFFFFFF)
    val text = Color(0xFF111111)
    val mutedText = Color(0xFF444444)
    val primary = Color(0xFF1D4ED8)
    val onPrimary = Color(0xFFFFFFFF)

    val spacingSmall: Dp = 8.dp
    val spacingMedium: Dp = 16.dp
    val spacingLarge: Dp = 24.dp

    val fontSizeBody = 16.sp
    val fontSizeTitle = 28.sp
    val titleWeight = FontWeight.Bold

    val radius: Dp = 8.dp
    val borderWidth: Dp = 2.dp

    /** Android and WCAG 2.5.8 recommend at least 48 dp for touch targets. */
    val minTouchTarget: Dp = 48.dp
}

/** Material theme built from [AreaTokens]. */
@Composable
fun AreaTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = AreaTokens.primary,
            onPrimary = AreaTokens.onPrimary,
            background = AreaTokens.background,
            onBackground = AreaTokens.text,
        ),
        content = content,
    )
}
