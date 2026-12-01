package fr.ouiouibaguette.vroomvroom;

import android.content.SharedPreferences;

import androidx.appcompat.app.AppCompatDelegate;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Aligne le mode nuit ANDROID (donc les fenetres natives : dialogues systeme,
 * fond de fenetre, splash) sur le theme choisi dans L'APP.
 *
 * Sans ça, un controle delegue a Android s'ouvre en panneau clair dans une app
 * sombre : le WebView ne peut pas themed ces fenetres. Le choix est persiste en
 * SharedPreferences pour etre applique AVANT le premier dessin de l'activite
 * (voir MainActivity) : aucun clignotement au lancement.
 *
 * Les methodes de plugin tournent sur un thread de service : tout ce qui touche
 * l'UI passe par runOnUiThread (sinon CalledFromWrongThreadException).
 */
@CapacitorPlugin(name = "NativeUi")
public class NativeUiPlugin extends Plugin {

    static final String PREFS = "vv-theme";
    static final String KEY = "mode";

    static int nightMode(String mode) {
        if ("dark".equals(mode)) return AppCompatDelegate.MODE_NIGHT_YES;
        if ("light".equals(mode)) return AppCompatDelegate.MODE_NIGHT_NO;
        return AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
    }

    @PluginMethod
    public void setMode(PluginCall call) {
        String mode = call.getString("mode");
        if (mode == null) {
            call.reject("mode manquant (dark | light | system)");
            return;
        }
        SharedPreferences prefs = bridge.getContext().getSharedPreferences(PREFS, 0);
        prefs.edit().putString(KEY, mode).apply();

        int target = nightMode(mode);
        if (AppCompatDelegate.getDefaultNightMode() != target) {
            getActivity().runOnUiThread(() -> AppCompatDelegate.setDefaultNightMode(target));
        }
        call.resolve();
    }
}
