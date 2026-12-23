package mx.valfit.app;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Looper;
import android.webkit.*;
import android.webkit.WebChromeClient.FileChooserParams;
import java.io.*;
import java.util.List;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.*;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {24, 26, 34, 35})
public class MainTest {
    ActivityController<Main> c;
    Main m;
    Application app;
    NotificationManager nm;
    ShadowAlarmManager am;

    @Before
    public void up() {
        app = RuntimeEnvironment.getApplication();
        nm = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        am = shadowOf((AlarmManager) app.getSystemService(Context.ALARM_SERVICE));
        c = Robolectric.buildActivity(Main.class).setup();
        m = c.get();
    }

    static class Params extends FileChooserParams {
        final String t;

        Params(String t) {
            this.t = t;
        }

        public int getMode() {
            return 0;
        }

        public String[] getAcceptTypes() {
            return new String[] {t};
        }

        public boolean isCaptureEnabled() {
            return false;
        }

        public CharSequence getTitle() {
            return null;
        }

        public String getFilenameHint() {
            return null;
        }

        public Intent createIntent() {
            return new Intent();
        }
    }

    @Test
    public void abreConLosArchivosIncluidos() throws Exception {
        assertEquals(Main.HOME, shadowOf(m.web).getLastLoadedUrl());
        assertNotNull(shadowOf(m.web).getJavascriptInterface("ValfitAndroid"));
        assertTrue(m.web.getSettings().getDomStorageEnabled());
        for (String l : new String(Web.read(m.files.open("version.txt")), "UTF-8").split("\n")) {
            String[] p = l.trim().split("\\s+");
            if (p.length < 2) continue;
            WebResourceResponse r = m.serve(Uri.parse("https://" + Main.HOST + Main.ROOT + p[1]));
            assertEquals(p[1], 200, r.getStatusCode());
            assertEquals(p[1], p[0], Web.sha(Web.read(r.getData())));
        }
        assertEquals("text/html", m.serve(Uri.parse(Main.HOME)).getMimeType());
        assertEquals(404, m.serve(Uri.parse("https://" + Main.HOST + "/valfit/nada.js")).getStatusCode());
        assertNull(m.serve(Uri.parse("https://api.anthropic.com/v1/messages")));
    }

    @Test
    public void laAlarmaSuenaSoloFueraDeLaApp() {
        Main.Bridge b = m.new Bridge();
        b.notifyAt(1, "Se acabó el descanso", "Vamos con la siguiente serie.", System.currentTimeMillis() + 90000);
        ShadowAlarmManager.ScheduledAlarm a = am.peekNextScheduledAlarm();
        assertNotNull("alarma de reloj", a.getAlarmClockInfo());
        Intent i = shadowOf(a.operation).getSavedIntent();
        new Alarm().onReceive(app, i);
        assertEquals("con la app abierta no hay aviso doble", 0, shadowOf(nm).size());
        c.pause().stop();
        new Alarm().onReceive(app, i);
        Notification n = shadowOf(nm).getNotification(1);
        assertEquals("Se acabó el descanso", n.extras.getString(Notification.EXTRA_TITLE));
        if (android.os.Build.VERSION.SDK_INT >= 26) {
            NotificationChannel h = nm.getNotificationChannel(n.getChannelId());
            assertEquals(NotificationManager.IMPORTANCE_HIGH, h.getImportance());
            assertTrue(h.getSound().toString().startsWith("android.resource://mx.valfit.app/"));
        } else assertTrue(n.sound.toString().startsWith("android.resource://mx.valfit.app/"));
        c.start().resume();
        assertEquals("al volver se quita", 0, shadowOf(nm).size());
        b.notifyAt(1, "x", "y", System.currentTimeMillis() + 90000);
        b.cancel(1);
        assertNull(am.peekNextScheduledAlarm());
        b.notifyAt(1, "x", "y", System.currentTimeMillis() - 5);
        assertNull("no programa horas pasadas", am.peekNextScheduledAlarm());
    }

    @Test
    public void elResumenSemanalSobreviveAReiniciar() {
        m.new Bridge().notifyAt(7, "Tu semana en Valfit", "Ya está tu resumen.", System.currentTimeMillis() + 86400000L);
        assertNotNull(am.peekNextScheduledAlarm());
        ((AlarmManager) app.getSystemService(Context.ALARM_SERVICE)).cancel(am.peekNextScheduledAlarm().operation);
        assertNull(am.peekNextScheduledAlarm());
        new Boot().onReceive(app, new Intent(Intent.ACTION_BOOT_COMPLETED));
        Intent i = shadowOf(am.peekNextScheduledAlarm().operation).getSavedIntent();
        new Alarm().onReceive(app, i);
        assertEquals("Tu semana en Valfit", shadowOf(nm).getNotification(7).extras.getString(Notification.EXTRA_TITLE));
    }

