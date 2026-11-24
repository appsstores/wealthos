package com.appsstores.wealthos;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/**
 * Android Home Screen Widget for WealthOS: displays Total Net Worth,
 * Safe-to-Spend Today, and a 1-tap "+ Quick Log" button.
 */
public class WealthOSWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "wealthos_widget_prefs";
    private static final String KEY_NET_WORTH = "net_worth";
    private static final String KEY_SAFE_TODAY = "safe_today";

    public static void updateAllWidgets(Context context, String netWorth, String safeToday) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        prefs.edit()
                .putString(KEY_NET_WORTH, netWorth)
                .putString(KEY_SAFE_TODAY, safeToday)
                .apply();

        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, WealthOSWidgetProvider.class));
        for (int id : ids) {
            updateOne(context, manager, id);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateOne(context, appWidgetManager, appWidgetId);
        }
    }

    private static void updateOne(Context context, AppWidgetManager manager, int widgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String netWorth = prefs.getString(KEY_NET_WORTH, "RM 0.00");
        String safeToday = prefs.getString(KEY_SAFE_TODAY, "RM 0.00/day");

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_wealthos);
        views.setTextViewText(R.id.tv_widget_net_worth, netWorth);
        views.setTextViewText(R.id.tv_widget_safe_today, "Safe today: " + safeToday);

        // Tap card to open dashboard
        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(
                context,
                1001,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        // Tap "+ Quick Log" to launch directly into Quick-Add modal
        Intent quickIntent = new Intent(context, MainActivity.class);
        quickIntent.putExtra("quickadd", true);
        quickIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent quickPending = PendingIntent.getActivity(
                context,
                1002,
                quickIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.btn_widget_quick_add, quickPending);

        manager.updateAppWidget(widgetId, views);
    }
}
