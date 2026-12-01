package fr.ouiouibaguette.vroomvroom;

import android.content.SharedPreferences;

import androidx.appcompat.app.AppCompatDelegate;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Aligne le mode nuit ANDROID (donc les fenetres natives : selecteur de date,
 * dialogues systeme, fond de fenetre, splash) sur le theme choice dans L'APP.
 *
 * Sans ça, un selecteur de date <input type="date"> s'ouvre en panneau blanc
 * dans une app sombre : le WebView ne peut pas themed ces fenetres natives.
 *
 * Le choix est persiste en SharedPreferences pour etre applique AVANT le premier
 * dessin de l'activite (voir MainActivity) : aucun clignotement au lancement.
 * Une recreation de l'activite n'a lieu que quand l'utilisateur change de theme
 * (bouton accessible uniquement quand aucun dialogue n'est ouvert : aucune saisie
 * n'est perdue).
 */
@CapacitorPlugin(name = "AppTheme")
public class AppThemePlugin extends Plugin {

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
            // Les methodes de plugin Capacitor tournent sur un thread de service :
            // changer le mode nuit (et donc reconfigurer l'activite) depuis ce thread
            // fait planter le WebView (CalledFromWrongThreadException). Passage par l'UI.
            getActivity().runOnUiThread(() -> AppCompatDelegate.setDefaultNightMode(target));
        }
        call.resolve();
    }
}
