package com.area.mobile

/** Languages the app ships translations for. */
enum class Language(val tag: String) {
    FR("fr"),
    EN("en"),
}

/** Used when the device language is not supported. */
private val FALLBACK_LANGUAGE = Language.EN

/**
 * Maps a BCP 47 locale tag (e.g. `fr-FR`) to a supported language.
 *
 * @param tag Locale tag reported by the device.
 * @return [Language.FR] when the tag starts with `fr`, otherwise [Language.EN].
 * @sample detectLanguage("fr-CA") // Language.FR
 */
fun detectLanguage(tag: String): Language =
    if (tag.lowercase().startsWith("fr")) Language.FR else FALLBACK_LANGUAGE
