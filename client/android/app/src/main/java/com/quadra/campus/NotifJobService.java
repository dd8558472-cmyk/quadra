package com.quadra.campus;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONArray;
import org.json.JSONObject;

public class NotifJobService extends JobService {
    private static final String CHANNEL_ID = "quadra_alerts";
    private static final int JOB_ID = 1001;

    public static void scheduleNext(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences("quadra_prefs", Context.MODE_PRIVATE);
        String token = sp.getString("token", "");
        JobScheduler js = (JobScheduler) ctx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        if (token == null || token.isEmpty()) {
            js.cancel(JOB_ID);
            return;
        }
        JobInfo job = new JobInfo.Builder(JOB_ID, new ComponentName(ctx, NotifJobService.class))
            .setMinimumLatency(45000)
            .setOverrideDeadline(120000)
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .build();
        js.schedule(job);
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        new Thread(() -> {
            try {
                SharedPreferences sp = getSharedPreferences("quadra_prefs", Context.MODE_PRIVATE);
                String token = sp.getString("token", "");
                if (token == null || token.isEmpty()) {
                    jobFinished(params, false);
                    return;
                }
                if (Build.VERSION.SDK_INT >= 33 &&
                    ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    scheduleNext(this);
                    jobFinished(params, false);
                    return;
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
                            showNotification("Quadra", body);
                        }
                    }
                }
                conn.disconnect();
            } catch (Exception ignored) {
            } finally {
                scheduleNext(this);
                jobFinished(params, false);
            }
        }).start();
        return true;
    }

    private void showNotification(String title, String body) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(CHANNEL_ID) == null) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL_ID, "Quadra Alerts", NotificationManager.IMPORTANCE_HIGH));
        }
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pi);
        nm.notify((int) (System.currentTimeMillis() % 100000), b.build());
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }
}
