using System;
using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.Player;
using MusicSim.World;
using UnityEngine;

namespace MusicSim.UI
{
    /// <summary>
    /// HUD + modal windows + pause/save menu + phone (bank, inventory, jobs). Uses IMGUI so the prototype
    /// works with zero scene setup; swap for uGUI/UI Toolkit later without touching the game logic.
    /// </summary>
    public class GameUI : MonoBehaviour
    {
        public static GameUI Instance { get; private set; }

        Action<Rect> window; string windowTitle; Vector2 scroll;
        bool phoneOpen, pauseOpen; int phoneTab;
        string amountText = "50";
        GUIStyle big, small;

        void Awake() { Instance = this; }

        public bool IsWindowOpen => window != null || phoneOpen || pauseOpen;

        /// <summary>Open a modal window. The delegate draws its content inside the given rect.</summary>
        public void OpenWindow(string title, Action<Rect> draw) { windowTitle = title; window = draw; scroll = Vector2.zero; Sync(); }
        public void CloseWindow() { window = null; Sync(); }
        void Sync() { ThirdPersonController.InputLocked = IsWindowOpen; if (GameClock.Instance) GameClock.Instance.Paused = pauseOpen; }

        void Update()
        {
            if (Input.GetKeyDown(KeyCode.Tab) && window == null && !pauseOpen) { phoneOpen = !phoneOpen; Sync(); }
            if (Input.GetKeyDown(KeyCode.P) && window == null && !phoneOpen) { pauseOpen = !pauseOpen; Sync(); }
            if (Input.GetKeyDown(KeyCode.Backspace)) { if (window != null) CloseWindow(); else if (phoneOpen) { phoneOpen = false; Sync(); } else if (pauseOpen) { pauseOpen = false; Sync(); } }
            Notifier.Prune();
        }

        void OnGUI()
        {
            if (big == null) { big = new GUIStyle(GUI.skin.label) { fontSize = 18, fontStyle = FontStyle.Bold }; small = new GUIStyle(GUI.skin.label) { fontSize = 12 }; }
            DrawHud();
            if (window != null) DrawWindow();
            else if (phoneOpen) DrawPhone();
            else if (pauseOpen) DrawPause();
        }

        // ---------------- HUD ----------------
        void DrawHud()
        {
            var eco = EconomyManager.Instance; var n = NeedsSystem.Instance; var c = GameClock.Instance; var job = JobManager.Instance;

            GUI.Box(new Rect(10, 10, 230, 150), "");
            GUI.Label(new Rect(18, 14, 220, 24), $"Day {c.Day}  {c.TimeString()}", big);
            GUI.Label(new Rect(18, 40, 220, 20), $"Cash €{eco.Cash:0.00}   Bank €{eco.Bank:0.00}", small);
            Bar(18, 62, "Hunger", n.hunger, false); Bar(18, 80, "Energy", n.energy, false); Bar(18, 98, "Hygiene", n.hygiene, false);
            Bar(18, 116, "Stress", n.stress, true); Bar(18, 134, "Mood", n.happiness, false);

            if (job.CurrentJob)
            {
                string s = job.OnShift ? $"ON SHIFT {job.TasksDone}/{job.CurrentJob.tasksPerShift}" : $"Job: {job.CurrentJob.title} @ {job.CurrentJob.shiftStartHour:00}:00";
                GUI.Box(new Rect(10, 166, 230, 24), s);
            }
            if (BillsManager.Instance.Overdue > 0)
                GUI.Box(new Rect(10, 194, 230, 24), $"OVERDUE BILLS €{BillsManager.Instance.Overdue:0.00}");

            var cur = PlayerInteractor.Instance ? PlayerInteractor.Instance.Current : null;
            if (cur && !IsWindowOpen)
            {
                var r = new Rect(Screen.width / 2f - 140, Screen.height * 0.72f, 280, 30);
                GUI.Box(r, $"[E] {cur.GetPrompt()}");
            }

            float y = Screen.height - 30 - Notifier.Messages.Count * 24;
            foreach (var m in Notifier.Messages) { GUI.Box(new Rect(10, y, 520, 22), m.text); y += 24; }

            GUI.Label(new Rect(Screen.width - 260, 10, 250, 40), "Tab: phone   P: menu   V: camera", small);
        }

