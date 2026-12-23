package mx.valfit.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Collections;

public class Main extends Activity {
    /** Origen fijo: de él dependen los datos guardados, así que no debe cambiar nunca. */
    static final String HOST = "appassets.androidplatform.net", ROOT = "/valfit/", HOME = "https://" + HOST + ROOT + "index.html";
    static final String SITE = "https://aldeano-script.github.io/Valfit/";
    private static final int PICK = 1, SHOOT = 2, SAVE = 3, ASK = 4;
    static volatile boolean visible;
    WebView web;
    Web files;
    private ValueCallback<Uri[]> pending;
    private String saving;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        if (!night && Build.VERSION.SDK_INT >= 26) {
            getWindow().setNavigationBarColor(0xffffffff);
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
        if (b != null) saving = b.getString("saving");
        files = new Web(new File(getFilesDir(), "web"), new Web.Source() {
            @Override
            public InputStream open(String name) throws IOException {
                return getAssets().open("web/" + name);
            }
        }, SITE);
        files.pick();
        start();
        if (b == null) new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    files.update();
                } catch (Exception e) {
                    // sin internet o descarga incompleta: se queda la versión actual
                }
            }
        }, "version").start();
    }

    private void start() {
        web = new WebView(this);
        web.setBackgroundColor(getResources().getColor(R.color.verde));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "ValfitAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        setContentView(web);
        web.loadUrl(HOME);
    }

    @Override
    protected void onStart() {
        super.onStart();
        visible = true;
        Alarm.manager(this).cancel(Alarm.TIMER);
        web.resumeTimers();
        web.onResume();
    }

    @Override
    protected void onStop() {
        visible = false;
        web.onPause();
        web.pauseTimers(); // en segundo plano avisa la alarma de Android, no la página
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        if (saving != null && saving.length() < 200000) b.putString("saving", saving);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.vfBack?window.vfBack():0", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"1".equals(v)) moveTaskToBack(true);
            }
        });
    }

    static String mime(String n) {
        String e = n.substring(n.lastIndexOf('.') + 1);
        if (e.equals("html")) return "text/html";
        if (e.equals("js")) return "text/javascript";
        if (e.equals("webp") || e.equals("png")) return "image/" + e;
        if (e.equals("jpg")) return "image/jpeg";
        if (e.equals("webmanifest")) return "application/manifest+json";
        return "text/plain";
    }

    WebResourceResponse serve(Uri u) {
        if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath() == null ? "" : u.getPath();
        if (p.startsWith(ROOT)) try {
            String n = p.substring(ROOT.length());
            if (n.isEmpty()) n = "index.html";
            String m = mime(n);
            return new WebResourceResponse(m, m.startsWith("image/") ? null : "UTF-8", 200, "OK", Collections.singletonMap("Cache-Control", "no-store"), files.open(n));
        } catch (IOException e) {
            // cae al 404
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "No existe", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private void view(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException e) {
            toast("No hay una app para abrir ese enlace");
        }
    }

    private void toast(String t) {
        Toast.makeText(this, t, Toast.LENGTH_LONG).show();
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return serve(r.getUrl());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) view(u);
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Android cerró la página por memoria: se vuelve a abrir con lo guardado
            ((android.view.ViewGroup) v.getParent()).removeView(v);
            v.destroy();
            start();
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            answer(null);
            pending = cb;
            boolean image = false;
            for (String t : p.getAcceptTypes()) image |= t.startsWith("image/");
            if (!image) {
                pick("*/*");
                return true;
            }
            new AlertDialog.Builder(Main.this).setItems(new String[] {"Tomar foto", "Elegir de la galería"}, new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface d, int i) {
                    if (i == 0) shoot();
                    else pick("image/*");
                }
            }).setOnCancelListener(new DialogInterface.OnCancelListener() {
                @Override
                public void onCancel(DialogInterface d) {
                    answer(null);
                }
            }).show();
            return true;
        }
    }

    private void pick(String type) {
        launch(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type), PICK);
    }

    private void shoot() {
        Shot.file(this).delete();
        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, Shot.URI).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri("", Shot.URI));
        launch(i, SHOOT);
    }

    private void launch(Intent i, int code) {
        try {
            startActivityForResult(i, code);
        } catch (ActivityNotFoundException | SecurityException e) {
            answer(null);
            toast("No encontré una app para eso");
        }
    }

    private void answer(Uri u) {
        if (pending != null) pending.onReceiveValue(u == null ? null : new Uri[] {u});
        pending = null;
    }

    @Override
    protected void onActivityResult(int code, int result, Intent d) {
        Uri u = result == RESULT_OK && d != null ? d.getData() : null;
        if (code == PICK) answer(u);
        else if (code == SHOOT) answer(result == RESULT_OK && Shot.file(this).length() > 0 ? Shot.URI : null);
        else if (code == SAVE && u != null && saving != null) {
            try {
                OutputStream o = getContentResolver().openOutputStream(u);
                o.write(saving.getBytes("UTF-8"));
                o.close();
                toast("Copia guardada");
            } catch (Exception e) {
                toast("No se pudo guardar la copia");
            }
            saving = null;
        }
    }

    /** Lo que la página puede pedirle al teléfono. */
    class Bridge {
        @JavascriptInterface
        public void notifyAt(int id, String title, String body, double at) {
            Alarm.set(Main.this, id, title, body, (long) at);
        }

        @JavascriptInterface
        public void cancel(int id) {
            Alarm.off(Main.this, id);
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            ((Vibrator) getSystemService(Context.VIBRATOR_SERVICE)).vibrate(Math.max(1, Math.min(ms, 3000)));
        }

        @JavascriptInterface
        public void askNotify() {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, ASK);
        }

        @JavascriptInterface
        public void ready() {
            files.ok();
        }

        @JavascriptInterface
        public void awake(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Valfit", text));
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null));
                }
            });
        }

        @JavascriptInterface
        public void saveFile(final String name, final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    saving = text;
                    launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
                }
            });
        }
    }
}
