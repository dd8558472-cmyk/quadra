package com.quadra.campus;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONArray;
import org.json.JSONObject;

public class NotifForegroundService extends Service {
    private static final String BG_CHANNEL = "quadra_bg_sync";
    private static final String ALERT_CHANNEL = "quadra_alerts";
    private static final int FG_ID = 2001;
    private volatile boolean running = false;

    public static void syncState(Context ctx) {
        try {
            SharedPreferences sp = ctx.getSharedPreferences("quadra_prefs", Context.MODE_PRIVATE);
            String token = sp.getString("token", "");
            boolean granted = Build.VERSION.SDK_INT < 33 ||
                ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            Intent i = new Intent(ctx, NotifForegroundService.class);
            if (token != null && !token.isEmpty() && granted) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(i);
                else ctx.startService(i);
            } else {
                ctx.stopService(i);
            }
        } catch (Throwable ignored) {
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            ensureChannels();
            Notification fg = new NotificationCompat.Builder(this, BG_CHANNEL)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("Quadra")
                .setContentText("Listening for new posts & alerts")
                .setPriority(NotificationCompat.PRIORITY_MIN)
                .setSilent(true)
                .setOngoing(true)
                .build();
            if (Build.VERSION.SDK_INT >= 34) {
                startForeground(FG_ID, fg, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            } else {
                startForeground(FG_ID, fg);
            }
            if (!running) {
                running = true;
                new Thread(this::loop).start();
            }
        } catch (Throwable t) {
            stopSelf();
        }
        return START_STICKY;
    }

    private void loop() {
        while (running) {
            try {
                SharedPreferences sp = getSharedPreferences("quadra_prefs", Context.MODE_PRIVATE);
                String token = sp.getString("token", "");
                if (token == null || token.isEmpty()) {
                    stopSelf();
                    break;
                }
                URL url = new URL("https://campusgram-production.up.railway.app/api/notifications");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setRequestProperty("Authorization", "Bearer " + token);
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(8000);
                if (conn.getResponseCode() == 200) {
                    BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) sb.append(line);
                    br.close();
                    JSONObject obj = new JSONObject(sb.toString());
                    JSONArray items = obj.optJSONArray("items");
                    if (items != null && items.length() > 0) {
                        JSONObject top = items.getJSONObject(0);
                        String id = top.optString("id", "");
                        boolean read = top.optBoolean("read", true);
                        String lastId = sp.getString("last_notif_id", "");
                        if (!read && !id.isEmpty() && !id.equals(lastId)) {
                            sp.edit().putString("last_notif_id", id).apply();
                            JSONObject actor = top.optJSONObject("actor");
                            String who = actor != null ? actor.optString("username", "Someone") : "Someone";
                            String type = top.optString("type", "");
                            String text = top.optString("text", "");
                            String body = "like".equals(type) ? who + " liked your post"
                                : "comment".equals(type) ? who + " commented: \"" + text + "\""
                                : "follow".equals(type) ? who + " started following you"
                                : "reel".equals(type) ? who + " posted a new reel"
                                : "post".equals(type) ? who + " shared a new post"
                                : "story".equals(type) ? who + " added to their story"
                                : "New activity on Quadra";
                            popAlert("Quadra", body);
                        }
                    }
                }
                conn.disconnect();
            } catch (Exception ignored) {
            }
            try { Thread.sleep(15000); } catch (InterruptedException e) { break; }
        }
    }

    private void ensureChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (nm.getNotificationChannel(BG_CHANNEL) == null) {
                NotificationChannel bg = new NotificationChannel(BG_CHANNEL, "Background Sync", NotificationManager.IMPORTANCE_MIN);
                bg.setShowBadge(false);
                nm.createNotificationChannel(bg);
            }
            if (nm.getNotificationChannel(ALERT_CHANNEL) == null) {
                nm.createNotificationChannel(new NotificationChannel(ALERT_CHANNEL, "Quadra Alerts", NotificationManager.IMPORTANCE_HIGH));
            }
        }
    }

    private void popAlert(String title, String body) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, ALERT_CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pi);
        nm.notify((int) (System.currentTimeMillis() % 100000), b.build());
    }

    @Override
    public void onDestroy() {
        running = false;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
