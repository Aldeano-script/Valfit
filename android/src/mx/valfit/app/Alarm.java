package mx.valfit.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

/** Avisos del cronómetro (1) y del resumen semanal (7), aunque la app esté cerrada. */
public class Alarm extends BroadcastReceiver {
    static final int TIMER = 1;
    private static final long[] BUZZ = {0, 260, 120, 260, 120, 420};

    static void set(Context c, int id, String title, String body, long at) {
        if (at <= System.currentTimeMillis()) return;
        if (id != TIMER) prefs(c).edit().putString("a" + id, at + "\n" + title + "\n" + body).apply();
        AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = pending(c, id, title, body);
        if (id == TIMER) {
            try {
                // la alarma de reloj es la única que Android no retrasa con la pantalla apagada
                m.setAlarmClock(new AlarmManager.AlarmClockInfo(at, open(c)), p);
                return;
            } catch (SecurityException e) {
                // sin permiso de alarma exacta: se avisa lo más cerca posible
            }
        }
        m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
    }

    static void off(Context c, int id) {
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(pending(c, id, "", ""));
        manager(c).cancel(id);
        if (id != TIMER) prefs(c).edit().remove("a" + id).apply();
    }

    /** Vuelve a programar lo pendiente después de reiniciar el teléfono. */
    static void again(Context c) {
        for (Object v : prefs(c).getAll().entrySet()) {
            java.util.Map.Entry<?, ?> e = (java.util.Map.Entry<?, ?>) v;
            String[] p = String.valueOf(e.getValue()).split("\n", 3);
            try {
                if (p.length == 3) set(c, Integer.parseInt(String.valueOf(e.getKey()).substring(1)), p[1], p[2], Long.parseLong(p[0]));
            } catch (NumberFormatException x) {
                // registro ajeno: se ignora
            }
        }
    }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("avisos", Context.MODE_PRIVATE);
    }

    static NotificationManager manager(Context c) {
        return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private static PendingIntent pending(Context c, int id, String title, String body) {
        Intent i = new Intent(c, Alarm.class).putExtra("id", id).putExtra("title", title).putExtra("body", body);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent open(Context c) {
        return PendingIntent.getActivity(c, 0, new Intent(c, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onReceive(Context c, Intent in) {
        int id = in.getIntExtra("id", 0);
        boolean timer = id == TIMER;
        if (!timer) prefs(c).edit().remove("a" + id).apply();
        if (timer && Main.visible) return; // con la app abierta suena la alarma de la propia pantalla
        String title = in.getStringExtra("title"), body = in.getStringExtra("body");
        Uri sound = Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.alarma);
        AudioAttributes audio = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel h = new NotificationChannel(timer ? "cronometro" : "semana", timer ? "Cronómetro" : "Resumen semanal", timer ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_DEFAULT);
            if (timer) {
                h.setSound(sound, audio);
                h.enableVibration(true);
                h.setVibrationPattern(BUZZ);
            }
            manager(c).createNotificationChannel(h);
            b = new Notification.Builder(c, h.getId());
        } else {
            b = new Notification.Builder(c).setPriority(timer ? Notification.PRIORITY_HIGH : Notification.PRIORITY_DEFAULT);
            if (timer) b.setSound(sound, audio).setVibrate(BUZZ);
        }
        b.setSmallIcon(R.drawable.ic_aviso).setColor(0xff0a8f62).setContentTitle(title).setContentText(body).setAutoCancel(true).setContentIntent(open(c));
        if (timer) b.setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC);
        try {
            manager(c).notify(id, b.build());
        } catch (SecurityException e) {
            // la persona no dio permiso de notificaciones
        }
    }
}
