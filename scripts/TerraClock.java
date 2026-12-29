package com.terracity.idle;

import android.os.SystemClock;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "TerraClock")
public class TerraClock extends Plugin {
    @PluginMethod
    public void sample(PluginCall call) {
        try {
            JSObject result = new JSObject();
            result.put("boot", Settings.Global.getInt(getContext().getContentResolver(), Settings.Global.BOOT_COUNT, -1));
            result.put("uptime", SystemClock.elapsedRealtime());
            result.put("wall", System.currentTimeMillis());
            call.resolve(result);
        } catch (RuntimeException e) {
            call.reject("Horloge Android indisponible", e);
        }
    }
}
