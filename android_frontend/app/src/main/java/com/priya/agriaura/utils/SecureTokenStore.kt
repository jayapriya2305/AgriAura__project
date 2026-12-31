package com.priya.agriaura.utils

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Encrypts and stores the AgriAura JWT token at rest using Android Keystore AES-256-GCM.
 * Uses only built-in Android SDK APIs (zero deprecated EncryptedSharedPreferences,
 * zero external Maven dependencies; fully compatible with minSdk 24).
 */
object SecureTokenStore {

    private const val ANDROID_KEYSTORE = "AndroidKeyStore"
    private const val KEY_ALIAS = "agriaura_jwt_aes_key"
    private const val TRANSFORMATION = "AES/GCM/NoPadding"
    private const val GCM_TAG_LENGTH_BITS = 128

    private const val PREFS_NAME = "AgriAuraPrefs"
    private const val KEY_ENCRYPTED_JWT = "jwt_token_enc"
    private const val KEY_LEGACY_PLAINTEXT_JWT = "jwt_token"

    private fun getOrCreateKey(): SecretKey {
        val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
        val existing = keyStore.getKey(KEY_ALIAS, null)
        if (existing is SecretKey) return existing

        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE)
        val spec = KeyGenParameterSpec.Builder(
            KEY_ALIAS,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        generator.init(spec)
        return generator.generateKey()
    }

    private fun encrypt(plaintext: String): String {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey())
        val iv = Base64.encodeToString(cipher.iv, Base64.NO_WRAP)
        val ct = Base64.encodeToString(cipher.doFinal(plaintext.toByteArray(Charsets.UTF_8)), Base64.NO_WRAP)
        return "$iv:$ct"
    }

    private fun decrypt(payload: String): String? {
        val parts = payload.split(":")
        if (parts.size != 2) return null
        return runCatching {
            val iv = Base64.decode(parts[0], Base64.NO_WRAP)
            val ct = Base64.decode(parts[1], Base64.NO_WRAP)
            val cipher = Cipher.getInstance(TRANSFORMATION)
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv))
            String(cipher.doFinal(ct), Charsets.UTF_8)
        }.getOrNull()
    }

    fun saveToken(context: Context, token: String?) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val editor = prefs.edit().remove(KEY_LEGACY_PLAINTEXT_JWT)
        if (token.isNullOrBlank()) {
            editor.remove(KEY_ENCRYPTED_JWT)
        } else {
            val encrypted = runCatching { encrypt(token) }.getOrNull()
            if (encrypted != null) {
                editor.putString(KEY_ENCRYPTED_JWT, encrypted)
            } else {
                editor.remove(KEY_ENCRYPTED_JWT)
            }
        }
        editor.apply()
    }

    fun loadToken(context: Context): String? {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        // One-time migration: if legacy plaintext key exists, encrypt and erase it immediately
        val legacy = prefs.getString(KEY_LEGACY_PLAINTEXT_JWT, null)
        if (!legacy.isNullOrBlank()) {
            saveToken(context, legacy)
            return legacy
        }
        val encrypted = prefs.getString(KEY_ENCRYPTED_JWT, null) ?: return null
        return decrypt(encrypted)?.takeIf { it.isNotBlank() }
    }

    fun clearToken(context: Context) {
        context.applicationContext
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(KEY_ENCRYPTED_JWT)
            .remove(KEY_LEGACY_PLAINTEXT_JWT)
            .apply()
    }
}