        void DrawChoice(string label, string[] choices, ref string selected)
        {
            GUILayout.BeginHorizontal();
            GUILayout.Label(label, GUILayout.Width(90));
            int index = Array.IndexOf(choices, selected);
            if (index < 0) index = 0;
            index = GUILayout.Toolbar(index, choices, GUILayout.Width(300));
            selected = choices[index];
            GUILayout.EndHorizontal();
        }

        void Bar(float x, float y, string label, float value, bool invert)
        {
            GUI.Label(new Rect(x, y - 3, 60, 18), label, small);
            var rect = new Rect(x + 62, y + 2, 150, 10);
            GUI.Box(rect, "");
            float good = invert ? 1 - value / 100f : value / 100f;
            var old = GUI.color; GUI.color = Color.Lerp(Color.red, Color.green, good);
            GUI.DrawTexture(new Rect(rect.x + 1, rect.y + 1, 148 * value / 100f, 8), Texture2D.whiteTexture);
            GUI.color = old;
        }

        // ---------------- Modal window ----------------
        void DrawWindow()
        {
            var r = new Rect(Screen.width / 2f - 260, Screen.height / 2f - 230, 520, 460);
            GUI.Box(r, "");
            GUI.Label(new Rect(r.x + 14, r.y + 8, r.width - 28, 28), windowTitle, big);
            if (GUI.Button(new Rect(r.xMax - 90, r.y + 8, 80, 26), "Close")) { CloseWindow(); return; }
            var body = new Rect(r.x + 10, r.y + 44, r.width - 20, r.height - 54);
            GUILayout.BeginArea(body);
            scroll = GUILayout.BeginScrollView(scroll);
            window?.Invoke(body);
            GUILayout.EndScrollView();
            GUILayout.EndArea();
        }

