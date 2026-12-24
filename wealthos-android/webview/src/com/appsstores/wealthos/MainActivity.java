package com.appsstores.wealthos;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.graphics.Color;
import android.view.View;
import android.view.WindowInsets;
import android.widget.LinearLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * WealthOS - Personal AI Financial Operating System.
 *
 * Minimal WebView shell: loads the live WealthOS web app. All finance
 * data stays in the WebView's local storage on the device, exactly as
 * in the browser version. No native plugins are used.
 */
public class MainActivity extends Activity {

    public static final String WEALTHOS_URL =
            "https://wealthos-harz3.vercel.app/?wealthosAndroidTester=1";

    private WebView webView;

    // True while the offline error page is showing, so the app can
    // reload automatically when the connection comes back.
    private boolean showingOfflinePage = false;
    private ConnectivityManager.NetworkCallback networkCallback;

    // File picker for <input type="file"> (e.g. Documents > Choose Files).
    // A bare WebView does nothing when a page opens a file chooser unless
    // the app implements onShowFileChooser — that is why the button did
    // nothing in the APK while it worked in a normal browser.
    private ValueCallback<Uri[]> filePathCallback;
    private static final int FILE_CHOOSER_REQUEST_CODE = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);

        // Dark spacer sized from the system-bar insets. Padding the
        // WebView alone was not reliable on newer Galaxy phones.
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#050507"));
        View statusSpacer = new View(this);
        statusSpacer.setBackgroundColor(Color.parseColor("#050507"));
        root.addView(statusSpacer, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, 0));
        root.addView(webView, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int top = 0;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                top = insets.getInsets(WindowInsets.Type.statusBars()).top;
            } else {
                top = insets.getSystemWindowInsetTop();
            }
            LinearLayout.LayoutParams params =
                    (LinearLayout.LayoutParams) statusSpacer.getLayoutParams();
            if (params.height != top) {
                params.height = top;
                statusSpacer.setLayoutParams(params);
            }
            return insets;
        });
        setContentView(root);
        root.requestApplyInsets();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    this::handleBack);
        }

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);      // localStorage / sessionStorage
        settings.setDatabaseEnabled(true);        // IndexedDB
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // let the WebView read files
        // the user picked through the system file picker
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view,
                                             ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;

                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                        "application/pdf", "image/jpeg", "image/png", "application/json", "text/plain", "text/csv"});
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                startActivityForResult(
                        Intent.createChooser(intent, "Choose files"),
                        FILE_CHOOSER_REQUEST_CODE);
                return true;
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Keep all navigation inside the app.
                return false;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request,
                                        WebResourceError error) {
                if (request.isForMainFrame()) {
                    showingOfflinePage = true;
                    String html = "<html><body style='background:#0a0a0c;color:#f5f5f5;"
                            + "font-family:sans-serif;text-align:center;padding-top:120px'>"
                            + "<h1>WealthOS</h1>"
                            + "<p>Could not reach WealthOS. Check your connection and try again.</p>"
                            + "<p>The app will reload itself when you are back online.</p>"
                            + "<p><a href='" + WEALTHOS_URL
                            + "' style='color:#facc15'>Tap to retry</a></p>"
                            + "</body></html>";
                    view.loadDataWithBaseURL(WEALTHOS_URL, html, "text/html", "UTF-8", null);
                }
            }
        });

        // Reload automatically when the connection returns after an
        // offline error (API 24+).
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            ConnectivityManager cm =
                    (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            networkCallback = new ConnectivityManager.NetworkCallback() {
                @Override
                public void onAvailable(Network network) {
                    runOnUiThread(() -> {
                        if (showingOfflinePage && webView != null) {
                            showingOfflinePage = false;
                            webView.reload();
                        }
                    });
                }
            };
            cm.registerDefaultNetworkCallback(networkCallback);
        }

        if (savedInstanceState == null) {
            unlockAndLoad();
        }
    }

    /**
     * App lock: before showing any money, ask for the device's own
     * fingerprint / face / PIN (Android 9+ with a secure lock set).
     * No PIN is stored by the app — Android itself checks it. On
     * devices without a secure lock, or below Android 9, the app
     * opens straight in. Cancelling the prompt closes the app.
     */
    private void unlockAndLoad() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            webView.loadUrl(WEALTHOS_URL);
            return;
        }
        BiometricManager bm = getSystemService(BiometricManager.class);
        int canAuth;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            canAuth = bm.canAuthenticate(
                    BiometricManager.Authenticators.BIOMETRIC_STRONG
                            | BiometricManager.Authenticators.DEVICE_CREDENTIAL);
        } else {
            canAuth = bm.canAuthenticate();
        }
        if (bm == null || canAuth != BiometricManager.BIOMETRIC_SUCCESS) {
            webView.loadUrl(WEALTHOS_URL);
            return;
        }
        BiometricPrompt.Builder builder = new BiometricPrompt.Builder(this)
                .setTitle("Unlock WealthOS")
                .setSubtitle("Use your fingerprint, face or device PIN");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            builder.setAllowedAuthenticators(
                    BiometricManager.Authenticators.BIOMETRIC_STRONG
                            | BiometricManager.Authenticators.DEVICE_CREDENTIAL);
        } else {
            builder.setDeviceCredentialAllowed(true);
        }
        BiometricPrompt prompt = builder.build();
        CancellationSignal cancel = new CancellationSignal();
        prompt.authenticate(cancel, getMainExecutor(),
                new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(
                            BiometricPrompt.AuthenticationResult result) {
                        webView.loadUrl(WEALTHOS_URL);
                    }

                    @Override
                    public void onAuthenticationError(int errorCode,
                                                      CharSequence errString) {
                        // Cancelled or failed: do not open the app.
                        finish();
                    }
                });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST_CODE && filePathCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(
                    resultCode, data);
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    private void handleBack() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            new AlertDialog.Builder(this)
                    .setTitle("Quit app?")
                    .setMessage("Do you want to quit WealthOS?")
                    .setNegativeButton("Cancel", null)
                    .setPositiveButton("Quit", (dialog, which) -> finish())
                    .show();
        }
    }

    @Override
    public void onBackPressed() {
        handleBack();
    }

    @Override
    protected void onDestroy() {
        if (networkCallback != null) {
            ConnectivityManager cm =
                    (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            if (cm != null) cm.unregisterNetworkCallback(networkCallback);
            networkCallback = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
