package com.area.mobile

import org.junit.Assert.assertEquals
import org.junit.Test

class LanguageTest {
    @Test
    fun frenchLocalesMapToFrench() {
        assertEquals(Language.FR, detectLanguage("fr"))
        assertEquals(Language.FR, detectLanguage("fr-CA"))
        assertEquals(Language.FR, detectLanguage("FR-fr"))
    }

    @Test
    fun otherLocalesFallBackToEnglish() {
        assertEquals(Language.EN, detectLanguage("en-US"))
        assertEquals(Language.EN, detectLanguage("de-DE"))
        assertEquals(Language.EN, detectLanguage(""))
    }
}
