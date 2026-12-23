package mx.valfit.app;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.StringReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Archivos de la app. Trae una versión incluida en el APK y, cuando hay una más nueva publicada,
 * la descarga, comprueba cada archivo y la usa en la siguiente apertura. Los datos de la persona
 * viven en el almacenamiento del WebView y aquí nunca se tocan.
 */
class Web {
    interface Source {
        InputStream open(String name) throws IOException;
    }

    static final String LIST = "version.txt";
    private final File dir;
    private final Source bundled;
    private final String base;
    private long active;

    Web(File dir, Source bundled, String base) {
        this.dir = dir;
        this.bundled = bundled;
        this.base = base;
    }

    /** Elige qué versión abrir. Si una descargada no logró arrancar dos veces, vuelve a la incluida. */
    synchronized long pick() {
        long own = 0, cur = num(text(new File(dir, "cur")));
        try {
            own = version(read(bundled.open(LIST)));
        } catch (IOException e) {
            // sin lista incluida se usa igualmente lo del APK
        }
        active = 0;
        if (cur > own && new File(dir, "v" + cur).isDirectory()) {
            long tries = num(text(new File(dir, "try")));
            if (tries < 2) {
                write(new File(dir, "try"), String.valueOf(tries + 1));
                active = cur;
                return active;
            }
            write(new File(dir, "bad"), String.valueOf(cur));
        }
        for (File f : list(dir)) if (f.getName().startsWith("v")) wipe(f);
        new File(dir, "cur").delete();
        new File(dir, "try").delete();
        return 0;
    }

    /** La app avisa que abrió bien. */
    void ok() {
        new File(dir, "try").delete();
    }

    InputStream open(String name) throws IOException {
        if (name.isEmpty()) name = "index.html";
        if (name.contains("..")) throw new IOException("ruta");
        if (active > 0) {
            File f = new File(new File(dir, "v" + active), name);
            if (f.isFile()) return new FileInputStream(f);
        }
        return bundled.open(name);
    }

    /** Busca una versión nueva. Devuelve su número si quedó lista para la siguiente apertura. */
    synchronized long update() throws Exception {
        byte[] raw = fetch(base + LIST);
        long v = version(raw), own = 0;
        try {
            own = version(read(bundled.open(LIST)));
        } catch (IOException e) {
            // sigue con cero
        }
        long cur = Math.max(own, num(text(new File(dir, "cur"))));
        if (v <= cur || v == num(text(new File(dir, "bad")))) return 0;
        Map<String, String> files = files(raw);
        if (!files.containsKey("index.html") || !files.containsKey("app.js")) return 0;
        File tmp = new File(dir, "tmp"), out = new File(dir, "v" + v);
        wipe(tmp);
        wipe(out);
        if (!tmp.mkdirs()) throw new IOException("carpeta");
        for (Map.Entry<String, String> e : files.entrySet()) {
            byte[] b = null;
            try {
                b = read(open(e.getKey()));
            } catch (IOException x) {
                // archivo nuevo en esta versión
            }
            if (b == null || !sha(b).equals(e.getValue())) b = fetch(base + e.getKey());
            if (!sha(b).equals(e.getValue())) {
                wipe(tmp);
                throw new IOException("no coincide " + e.getKey());
            }
            FileOutputStream o = new FileOutputStream(new File(tmp, e.getKey()));
            o.write(b);
            o.getFD().sync();
            o.close();
        }
        if (!tmp.renameTo(out)) throw new IOException("mover");
        new File(dir, "try").delete();
        write(new File(dir, "cur"), String.valueOf(v));
        for (File f : list(dir)) {
            String n = f.getName();
            if (n.startsWith("v") && !n.equals("v" + v) && !n.equals("v" + active)) wipe(f);
        }
        return v;
    }

    static long version(byte[] raw) throws IOException {
        String l = new BufferedReader(new StringReader(new String(raw, "UTF-8"))).readLine();
        return num(l);
    }

    static Map<String, String> files(byte[] raw) throws IOException {
        Map<String, String> m = new LinkedHashMap<String, String>();
        BufferedReader r = new BufferedReader(new StringReader(new String(raw, "UTF-8")));
        r.readLine();
        for (String l = r.readLine(); l != null; l = r.readLine()) {
            String[] p = l.trim().split("\\s+");
            if (p.length == 2 && p[0].matches("[0-9a-f]{64}") && p[1].matches("[A-Za-z0-9_-][A-Za-z0-9._-]*")) m.put(p[1], p[0]);
        }
        return m;
    }

    private static byte[] fetch(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        c.setRequestProperty("Cache-Control", "no-cache");
        try {
            if (c.getResponseCode() != 200) throw new IOException("respuesta " + c.getResponseCode());
            return read(c.getInputStream());
        } finally {
            c.disconnect();
        }
    }

    static byte[] read(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n = in.read(b); n > 0; n = in.read(b)) o.write(b, 0, n);
            return o.toByteArray();
        } finally {
            in.close();
        }
    }

    static String sha(byte[] b) throws IOException {
        try {
            StringBuilder s = new StringBuilder();
            for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IOException(e);
        }
    }

    private static String text(File f) {
        try {
            return new String(read(new FileInputStream(f)), "UTF-8");
        } catch (IOException e) {
            return "";
        }
    }

    private static void write(File f, String s) {
        try {
            f.getParentFile().mkdirs();
            FileOutputStream o = new FileOutputStream(f);
            o.write(s.getBytes("UTF-8"));
            o.getFD().sync();
            o.close();
        } catch (IOException e) {
            // sin espacio: se queda la versión que ya funcionaba
        }
    }

    private static long num(String s) {
        try {
            return Long.parseLong(s.trim());
        } catch (Exception e) {
            return 0;
        }
    }

    private static File[] list(File d) {
        File[] l = d.listFiles();
        return l == null ? new File[0] : l;
    }

    private static void wipe(File f) {
        for (File x : list(f)) wipe(x);
        f.delete();
    }
}
