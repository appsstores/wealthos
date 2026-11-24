package com.appsstores.wealthos;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executor;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private static final String CHANNEL_ALERTS = "wealthos_alerts";
    private WealthOSBillingManager billingManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        billingManager = new WealthOSBillingManager(this);
        createNotificationChannel();
        requestNotificationPermissionIfNeeded();

        // Dark system bars matching WealthOS (#050507) for Android 15/16.
        Window window = getWindow();
        window.setStatusBarColor(Color.parseColor("#050507"));
        window.setNavigationBarColor(Color.parseColor("#050507"));
        WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(window, window.getDecorView());
        if (insetsController != null) {
            insetsController.setAppearanceLightStatusBars(false);
            insetsController.setAppearanceLightNavigationBars(false);
        }

        // Attach native Java bridge for Biometrics, Google Play Billing,
        // Notifications, Share Sheet, Widget sync, and Haptics.
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.addJavascriptInterface(new WealthOSJsBridge(), "WealthOSAndroid");
        }

        // Navigate back inside the app before exiting.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv != null && wv.canGoBack()) {
                    wv.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            }
        });

        handleWidgetIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleWidgetIntent(intent);
    }

    private void handleWidgetIntent(Intent intent) {
        if (intent != null && intent.getBooleanExtra("quickadd", false)) {
            WebView wv = getBridge() != null ? getBridge().getWebView() : null;
            if (wv != null) {
                wv.postDelayed(() -> wv.evaluateJavascript(
                        "window.location.href = '/?quickadd=1';",
                        null
                ), 350);
            }
        }
    }

    @Override
    public void onDestroy() {
        if (billingManager != null) {
            billingManager.destroy();
        }
        super.onDestroy();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ALERTS,
                    "Bills & Budget Alerts",
                    NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Upcoming bill due dates and budget threshold alerts");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                        this,
                        new String[]{Manifest.permission.POST_NOTIFICATIONS},
                        2001
                );
            }
        }
    }

    private void resolveJsCallback(String callbackId, boolean ok, boolean restored, String message) {
        try {
            JSONObject obj = new JSONObject();
            obj.put("ok", ok);
            obj.put("restored", restored);
            if (message != null) obj.put("message", message);
            String json = JSONObject.quote(obj.toString());
            String cbQuoted = JSONObject.quote(callbackId);
            runOnUiThread(() -> {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv != null) {
                    wv.evaluateJavascript(
                            "window.__wealthosNativeResolve && window.__wealthosNativeResolve(" + cbQuoted + "," + json + ");",
                            null
                    );
                }
            });
        } catch (Exception ignored) {
            // Safe fallback
        }
    }

    private class WealthOSJsBridge {
        @JavascriptInterface
        public boolean isNativeAndroid() {
            return true;
        }

        @JavascriptInterface
        public boolean canUseBiometrics() {
            int authenticators = BiometricManager.Authenticators.BIOMETRIC_STRONG
                    | BiometricManager.Authenticators.DEVICE_CREDENTIAL;
            return BiometricManager.from(MainActivity.this).canAuthenticate(authenticators)
                    == BiometricManager.BIOMETRIC_SUCCESS;
        }

        @JavascriptInterface
        public void authenticateBiometric(String callbackId) {
            runOnUiThread(() -> {
                Executor executor = ContextCompat.getMainExecutor(MainActivity.this);
                BiometricPrompt prompt = new BiometricPrompt(
                        MainActivity.this,
                        executor,
                        new BiometricPrompt.AuthenticationCallback() {
                            @Override
                            public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                                resolveJsCallback(callbackId, true, false, null);
                            }

                            @Override
                            public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                                resolveJsCallback(callbackId, false, false, errString.toString());
                            }

                            @Override
                            public void onAuthenticationFailed() {
                                // Prompt stays open for retry.
                            }
                        }
                );

                BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                        .setTitle("Unlock WealthOS")
                        .setSubtitle("Verify with Fingerprint, Face, or device screen lock")
                        .setAllowedAuthenticators(
                                BiometricManager.Authenticators.BIOMETRIC_STRONG
                                        | BiometricManager.Authenticators.DEVICE_CREDENTIAL
                        )
                        .build();

                prompt.authenticate(info);
            });
        }

        @JavascriptInterface
        public void purchaseLifetime(String callbackId) {
            billingManager.purchaseLifetime(MainActivity.this, (ok, restored, msg) ->
                    resolveJsCallback(callbackId, ok, restored, msg));
        }

        @JavascriptInterface
        public void restorePurchases(String callbackId) {
            billingManager.restorePurchases((ok, restored, msg) ->
                    resolveJsCallback(callbackId, ok, restored, msg));
        }

        @JavascriptInterface
        public void showNotification(String title, String body, int id) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                    && ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                return;
            }
            NotificationCompat.Builder builder = new NotificationCompat.Builder(MainActivity.this, CHANNEL_ALERTS)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                    .setAutoCancel(true);

            NotificationManagerCompat.from(MainActivity.this).notify(id, builder.build());
        }

        @JavascriptInterface
        public boolean shareTextFile(String filename, String content, String mimeType) {
            try {
                File dir = new File(getCacheDir(), "exports");
                if (!dir.exists()) dir.mkdirs();
                File outFile = new File(dir, filename.replaceAll("[^a-zA-Z0-9._-]", "_"));
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(content.getBytes(StandardCharsets.UTF_8));
                }
                Uri uri = FileProvider.getUriForFile(
                        MainActivity.this,
                        getPackageName() + ".fileprovider",
                        outFile
                );
                Intent share = new Intent(Intent.ACTION_SEND);
                share.setType(mimeType != null ? mimeType : "text/plain");
                share.putExtra(Intent.EXTRA_STREAM, uri);
                share.putExtra(Intent.EXTRA_SUBJECT, filename);
                share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> startActivity(Intent.createChooser(share, "Export from WealthOS")));
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void updateWidget(String netWorthText, String safeTodayText) {
            WealthOSWidgetProvider.updateAllWidgets(MainActivity.this, netWorthText, safeTodayText);
        }

        @JavascriptInterface
        public void hapticTap() {
            runOnUiThread(() -> {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv != null) {
                    wv.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
                }
            });
        }
    }
}