    @Test
    @Config(sdk = 34)
    public void pideElPermisoDeNotificaciones() {
        m.new Bridge().askNotify();
        assertEquals("android.permission.POST_NOTIFICATIONS", shadowOf(m).getLastRequestedPermission().requestedPermissions[0]);
    }

    @Test
    public void fotoDesdeCamaraYGaleria() throws Exception {
        Uri[][] got = new Uri[1][];
        WebChromeClient w = shadowOf(m.web).getWebChromeClient();
        assertTrue(w.onShowFileChooser(m.web, v -> got[0] = v, new Params("image/*")));
        shadowOf(Looper.getMainLooper()).idle();
        AlertDialog d = ShadowAlertDialog.getLatestAlertDialog();
        shadowOf(d).clickOnItem(0);
        ShadowActivity.IntentForResult r = shadowOf(m).getNextStartedActivityForResult();
        assertEquals("android.media.action.IMAGE_CAPTURE", r.intent.getAction());
        FileOutputStream o = new FileOutputStream(Shot.file(m));
        o.write(7);
        o.close();
        shadowOf(m).receiveResult(r.intent, Activity.RESULT_OK, null);
        assertEquals(Shot.URI, got[0][0]);
        w.onShowFileChooser(m.web, v -> got[0] = v, new Params("image/*"));
        shadowOf(Looper.getMainLooper()).idle();
        ShadowAlertDialog.getLatestAlertDialog().cancel();
        shadowOf(Looper.getMainLooper()).idle();
        assertNull("cancelar libera el botón", got[0]);
        w.onShowFileChooser(m.web, v -> got[0] = v, new Params(".json"));
        r = shadowOf(m).getNextStartedActivityForResult();
        assertEquals(Intent.ACTION_GET_CONTENT, r.intent.getAction());
        shadowOf(m).receiveResult(r.intent, Activity.RESULT_OK, new Intent().setData(Uri.parse("content://x/copia.json")));
        assertEquals("content://x/copia.json", got[0][0].toString());
    }

    @Test
    public void guardaLaCopia() throws Exception {
        m.new Bridge().saveFile("valfit.json", "{\"a\":\"ñ\"}");
        shadowOf(Looper.getMainLooper()).idle();
        ShadowActivity.IntentForResult r = shadowOf(m).getNextStartedActivityForResult();
        assertEquals("valfit.json", r.intent.getStringExtra(Intent.EXTRA_TITLE));
        Uri u = Uri.parse("content://x/valfit.json");
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        shadowOf(app.getContentResolver()).registerOutputStream(u, o);
        shadowOf(m).receiveResult(r.intent, Activity.RESULT_OK, new Intent().setData(u));
        assertEquals("{\"a\":\"ñ\"}", o.toString("UTF-8"));
    }

    @Test
    public void enlacesDeEstudiosAbrenElNavegador() {
        WebViewClient w = shadowOf(m.web).getWebViewClient();
        assertTrue(w.shouldOverrideUrlLoading(m.web, new Req("https://pubmed.ncbi.nlm.nih.gov/1/")));
        assertEquals(Intent.ACTION_VIEW, shadowOf(m).getNextStartedActivity().getAction());
        assertFalse(w.shouldOverrideUrlLoading(m.web, new Req(Main.HOME)));
        assertTrue(w.shouldOverrideUrlLoading(m.web, new Req("intent://x")));
        assertNull(shadowOf(m).getNextStartedActivity());
    }

    static class Req implements WebResourceRequest {
        final Uri u;

        Req(String u) {
            this.u = Uri.parse(u);
        }

        public Uri getUrl() {
            return u;
        }

        public boolean isForMainFrame() {
            return true;
        }

        public boolean isRedirect() {
            return false;
        }

        public boolean hasGesture() {
            return true;
        }

        public String getMethod() {
            return "GET";
        }

        public java.util.Map<String, String> getRequestHeaders() {
            return null;
        }
    }

    @Test
    @Config(sdk = {26, 34, 35})
    public void siAndroidCierraLaPaginaVuelveAAbrir() {
        WebView v = m.web;
        assertTrue(shadowOf(v).getWebViewClient().onRenderProcessGone(v, null));
        assertNotSame(v, m.web);
        assertEquals(Main.HOME, shadowOf(m.web).getLastLoadedUrl());
    }

    @Test
    @Config(sdk = 34, qualifiers = "night")
    public void temaOscuro() {
        assertEquals(0xff041a15, m.getWindow().getNavigationBarColor());
    }
}
