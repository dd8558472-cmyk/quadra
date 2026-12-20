package com.quadra.campus;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.LinkedHashMap;
import java.util.Map;

@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {
    private static final Map<String, String> ALIASES = new LinkedHashMap<>();
    static {
        ALIASES.put("default", "com.quadra.campus.AliasDefault");
        ALIASES.put("tom", "com.quadra.campus.AliasTom");
        ALIASES.put("jerry", "com.quadra.campus.AliasJerry");
        ALIASES.put("doraemon", "com.quadra.campus.AliasDoraemon");
        ALIASES.put("nobita", "com.quadra.campus.AliasNobita");
        ALIASES.put("shizuka", "com.quadra.campus.AliasShizuka");
        ALIASES.put("dekisugi", "com.quadra.campus.AliasDekisugi");
        ALIASES.put("gian", "com.quadra.campus.AliasGian");
        ALIASES.put("suneo", "com.quadra.campus.AliasSuneo");
        ALIASES.put("radium", "com.quadra.campus.AliasRadium");
        ALIASES.put("cyan", "com.quadra.campus.AliasCyan");
        ALIASES.put("violet", "com.quadra.campus.AliasViolet");
        ALIASES.put("amber", "com.quadra.campus.AliasAmber");
        ALIASES.put("rose", "com.quadra.campus.AliasRose");
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        String icon = call.getString("icon", "default");
        if (!ALIASES.containsKey(icon)) icon = "default";
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        for (Map.Entry<String, String> entry : ALIASES.entrySet()) {
            int state = entry.getKey().equals(icon)
                ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
            pm.setComponentEnabledSetting(
                new ComponentName(ctx, entry.getValue()),
                state,
                PackageManager.DONT_KILL_APP
            );
        }
        call.resolve();
    }
}