        // ---------------- Phone ----------------
        void DrawPhone()
        {
            var r = new Rect(Screen.width - 410, 60, 390, 520);
            GUI.Box(r, "");
            GUILayout.BeginArea(new Rect(r.x + 10, r.y + 10, r.width - 20, r.height - 20));
            phoneTab = GUILayout.Toolbar(phoneTab, new[] { "Bank", "Items", "Job", "Stats", "Character" });
            scroll = GUILayout.BeginScrollView(scroll);
            var eco = EconomyManager.Instance;
            switch (phoneTab)
            {
                case 0:
                    GUILayout.Label($"Cash: €{eco.Cash:0.00}", big);
                    GUILayout.Label($"Bank: €{eco.Bank:0.00}", big);
                    GUILayout.BeginHorizontal();
                    amountText = GUILayout.TextField(amountText, GUILayout.Width(80));
                    float.TryParse(amountText, out float amt);
                    if (GUILayout.Button("Deposit")) { if (!eco.Deposit(amt)) Notifier.Notify("Not enough cash."); }
                    if (GUILayout.Button("Withdraw")) { if (!eco.Withdraw(amt)) Notifier.Notify("Not enough in bank."); }
                    GUILayout.EndHorizontal();
                    GUILayout.Label($"Today's expenses: €{eco.DailyExpenses(GameClock.Instance.Day):0.00}");
                    GUILayout.Label($"This month's expenses: €{eco.MonthlyExpenses(GameClock.Instance.Day):0.00}");
                    GUILayout.Label($"Total income: €{eco.TotalIncome:0.00}");
                    GUILayout.Label($"Music revenue: €{eco.MusicRevenue:0.00}");
                    GUILayout.Label($"Next rent & bills due: day {BillsManager.Instance.NextDueDay}");
                    GUILayout.Space(6); GUILayout.Label("Recent transactions", big);
                    for (int i = eco.Ledger.Count - 1; i >= 0 && i > eco.Ledger.Count - 15; i--)
                    {
                        var t = eco.Ledger[i];
                        GUILayout.Label($"D{t.day}  {(t.amount >= 0 ? "+" : "")}{t.amount:0.00}  {t.note}", small);
                    }
                    break;
                case 1:
                    bool any = false;
                    foreach (var kv in Inventory.Instance.All())
                    {
                        any = true;
                        GUILayout.BeginHorizontal();
                        GUILayout.Label($"{kv.Key.displayName} ×{kv.Value}");
                        if (kv.Key.consumable && GUILayout.Button("Use", GUILayout.Width(60))) Inventory.Instance.Consume(kv.Key);
                        GUILayout.EndHorizontal();
                    }
                    if (!any) GUILayout.Label("Your pockets are empty.");
                    break;
                case 2:
                    var j = JobManager.Instance;
                    if (!j.CurrentJob) GUILayout.Label("Unemployed. Visit a workplace to apply.");
                    else
                    {
                        GUILayout.Label(j.CurrentJob.title, big);
                        GUILayout.Label($"Wage €{j.CurrentWage:0.00}/h, level {j.Level}");
                        GUILayout.Label($"Shift {j.CurrentJob.shiftStartHour:00}:00 for {j.CurrentJob.shiftLengthHours}h");
                        GUILayout.Label($"Shifts worked {j.ShiftsWorked} (next raise at {(j.ShiftsWorked / j.CurrentJob.shiftsPerPromotion + 1) * j.CurrentJob.shiftsPerPromotion})");
                        GUILayout.Label($"Performance now: {NeedsSystem.Instance.PerformanceMultiplier * 100:0}%");
                    }
                    break;
                case 3:
                    GUILayout.Label($"Name: {SaveSystem.Instance.playerName}");
                    GUILayout.Label($"Performance (needs): {NeedsSystem.Instance.PerformanceMultiplier * 100:0}%");
                    GUILayout.Label($"Owns computer: {(Inventory.Instance.HasEquipment("computer") ? "yes" : "no")}");
                    GUILayout.Label("Stage 1 – Beginner");
                    break;
                case 4:
                    var profile = CharacterProfileManager.Instance.Profile;
                    GUILayout.Label("Character", big);
                    GUILayout.Label("Name");
                    profile.playerName = GUILayout.TextField(profile.playerName, GUILayout.Width(220));
                    SaveSystem.Instance.playerName = profile.playerName;
                    DrawChoice("Presentation", CharacterProfile.GenderOptions, ref profile.genderPresentation);
                    DrawChoice("Hairstyle", CharacterProfile.HairstyleOptions, ref profile.hairstyle);
                    DrawChoice("Clothes", CharacterProfile.ClothesOptions, ref profile.clothes);
                    DrawChoice("Accessory", CharacterProfile.AccessoryOptions, ref profile.accessory);
                    GUILayout.Label("Skin tone");
                    float red = GUILayout.HorizontalSlider(profile.skinTone.r, 0.25f, 1f);
                    float green = GUILayout.HorizontalSlider(profile.skinTone.g, 0.12f, 0.82f);
                    float blue = GUILayout.HorizontalSlider(profile.skinTone.b, 0.08f, 0.68f);
                    profile.skinTone = new Color(red, green, blue);
                    if (GUILayout.Button("Apply appearance"))
                        CharacterProfileManager.Instance.ApplyAppearance(GameObject.FindWithTag("Player"));
                    break;
            }
            GUILayout.EndScrollView();
            GUILayout.EndArea();
        }

        // ---------------- Pause / save ----------------
        void DrawPause()
        {
            var r = new Rect(Screen.width / 2f - 180, Screen.height / 2f - 160, 360, 320);
            GUI.Box(r, "");
            GUILayout.BeginArea(new Rect(r.x + 15, r.y + 12, r.width - 30, r.height - 24));
            GUILayout.Label("Paused", big);
            for (int s = 0; s < SaveSystem.SlotCount; s++)
            {
                string name = s == SaveSystem.AutoSlot ? "Autosave" : $"Slot {s}";
                GUILayout.BeginHorizontal();
                GUILayout.Label($"{name}: {SaveSystem.Describe(s)}", GUILayout.Width(210));
                if (s != SaveSystem.AutoSlot && GUILayout.Button("Save", GUILayout.Width(50))) SaveSystem.Instance.Save(s);
                if (GUILayout.Button("Load", GUILayout.Width(50))) { if (SaveSystem.Instance.Load(s)) { pauseOpen = false; Sync(); } }
                GUILayout.EndHorizontal();
            }
            GUILayout.Space(10);
            if (GUILayout.Button("Resume")) { pauseOpen = false; Sync(); }
            if (GUILayout.Button("Quit game")) Application.Quit();
            GUILayout.EndArea();
        }
    }
}
