import java.io.OutputStream;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.jar.JarFile;
import java.util.Objects;

// Read each entry to trigger JAR verification, then check the signing certificate.
class VerifyBundle {
    public static void main(String[] args) throws Exception {
        try (var jar = new JarFile(args[0], true)) {
            for (String path : new String[]{"BundleConfig.pb", "base/manifest/AndroidManifest.xml",
                    "base/dex/classes.dex", "base/assets/public/terracity/medals.webp"}) {
                Objects.requireNonNull(jar.getEntry(path), path);
            }
            var entries = jar.entries();
            while (entries.hasMoreElements()) {
                var entry = entries.nextElement();
                if (entry.isDirectory() || entry.getName().startsWith("META-INF/")) continue;
                try (var input = jar.getInputStream(entry)) {
                    input.transferTo(OutputStream.nullOutputStream());
                }
                var signers = entry.getCodeSigners();
                if (signers == null || signers.length != 1) throw new SecurityException(entry.getName());
                var cert = signers[0].getSignerCertPath().getCertificates().get(0);
                var hash = MessageDigest.getInstance("SHA-256").digest(cert.getEncoded());
                if (!HexFormat.of().formatHex(hash).equals(args[1])) throw new SecurityException(entry.getName());
            }
            System.out.println("AAB verified " + args[1]);
        }
    }
}
