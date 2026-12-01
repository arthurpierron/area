package com.area.mobile

import android.content.res.Configuration
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLocale
import com.area.mobile.ui.AreaTheme
import java.util.Locale

/** Single activity hosting the home screen. */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AreaTheme {
                LocalizedApp()
            }
        }
    }
}

/** Shows [HomeScreen] and re-resolves every string when the language changes. */
@Composable
private fun LocalizedApp() {
    val deviceLanguage = detectLanguage(LocalLocale.current.platformLocale.toLanguageTag())
    var tag by rememberSaveable { mutableStateOf(deviceLanguage.tag) }
    val language = Language.entries.first { it.tag == tag }

    val base = LocalContext.current
    val baseConfiguration = LocalConfiguration.current
    val configuration = remember(language, baseConfiguration) {
        Configuration(baseConfiguration).apply {
            setLocale(Locale.forLanguageTag(language.tag))
        }
    }
    val context = remember(configuration) { base.createConfigurationContext(configuration) }

    CompositionLocalProvider(
        LocalContext provides context,
        LocalConfiguration provides configuration,
    ) {
        HomeScreen(language = language, onLanguageSelected = { tag = it.tag })
    }
}
