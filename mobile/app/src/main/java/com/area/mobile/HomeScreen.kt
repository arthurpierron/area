package com.area.mobile

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.res.stringResource
import com.area.mobile.ui.AreaTokens

/**
 * Home screen: title, intro and a language switcher (French / English).
 * Contains no business logic; every user-facing string comes from resources.
 *
 * @param language Language currently displayed.
 * @param onLanguageSelected Called when the user picks a language.
 */
@Composable
fun HomeScreen(language: Language, onLanguageSelected: (Language) -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .safeDrawingPadding()
            .padding(AreaTokens.spacingLarge),
    ) {
        Text(
            text = stringResource(R.string.home_title),
            fontSize = AreaTokens.fontSizeTitle,
            fontWeight = AreaTokens.titleWeight,
            color = AreaTokens.text,
            modifier = Modifier
                .semantics { heading() }
                .padding(bottom = AreaTokens.spacingMedium),
        )
        Text(
            text = stringResource(R.string.home_intro),
            fontSize = AreaTokens.fontSizeBody,
            color = AreaTokens.mutedText,
            modifier = Modifier.padding(bottom = AreaTokens.spacingLarge),
        )
        Text(
            text = stringResource(R.string.language_label),
            fontSize = AreaTokens.fontSizeBody,
            color = AreaTokens.text,
            modifier = Modifier.padding(bottom = AreaTokens.spacingSmall),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(AreaTokens.spacingSmall)) {
            LanguageButton(Language.FR, R.string.language_fr, language, onLanguageSelected)
            LanguageButton(Language.EN, R.string.language_en, language, onLanguageSelected)
        }
    }
}

@Composable
private fun LanguageButton(
    target: Language,
    label: Int,
    current: Language,
    onLanguageSelected: (Language) -> Unit,
) {
    val isSelected = current == target
    val hint = stringResource(R.string.language_hint)
    OutlinedButton(
        onClick = { onLanguageSelected(target) },
        modifier = Modifier
            .defaultMinSize(
                minWidth = AreaTokens.minTouchTarget,
                minHeight = AreaTokens.minTouchTarget,
            )
            .semantics {
                selected = isSelected
                onClick(label = hint, action = null)
            },
        shape = RoundedCornerShape(AreaTokens.radius),
        border = BorderStroke(AreaTokens.borderWidth, AreaTokens.primary),
        contentPadding = PaddingValues(horizontal = AreaTokens.spacingMedium),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = if (isSelected) AreaTokens.primary else AreaTokens.background,
            contentColor = if (isSelected) AreaTokens.onPrimary else AreaTokens.primary,
        ),
    ) {
        Text(text = stringResource(label), fontSize = AreaTokens.fontSizeBody)
    }
}
