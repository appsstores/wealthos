package com.appsstores.wealthos;

import android.app.Activity;
import android.content.Context;
import androidx.annotation.NonNull;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.util.Collections;
import java.util.List;

/**
 * Real Google Play Billing Library v7 integration for WealthOS Pro one-time
 * non-consumable lifetime unlock (SKU: wealthos_pro_lifetime).
 */
public class WealthOSBillingManager implements PurchasesUpdatedListener {
    public static final String SKU_PRO_LIFETIME = "wealthos_pro_lifetime";

    public interface BillingCallback {
        void onResult(boolean ok, boolean restored, String message);
    }

    private final BillingClient billingClient;
    private BillingCallback pendingPurchaseCallback;

    public WealthOSBillingManager(Context context) {
        this.billingClient = BillingClient.newBuilder(context.getApplicationContext())
                .setListener(this)
                .enablePendingPurchases(
                        com.android.billingclient.api.PendingPurchasesParams.newBuilder()
                                .enableOneTimeProducts()
                                .build()
                )
                .build();
    }

    private void ensureConnected(Runnable onReady, BillingCallback onFail) {
        if (billingClient.isReady()) {
            onReady.run();
            return;
        }
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    onReady.run();
                } else {
                    onFail.onResult(false, false, "Google Play Billing unavailable: " + result.getDebugMessage());
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                // Reconnects automatically on next call.
            }
        });
    }

    public void purchaseLifetime(Activity activity, BillingCallback callback) {
        ensureConnected(() -> {
            QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(SKU_PRO_LIFETIME)
                    .setProductType(BillingClient.ProductType.INAPP)
                    .build();

            QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                    .setProductList(Collections.singletonList(product))
                    .build();

            billingClient.queryProductDetailsAsync(params, (billingResult, productDetailsList) -> {
                if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK
                        || productDetailsList == null
                        || productDetailsList.isEmpty()) {
                    callback.onResult(
                            false,
                            false,
                            "Product '" + SKU_PRO_LIFETIME + "' not found in Google Play Console yet."
                    );
                    return;
                }

                ProductDetails details = productDetailsList.get(0);
                BillingFlowParams.ProductDetailsParams pdParams =
                        BillingFlowParams.ProductDetailsParams.newBuilder()
                                .setProductDetails(details)
                                .build();

                BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                        .setProductDetailsParamsList(Collections.singletonList(pdParams))
                        .build();

                pendingPurchaseCallback = callback;
                activity.runOnUiThread(() -> {
                    BillingResult launchResult = billingClient.launchBillingFlow(activity, flowParams);
                    if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        BillingCallback cb = pendingPurchaseCallback;
                        pendingPurchaseCallback = null;
                        if (cb != null) {
                            cb.onResult(false, false, "Could not open Google Play checkout.");
                        }
                    }
                });
            });
        }, callback);
    }

    public void restorePurchases(BillingCallback callback) {
        ensureConnected(() -> {
            QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                    .setProductType(BillingClient.ProductType.INAPP)
                    .build();

            billingClient.queryPurchasesAsync(params, (billingResult, purchases) -> {
                if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    callback.onResult(false, false, "Could not query Google Play purchases.");
                    return;
                }
                for (Purchase purchase : purchases) {
                    if (purchase.getProducts().contains(SKU_PRO_LIFETIME)
                            && purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                        acknowledgeIfNeeded(purchase, () ->
                                callback.onResult(true, true, "WealthOS Pro Lifetime restored."));
                        return;
                    }
                }
                callback.onResult(true, false, "No previous Pro Lifetime purchase found on this Google account.");
            });
        }, callback);
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, List<Purchase> purchases) {
        BillingCallback cb = pendingPurchaseCallback;
        pendingPurchaseCallback = null;
        if (cb == null) return;

        int code = billingResult.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase p : purchases) {
                if (p.getProducts().contains(SKU_PRO_LIFETIME)
                        && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    acknowledgeIfNeeded(p, () ->
                            cb.onResult(true, false, "WealthOS Pro Lifetime unlocked!"));
                    return;
                }
            }
            cb.onResult(false, false, "Purchase is pending confirmation in Google Play.");
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            cb.onResult(false, false, "Purchase cancelled.");
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            cb.onResult(true, true, "You already own WealthOS Pro Lifetime.");
        } else {
            cb.onResult(false, false, "Billing error: " + billingResult.getDebugMessage());
        }
    }

    private void acknowledgeIfNeeded(Purchase purchase, Runnable onDone) {
        if (purchase.isAcknowledged()) {
            onDone.run();
            return;
        }
        AcknowledgePurchaseParams ackParams = AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(purchase.getPurchaseToken())
                .build();
        billingClient.acknowledgePurchase(ackParams, result -> onDone.run());
    }

    public void destroy() {
        if (billingClient.isReady()) {
            billingClient.endConnection();
        }
    }
}
