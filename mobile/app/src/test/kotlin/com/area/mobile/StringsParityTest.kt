package com.area.mobile

import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test

class StringsParityTest {
    // Gradle runs unit tests from the module directory (mobile/app).
    private fun names(path: String): Set<String> =
        Regex("""<string\s+name="([^"]+)"""")
            .findAll(File(path).readText())
            .map { it.groupValues[1] }
            .toSet()

    @Test
    fun frenchAndEnglishDefineTheSameStrings() {
        val en = names("src/main/res/values/strings.xml")
        val fr = names("src/main/res/values-fr/strings.xml")
        assertFalse(en.isEmpty())
        assertEquals(en, fr)
    }
}
