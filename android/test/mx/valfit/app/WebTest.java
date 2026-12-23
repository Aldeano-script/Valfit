package mx.valfit.app;

import static org.junit.Assert.*;

import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.util.*;
import org.junit.*;

public class WebTest {
    final Map<String, String> apk = new LinkedHashMap<>(), site = new LinkedHashMap<>();
    final List<String> asked = new ArrayList<>();
    HttpServer s;
    File dir;

    static String list(long v, Map<String, String> m) throws IOException {
        StringBuilder b = new StringBuilder(v + "\n");
        for (String k : m.keySet()) if (!k.equals("version.txt")) b.append(Web.sha(m.get(k).getBytes("UTF-8"))).append("  ").append(k).append("\n");
        return b.toString();
    }

    Web web() {
        return new Web(dir, n -> {
            if (!apk.containsKey(n)) throw new FileNotFoundException(n);
            return new ByteArrayInputStream(apk.get(n).getBytes("UTF-8"));
        }, "http://127.0.0.1:" + s.getAddress().getPort() + "/");
    }

    String get(Web w, String n) throws IOException {
        return new String(Web.read(w.open(n)), "UTF-8");
    }

    @Before
    public void up() throws Exception {
        dir = new File(Files.createTempDirectory("web").toFile(), "web");
        s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.createContext("/", x -> {
            String n = x.getRequestURI().getPath().substring(1);
            asked.add(n);
            byte[] b = site.containsKey(n) ? site.get(n).getBytes("UTF-8") : new byte[0];
            x.sendResponseHeaders(site.containsKey(n) ? 200 : 404, b.length == 0 ? -1 : b.length);
            if (b.length > 0) x.getResponseBody().write(b);
            x.close();
        });
        s.start();
        apk.put("index.html", "a1");
        apk.put("app.js", "b1");
        apk.put("three.min.js", "igual");
        apk.put("version.txt", list(10, apk));
        site.putAll(apk);
    }

    @After
    public void down() {
        s.stop(0);
    }

    void publish(long v, String app) throws IOException {
        site.put("app.js", app);
        site.put("ui2.js", "nuevo");
        site.put("version.txt", list(v, site));
    }

    @Test
    public void actualizaYUsaLaNuevaEnLaSiguienteApertura() throws Exception {
        Web w = web();
        assertEquals(0, w.pick());
        assertEquals(0, w.update());
        publish(11, "b2");
        asked.clear();
        assertEquals(11, w.update());
        assertEquals(Arrays.asList("version.txt", "app.js", "ui2.js"), asked);
        assertEquals("b1", get(w, "app.js"));
        w = web();
        assertEquals(11, w.pick());
        w.ok();
        assertEquals("b2", get(w, "app.js"));
        assertEquals("igual", get(w, "three.min.js"));
        assertEquals("nuevo", get(w, "ui2.js"));
        assertEquals(0, w.update());
        publish(12, "b3");
        assertEquals(12, w.update());
        assertEquals("b2", get(w, "app.js"));
        w = web();
        assertEquals(12, w.pick());
        assertEquals("b3", get(w, "app.js"));
    }

    @Test
    public void siLaNuevaNoArrancaVuelveALaIncluida() throws Exception {
        Web w = web();
        w.pick();
        publish(11, "roto");
        w.update();
        assertEquals(11, web().pick());
        assertEquals(11, web().pick());
        w = web();
        assertEquals(0, w.pick());
        assertEquals("b1", get(w, "app.js"));
        assertEquals("no repite la versión mala", 0, w.update());
        publish(12, "bien");
        assertEquals(12, w.update());
        assertEquals(12, web().pick());
    }

    @Test
    public void descargaDañadaNoCambiaNada() throws Exception {
        Web w = web();
        w.pick();
        publish(11, "b2");
        site.put("app.js", "alterado");
        try {
            w.update();
            fail();
        } catch (IOException e) {
            assertEquals(0, web().pick());
        }
    }

    @Test
    public void unApkMasNuevoGana() throws Exception {
        Web w = web();
        w.pick();
        publish(11, "b2");
        w.update();
        apk.put("app.js", "b9");
        apk.put("version.txt", list(20, apk));
        w = web();
        assertEquals(0, w.pick());
        assertEquals("b9", get(w, "app.js"));
    }

    @Test
    public void rutasRarasSeIgnoran() throws Exception {
        assertTrue(Web.files(("5\n" + Web.sha(new byte[0]) + "  ../../x\n").getBytes("UTF-8")).isEmpty());
        try {
            web().open("../cur");
            fail();
        } catch (IOException e) {
            assertEquals("ruta", e.getMessage());
        }
    }
}
