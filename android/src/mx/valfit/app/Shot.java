package mx.valfit.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Presta a la cámara un único archivo temporal para la foto de la comida. */
public class Shot extends ContentProvider {
    static final Uri URI = Uri.parse("content://mx.valfit.app.shot/comida.jpg");

    static File file(Context c) {
        return new File(c.getCacheDir(), "comida.jpg");
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (!URI.equals(u)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.parseMode(mode));
    }

    @Override
    public String getType(Uri u) {
        return "image/jpeg";
    }

    @Override
    public Cursor query(Uri u, String[] cols, String s, String[] a, String o) {
        if (cols == null) cols = new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols, 1);
        Object[] r = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) r[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? "comida.jpg" : OpenableColumns.SIZE.equals(cols[i]) ? (Object) file(getContext()).length() : null;
        c.addRow(r);
        return c;
    }

    @Override
    public Uri insert(Uri u, ContentValues v) {
        return null;
    }

    @Override
    public int delete(Uri u, String s, String[] a) {
        return 0;
    }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) {
        return 0;
    }
}
